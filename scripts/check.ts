import { existsSync } from "node:fs";
import { posix } from "node:path";

type Mode = "light" | "dark";

const BACKGROUNDS = ["--uno-bg", "--uno-surface"];
const PAIRS: [foreground: string, background: string, min: number][] = [
  ...["text", "text-muted", "brand-text", "accent-text", "success", "warning", "danger", "info"].flatMap((name) =>
    BACKGROUNDS.map((bg): [string, string, number] => [`--uno-${name}`, bg, 4.5]),
  ),
  ...BACKGROUNDS.map((bg): [string, string, number] => ["--uno-control-line", bg, 3]),
  ["--uno-on-brand", "--uno-brand", 4.5],
  ["--uno-on-accent", "--uno-accent", 4.5],
  ["--uno-brand-text", "--uno-selected", 4.5],
];
/** 뒤가 비치는 막대에 쓸 수 있는 글자색 (rules/choosing.md C15) */
const ON_TRANSLUCENT = ["--uno-text", "--uno-text-muted", "--uno-brand-text"];
const OVERRIDABLE = ["--uno-hue", "--uno-tint", "--uno-brand", "--uno-on-brand", "--uno-brand-text"];
const RESIZABLE = ["--uno-control-height", "--uno-control-size", "--uno-control-pad"]; // compact와 터치 화면에서 다시 정한다

function declarations(css: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [, name, value] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--uno-[\w-]+)\s*:\s*([^;}]+)/g)) {
    // 선택자를 구분하지 않으므로 두 번 적으면 한쪽 화면의 문제를 놓친다
    if (vars[name!] && !RESIZABLE.includes(name!)) throw new Error(`${name}: 두 번 선언됨. 화면별 값은 light-dark()로 적는다`);
    vars[name!] = value!.trim();
  }
  return vars;
}

type Lab = [L: number, a: number, b: number];

function lab(vars: Record<string, string>, name: string, mode: Mode): Lab {
  const mix = (vars[name] ?? "").match(/^color-mix\(in oklab, var\((--uno-[\w-]+)\) (\d+)%, var\((--uno-[\w-]+)\)\)$/);
  if (mix) {
    const [x, y] = [lab(vars, mix[1]!, mode), lab(vars, mix[3]!, mode)];
    const share = Number(mix[2]) / 100;
    return x.map((v, i) => v * share + y[i]! * (1 - share)) as Lab;
  }
  const value = (vars[name] ?? "").replace(/var\((--uno-[\w-]+)\)/g, (_, ref: string) => vars[ref] ?? "");
  const pair = value.match(/^light-dark\(\s*(oklch\([^)]*\))\s*,\s*(oklch\([^)]*\))\s*\)$/);
  const color = pair ? pair[mode === "light" ? 1 : 2]! : value;
  const match = color.match(/^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!match) throw new Error(`${name}: 해석할 수 없는 색 '${value}'`);
  const [L, C, H] = match.slice(1).map(Number) as [number, number, number];
  return [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)];
}

type Rgb = [r: number, g: number, b: number];

/** OKLab → 선형 sRGB (https://bottosson.github.io/posts/oklab/) */
function linearRgb(vars: Record<string, string>, name: string, mode: Mode): Rgb {
  const [L, a, b] = lab(vars, name, mode);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const contrast = (x: number, y: number) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);

function ratio(vars: Record<string, string>, foreground: string, background: string, mode: Mode): number {
  return contrast(luminance(linearRgb(vars, foreground, mode)), luminance(linearRgb(vars, background, mode)));
}

/** 반투명 바탕 뒤에 검정과 흰색 중 불리한 쪽이 왔을 때의 대비. 브라우저처럼 감마가 적용된 sRGB 값으로 겹친다 */
function translucentRatio(vars: Record<string, string>, foreground: string, mode: Mode): number {
  const [, surface, percent] = (vars["--uno-translucent"] ?? "").match(/^color-mix\(in oklab, var\((--uno-[\w-]+)\) (\d+)%, transparent\)$/) ?? [];
  if (!surface) throw new Error(`--uno-translucent: 해석할 수 없는 색 '${vars["--uno-translucent"]}'`);
  const share = Number(percent) / 100;
  const encode = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
  const decode = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  const text = luminance(linearRgb(vars, foreground, mode));
  const front = linearRgb(vars, surface, mode);
  return Math.min(...[0, 1].map((behind) => contrast(text, luminance(front.map((x) => decode(encode(x) * share + behind * (1 - share))) as Rgb))));
}

/** 색상표에 보여 줄 글자 대비. 놓일 수 있는 바탕 중 가장 낮은 값을 고르고, 기준을 넘긴 것처럼 보이지 않게 버림한다 */
export function textContrast(css: string, name: string): Record<Mode, string> | undefined {
  const pairs = PAIRS.filter(([foreground, , min]) => foreground === name && min === 4.5);
  if (!pairs.length) return;
  const vars = declarations(css);
  const lowest = (mode: Mode) => (Math.floor(Math.min(...pairs.map(([f, b]) => ratio(vars, f, b, mode))) * 10) / 10).toFixed(1);
  return { light: lowest("light"), dark: lowest("dark") };
}

export function contrastFailures(css: string, overrideCss = ""): string[] {
  const vars = { ...declarations(css), ...declarations(overrideCss) };
  return (["light", "dark"] as const).flatMap((mode) =>
    [
      ...PAIRS.map(([foreground, background, min]) => ({ pair: `${foreground}/${background}`, min, value: ratio(vars, foreground, background, mode) })),
      ...ON_TRANSLUCENT.map((foreground) => ({ pair: `${foreground}/--uno-translucent`, min: 4.5, value: translucentRatio(vars, foreground, mode) })),
    ].flatMap(({ pair, min, value }) => (value < min ? [`${mode} ${pair} ${value.toFixed(2)}`] : [])),
  );
}

const FIELDS = ["name", "en", "aliases", "looks", "group"];
const SECTIONS = ["쓸 때", "쓰지 말 때", "움직임", "접근성", "비슷한 것과의 차이"];

const hasText = (body: string, section: string) =>
  /[\p{L}\p{N}]/u.test(body.split(/^## /m).find((part) => part.startsWith(`${section}\n`))?.slice(section.length) ?? "");

function frontmatter(text: string): { meta: Record<string, unknown>; body: string } {
  const [, head = "", body = ""] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  return { meta: (Bun.YAML.parse(head) ?? {}) as Record<string, unknown>, body };
}

export function entryFailures(files: Record<string, string>): string[] {
  const failures: string[] = [];
  const owners = new Map<string, string>();
  for (const [file, text] of Object.entries(files)) {
    const { meta, body } = frontmatter(text);
    for (const field of FIELDS) {
      const ok = field === "aliases" ? Array.isArray(meta[field]) : typeof meta[field] === "string" && meta[field];
      if (!ok) failures.push(`${file}: '${field}' 없음`);
    }
    for (const section of SECTIONS) {
      if (!hasText(body, section)) failures.push(`${file}: '${section}' 내용 없음`);
    }
    for (const name of new Set([meta.name, ...(Array.isArray(meta.aliases) ? meta.aliases : [])].map(String))) {
      const key = name.replace(/\s+/g, ""); // 검색이 띄어쓰기를 무시하므로 여기서도 같은 이름으로 본다
      const owner = owners.get(key);
      if (owner && owner !== file) failures.push(`${file}: '${name}'가 ${owner}와 겹침`);
      else owners.set(key, file);
    }
  }
  return failures;
}

/** 트렌드 이슈의 본문과 채택한 기록이 함께 쓰는 형식 */
export function trendBodyFailures(body: string): string[] {
  return [
    ...["무엇", "판단 이유"].map((section) => (hasText(body, section) ? "" : `'${section}' 내용 없음`)),
    /^## 출처\n(?:(?!^## )[\s\S])*?\]\(https:\/\/[^)\s]+\)/m.test(body) ? "" : "'출처'에 https 링크 필요",
  ].filter(Boolean);
}

export function trendFailures(files: Record<string, string>): string[] {
  return Object.entries(files).flatMap(([file, text]) => {
    const { meta, body } = frontmatter(text);
    const day = text.match(/^adopted: (\d{4}-\d{2}-\d{2})$/m)?.[1];
    const date = new Date(`${day}T00:00:00Z`); // 2월 30일은 3월로 넘어가므로 되돌려 비교한다
    return [
      typeof meta.name === "string" && meta.name ? "" : "'name' 없음",
      day && !Number.isNaN(+date) && date.toISOString().startsWith(day) ? "" : "'adopted'는 YYYY-MM-DD 날짜",
      ...trendBodyFailures(body),
    ].filter(Boolean).map((f) => `${file}: ${f}`);
  });
}

export function linkFailures(files: Record<string, string>, exists: (path: string) => boolean): string[] {
  return Object.entries(files).flatMap(([file, text]) =>
    [...text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
      .map((m) => m[1]!)
      .filter((link) => !/^[a-z]+:/i.test(link) && !exists(posix.join(posix.dirname(file), link)))
      .map((link) => `${file}: ${link} 없음`),
  );
}

/** 시연 목록(site/src/demos/index.ts)의 id를 사전과 견준다 */
export function demoFailures(ids: string[], index: string): string[] {
  const demos = [...index.matchAll(/^ {2}"?([a-z][\w-]*)"?: /gm)].map((m) => m[1]!);
  return [
    ...ids.filter((id) => !demos.includes(id)).map((id) => `${id}: 시연 없음`),
    ...demos.filter((id) => !ids.includes(id)).map((id) => `${id}: 사전에 없는 시연`),
  ];
}

/** 부품 CSS에 직접 적은 색과 시간. 되풀이하는 움직임(animation)은 사전 항목의 시간을 따르므로 뺀다 */
export function rawValueFailures(files: Record<string, string>): string[] {
  return Object.entries(files).flatMap(([file, css]) =>
    [...css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/animation\s*:[^;}]*/g, "").matchAll(/#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lch|lab)\(|(?<![-\w])(?:white|black|[\d.]+m?s)(?![-\w])/gi)].map((m) => `${file}: ${m[0]}`),
  );
}

export function overrideFailures(css: string): string[] {
  return Object.keys(declarations(css))
    .filter((name) => !OVERRIDABLE.includes(name))
    .map((name) => `${name}는 프로젝트에서 바꿀 수 없음`);
}

export function projectCss(markdown: string): string {
  const css = markdown.match(/```css\n([\s\S]*?)\n```/)?.[1];
  if (!css) throw new Error("css 코드 블록 없음");
  return css;
}

if (import.meta.main) {
  const root = new URL("../uno-design/", import.meta.url).pathname;
  const read = async (pattern: string) => {
    const paths = [...new Bun.Glob(pattern).scanSync(root)].sort();
    return Object.fromEntries(await Promise.all(paths.map(async (p) => [p, await Bun.file(root + p).text()] as const)));
  };
  const entries = await read("dictionary/*.md");
  const projects = await read("tokens/*.md");
  const trends = await read("trends/*.md");
  const css = await Bun.file(`${root}tokens/uno.css`).text();
  const failures = [
    ...contrastFailures(css),
    ...Object.entries(projects).flatMap(([file, text]) => 
      [...overrideFailures(projectCss(text)), ...contrastFailures(css, projectCss(text))].map((f) => `${file}: ${f}`),
    ),
    ...entryFailures(entries),
    ...trendFailures(trends),
    ...demoFailures(Object.keys(entries).map((p) => posix.basename(p, ".md")), await Bun.file(`${root}../site/src/demos/index.ts`).text()),
    ...rawValueFailures(await read("components/*.css")),
    ...linkFailures({ ...entries, ...trends, ...projects, ...(await read("rules/*.md")), ...(await read("SKILL.md")) }, (p) => existsSync(root + p)),
  ];
  failures.forEach((f) => console.error(f));
  console.log(failures.length ? `문제 ${failures.length}개` : `문제 없음 (사전 ${Object.keys(entries).length}개, 채택한 트렌드 ${Object.keys(trends).length}개)`);
  process.exit(failures.length ? 1 : 0);
}
