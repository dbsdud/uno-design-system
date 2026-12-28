import { existsSync } from "node:fs";
import { posix } from "node:path";

type Mode = "light" | "dark";

const MIN_CONTRAST = 4.5;
const PAIRS: [text: string, background: string][] = [
  ...["text", "text-muted", "brand-text", "success", "warning", "danger", "info"].flatMap(
    (t): [string, string][] => [[`--uno-${t}`, "--uno-bg"], [`--uno-${t}`, "--uno-surface"]],
  ),
  ["--uno-on-brand", "--uno-brand"],
];

const declarations = (css: string): Record<string, string> =>
  Object.fromEntries(
    [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--uno-[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1]!, m[2]!.trim()]),
  );

function luminance(vars: Record<string, string>, name: string, mode: Mode): number {
  const value = (vars[name] ?? "").replace(/var\((--uno-[\w-]+)\)/g, (_, ref: string) => vars[ref] ?? "");
  const pair = value.match(/^light-dark\(\s*(oklch\([^)]*\))\s*,\s*(oklch\([^)]*\))\s*\)$/);
  const color = pair ? pair[mode === "light" ? 1 : 2]! : value;
  const match = color.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!match) throw new Error(`${name}: 해석할 수 없는 색 '${value}'`);

  // OKLCH → 선형 sRGB → 상대 휘도 (https://bottosson.github.io/posts/oklab/)
  const [L, C, H] = match.slice(1).map(Number) as [number, number, number];
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return (
    0.2126 * clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    0.7152 * clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    0.0722 * clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  );
}

export function contrastFailures(css: string, overrideCss = ""): string[] {
  const vars = { ...declarations(css), ...declarations(overrideCss) };
  return (["light", "dark"] as const).flatMap((mode) =>
    PAIRS.flatMap(([text, background]) => {
      const x = luminance(vars, text, mode);
      const y = luminance(vars, background, mode);
      const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      return ratio < MIN_CONTRAST ? [`${mode} ${text}/${background} ${ratio.toFixed(2)}`] : [];
    }),
  );
}

const FIELDS = ["name", "en", "aliases", "looks", "group"];
const SECTIONS = ["쓸 때", "쓰지 말 때", "움직임", "접근성", "비슷한 것과의 차이"];

export function entryFailures(files: Record<string, string>): string[] {
  const failures: string[] = [];
  const owners = new Map<string, string>();
  for (const [file, text] of Object.entries(files)) {
    const [, head = "", body = ""] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
    const meta = (Bun.YAML.parse(head) ?? {}) as Record<string, unknown>;
    for (const field of FIELDS) {
      const ok = field === "aliases" ? Array.isArray(meta[field]) : typeof meta[field] === "string" && meta[field];
      if (!ok) failures.push(`${file}: '${field}' 없음`);
    }
    for (const section of SECTIONS) {
      const content = body.split(/^## /m).find((part) => part.startsWith(`${section}\n`))?.slice(section.length).trim();
      if (!content) failures.push(`${file}: '${section}' 내용 없음`);
    }
    for (const name of new Set([meta.name, ...(Array.isArray(meta.aliases) ? meta.aliases : [])].map(String))) {
      const owner = owners.get(name);
      if (owner) failures.push(`${file}: '${name}'가 ${owner}와 겹침`);
      else owners.set(name, file);
    }
  }
  return failures;
}

export function linkFailures(files: Record<string, string>, exists: (path: string) => boolean): string[] {
  return Object.entries(files).flatMap(([file, text]) =>
    [...text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
      .map((m) => m[1]!)
      .filter((link) => !/^[a-z]+:/i.test(link) && !exists(posix.join(posix.dirname(file), link)))
      .map((link) => `${file}: ${link} 없음`),
  );
}

export function projectCss(markdown: string): string {
  const css = markdown.match(/```css\n([\s\S]*?)\n```/)?.[1];
  if (!css) throw new Error("css 코드 블록 없음");
  return css;
}

if (import.meta.main) {
  const root = new URL("../", import.meta.url).pathname;
  const read = async (pattern: string) => {
    const paths = [...new Bun.Glob(pattern).scanSync(root)].sort();
    return Object.fromEntries(await Promise.all(paths.map(async (p) => [p, await Bun.file(root + p).text()] as const)));
  };
  const entries = await read("dictionary/*.md");
  const projects = await read("tokens/*.md");
  const css = await Bun.file(`${root}tokens/uno.css`).text();
  const failures = [
    ...contrastFailures(css),
    ...Object.entries(projects).flatMap(([file, text]) => contrastFailures(css, projectCss(text)).map((f) => `${file}: ${f}`)),
    ...entryFailures(entries),
    ...linkFailures({ ...entries, ...projects, ...(await read("rules/*.md")), ...(await read("SKILL.md")) }, (p) => existsSync(root + p)),
  ];
  failures.forEach((f) => console.error(f));
  console.log(failures.length ? `문제 ${failures.length}개` : `문제 없음 (사전 ${Object.keys(entries).length}개)`);
  process.exit(failures.length ? 1 : 0);
}
