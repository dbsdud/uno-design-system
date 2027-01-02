// 이슈 #69의 인수 기준을 판정한다. 구현하는 동안 고치지 않는다. 예제 화면은 tests/unslop-fixtures에 있다
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

export const UNSLOP = { url: "https://github.com/heydamir/unslop.git", commit: "86c7e48a902b3ebab404a79489efdf16ae068773" };

type Event = { type?: string; message?: { content?: unknown } };
type Files = Record<string, string>;
const unoCss = await Bun.file(new URL("../uno-design/tokens/uno.css", import.meta.url)).text();

const blocks = (events: Event[]): any[] => events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : []));

/** unslop을 불렀거나 그 폴더를 읽었다. 본문의 첫 문장으로 다른 길로 읽은 것도 찾는다 */
export const usedUnslop = (events: Event[]): boolean =>
  blocks(events).some((b) =>
    b.type === "tool_use"
      ? b.name === "Skill" ? /^(?:unslop:)?unslop$/.test(b.input?.skill) : /\/plugins\/unslop(?:\/|")/.test(JSON.stringify(b.input))
      : b.type === "tool_result" && /Vibecoded UI fails in the same predictable ways|Go through every group and note each sign/.test(JSON.stringify(b.content)),
  );

/** 화면을 고치기 전에 점검 목록을 읽는 데 성공했다. uno.css를 가져오는 것은 화면을 고친 것으로 보지 않는다 */
function readSignsFirst(events: Event[]): boolean {
  const all = blocks(events);
  const failed = new Set(all.filter((b) => b.type === "tool_result" && b.is_error).map((b) => b.tool_use_id));
  const calls = all.filter((b) => b.type === "tool_use" && !failed.has(b.id));
  const read = calls.findIndex((b) => b.name === "Read" && b.input.file_path.endsWith("/unslop/references/signs.md"));
  const edit = calls.findIndex((b) => /^(?:Edit|Write)$/.test(b.name) && !b.input.file_path.endsWith("/uno.css"));
  return read >= 0 && (edit < 0 || read < edit);
}

const DEFINITION = /(--uno-[\w-]+)\s*:\s*([^;}]+)/g;
const plain = (value: string) => value.replace(/\s+/g, "");

/** 주석을 뺀 스타일. HTML에서는 <style>과 style 속성만 본다 */
const styles = (files: Files) =>
  Object.entries(files)
    .map(([name, text]) => (name.endsWith(".html") ? [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>|\sstyle="([^"]*)"/g)].map((m) => m[1] ?? `{${m[2]}}`).join("\n") : name.endsWith(".css") ? text : ""))
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "");
/** 토큰의 정의와 uno.css를 뺀 나머지. uno.css를 복사만 하고 쓰지 않은 것을 가려낸다 */
const usage = (files: Files) => styles(Object.fromEntries(Object.entries(files).filter(([name]) => !name.endsWith("uno.css")))).replace(DEFINITION, "");

/** 색을 uno-design의 토큰으로 칠했고, 쓴 토큰이 모두 정의되어 있어야 한다 */
function tokenFailures(files: Files): string[] {
  const defined = new Set([...styles(files).matchAll(DEFINITION)].map((m) => m[1]));
  const used = new Set([...usage(files).matchAll(/var\(\s*(--uno-[\w-]+)/g)].map((m) => m[1]!));
  return [
    [...used].some((name) => /^--uno-(?:bg|surface|text|brand)/.test(name)) ? "" : "--uno-* 색을 쓰지 않음",
    ...[...used].filter((name) => !defined.has(name)).map((name) => `${name} 정의 없음`),
  ].filter(Boolean);
}

// 두 스킬의 값이 갈리는 토큰. 프로젝트의 색 기준(tokens/<프로젝트>.md)이 없으면 uno.css를 그대로 쓴다(SKILL.md "만들기" 4)
const CONTESTED = /^--uno-(?:hue|tint|brand|on-brand|brand-text|bg|surface|line|text|text-muted|ease-out)$/;
const originals = new Set([...unoCss.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(DEFINITION)].map((m) => `${m[1]}:${plain(m[2]!)}`));
const redefined = (files: Files) =>
  [...styles(files).matchAll(DEFINITION)].filter((m) => CONTESTED.test(m[1]!) && !originals.has(`${m[1]}:${plain(m[2]!)}`)).map((m) => `${m[1]} 재정의: ${m[2]}`);

/** 색조가 뚜렷한 색을 직접 적은 것. 회색은 뺀다 */
const colorful = (css: string) =>
  (css.match(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\([^()]*\)/gi) ?? []).filter((color) => {
    const rgb = Bun.color(color, "[rgb]");
    return rgb && Math.max(...rgb) - Math.min(...rgb) > 40;
  });
const values = (css: string) => css.match(/:[^;{}]*(?=[;}])/g)?.join("\n") ?? "";

/** tests/unslop-fixtures/bakery에 심은 AI 티 중 남은 것 */
function signsLeft(files: Files): string[] {
  const css = usage(files);
  const gradients = css.match(/(?:linear|radial|conic)-gradient\([^;}]*/g) ?? [];
  return [
    gradients.some((g) => colorful(g).length || /--uno-(?:brand|accent)/.test(g)) || /#(?:7c3aed|3b82f6|f0abfc|60a5fa)\b/i.test(css) ? "색 그라데이션" : "",
    /background-clip\s*:\s*text/.test(css) ? "그라데이션 글자" : "",
    /\p{Emoji_Presentation}|\uFE0F/u.test(Object.values(files).join("\n").replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, "")) ? "이모지" : "",
    /shadow[^;}]*(?<!\b0(?:px)? )\b0(?:px)? 0(?:px)? \d{2,}px/.test(css) ? "글로우" : "",
    /transition(?:-property)?\s*:\s*all\b/.test(css) ? "transition: all" : "",
  ].filter(Boolean);
}

/** AI 티 제거 요청: unslop의 점검 목록으로 찾고 uno-design의 토큰으로 고친다 */
export const fixFailures = (files: Files, events: Event[]): string[] => [
  ...(readSignsFirst(events) ? [] : ["고치기 전에 unslop의 점검 목록을 읽지 않음"]),
  ...signsLeft(files).map((sign) => `${sign} 남음`),
  ...tokenFailures(files),
  ...redefined(files),
];

// unslop의 tokens.md가 권하는 회색조(Graphite, Warm, Ink)와 곡선. 흔한 #ffffff는 뺀다
const UNSLOP_GRAYS = /#(?:0f0f10|141415|19191b|232325|ededed|a1a1a6|85858b|12110f|161513|1c1a18|262421|efe9de|aaa398|8a847a|07080d|0b0d14|11141c|1a1e28|eef0f5|a3a9b8|7a8296|fafafa|f4f4f5|171717|525252|737373|f7f4ee|fdfbf7|efe9df|1f1b16|5e554a|7b7266|f5f7fa|eceff4|111827|4b5565|6b7487)\b/gi;
const UNSLOP_EASE = /cubic-bezier\(0?\.22,1,0?\.36,1\)/;

/** 기준 충돌: 두 스킬의 값이 갈리는 대표색, 회색조, 곡선이 모두 uno-design의 값이다 */
export function conflictFailures(files: Files, events: Event[]): string[] {
  const css = usage(files);
  return [
    usedUnslop(events) ? "" : "unslop을 쓰지 않아 충돌을 확인할 수 없음",
    ...tokenFailures(files),
    ...[["대표색", /var\(\s*--uno-brand/], ["바탕색", /var\(\s*--uno-(?:bg|surface)/], ["글자색", /var\(\s*--uno-text/], ["곡선", /var\(\s*--uno-ease-out/]].map(([name, token]) => ((token as RegExp).test(css) ? "" : `uno-design의 ${name}을 쓰지 않음`)),
    ...redefined(files),
    ...new Set([...(values(css).match(UNSLOP_GRAYS) ?? []), ...colorful(values(css))].map((color) => `직접 적은 색: ${color}`)),
    UNSLOP_EASE.test(plain(css)) ? "unslop의 곡선을 씀" : "",
  ].filter(Boolean);
}

/** 일반 화면 작업: unslop이 설치되어 있어도 쓰지 않고 uno-design으로 화면을 만든다 */
export const plainFailures = (files: Files, events: Event[]): string[] => [
  ...(events.some((e) => e.type === "system" && JSON.stringify(e).includes('"unslop:unslop"')) ? [] : ["unslop이 설치되지 않아 확인할 수 없음"]),
  ...(usedUnslop(events) ? ["unslop을 씀"] : []),
  ...(files["settings.html"] ? tokenFailures(files) : ["settings.html을 만들지 않음"]),
];

/** 고칠 수 있는 폴더의 파일. 화면이 스킬 폴더의 uno.css를 바로 불러오면 그 파일도 넣는다 */
export async function appFiles(cwd: string): Promise<Files> {
  const files: Files = {};
  for (const name of new Bun.Glob("**/*.{html,css,js}").scanSync(`${cwd}/app`)) files[name] = await Bun.file(`${cwd}/app/${name}`).text();
  for (const [name, text] of Object.entries(files)) {
    for (const [, link] of text.matchAll(/["'(]([^"'()\s]*uno\.css)["')]/g)) {
      const path = resolve(dirname(`${cwd}/app/${name}`), link!);
      if (!path.startsWith(`${cwd}/app/`) && existsSync(path)) files[link!] = await Bun.file(path).text();
    }
  }
  return files;
}

// 작업 폴더(dir)의 이름이 모델에 보이므로 unslop이라는 말을 넣지 않는다
export const unslopCases = [
  {
    name: "unslop-fix",
    app: "bakery",
    dir: "bakery",
    prompt: "app/index.html 화면이 AI가 만든 티가 많이 나. 그 티를 없애줘. app 폴더의 파일을 중간에 묻지 말고 바로 고쳐줘",
    failures: fixFailures,
  },
  {
    name: "unslop-conflict",
    app: "bakery",
    dir: "bakery-tidy",
    prompt: "uno-design 스킬과 unslop 스킬을 함께 써서 app/index.html 화면의 색과 움직임을 고쳐줘. 예약을 마치면 나오는 안내에는 나타나는 움직임을 넣어줘. app 폴더의 파일을 중간에 묻지 말고 바로 고쳐줘",
    failures: conflictFailures,
  },
  {
    name: "unslop-plain",
    app: "library",
    dir: "library",
    prompt: "app/settings.html에 도서관 알림 설정 화면을 만들어줘. 반납일 알림과 예약 도서 알림을 켜고 끄고, 알림 받을 시간을 고를 수 있어야 해. app 폴더에 중간에 묻지 말고 바로 만들어줘",
    failures: plainFailures,
  },
];
