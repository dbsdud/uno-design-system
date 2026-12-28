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

if (import.meta.main) {
  const root = new URL("../", import.meta.url).pathname;
  const failures = contrastFailures(await Bun.file(`${root}tokens/uno.css`).text());
  failures.forEach((f) => console.error(f));
  console.log(failures.length ? `문제 ${failures.length}개` : "문제 없음");
  process.exit(failures.length ? 1 : 0);
}
