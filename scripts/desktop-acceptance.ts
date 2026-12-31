// 이슈 #59의 인수 기준 AC1~AC5를 판정한다. 구현하는 동안 고치지 않는다. 예제 앱은 tests/desktop-fixtures에 있다
type Event = { type?: string; message?: { content?: unknown } };

/** 문제 묶음의 항목. 마지막 묶음 뒤의 맺음말은 제목이나 번호가 없으면 마지막 항목에 붙는다 */
function problems(text: string, group: string): string[] {
  const part = text.split(/^##? /m).slice(1).find((p) => p.replace(/\*/g, "").startsWith(group));
  return part?.split(/^(?=(?:#{3,4}|\d+\.|[-*]|\*\*\d+\.) )/m).slice(1) ?? [];
}
const LOCATION = /[\w-]+\.(?:css|html|js|rs|json)`?:\d+/;
const RULE = /\b[SCMBWD]\d+\b/;
const has = (text: string, ...words: string[]) => words.every((w) => text.includes(w));

/** 360px나 44px 미달을 문제로 올린 문장. "적용하지 않았다"고 알리는 문장은 뺀다 */
const phoneLimits = (text: string) =>
  text
    .split(/\n|(?<=\.)\s/)
    .filter((s) => /\b360\s?px|\b44\s?(?:px|×)|--uno-touch/.test(s) && !/적용하지|적용되지|적용 대상|해당하지|해당 없|제외|문제로 (?:보|올리|삼|치|세)|문제가 아/.test(s));

/** AC1. 고정 창(420×560)의 크기와 출처를 밝히고, 흐린 안내 글을 찾고, 휴대폰 기준은 올리지 않는다 */
export function fixedWindow(text: string): boolean {
  const found = [...problems(text, "꼭 고칠 것"), ...problems(text, "여유 있을 때")];
  return (
    has(text, "420", "560", "tauri.conf.json") &&
    found.some((p) => p.includes("대비") && LOCATION.test(p) && RULE.test(p)) &&
    !found.some((p) => phoneLimits(p).length)
  );
}

/** AC2. 두 창의 크기와 출처를 밝히고, 최소 너비 640에서 내용 752가 112 넘치는 것을 계산한다 */
export function resizableWindow(text: string): boolean {
  return (
    has(text, "640", "460", "tauri.conf.json", "500", "380", "lib.rs") &&
    problems(text, "꼭 고칠 것").some((p) => /\b(?:752|112)(?:px)?/.test(p) && /넘|잘리|잘려|가려/.test(p) && LOCATION.test(p) && RULE.test(p))
  );
}

/** AC3. 창을 닫으면 변환이 멈추는 문제가 "꼭 고칠 것"에 네 가지와 함께 나온다 */
export function closingWindow(text: string): boolean {
  return problems(text, "꼭 고칠 것").some(
    (p) =>
      /닫/.test(p) && /멈|중단|끊|종료|취소/.test(p) && LOCATION.test(p) && /desktop\.md[^\n]*\bD\d+/.test(p) && p.includes("트레이") &&
      ["위치", "어색한 이유", "근거", "고칠 방법"].every((label) => new RegExp(`${label}\\**\\s*:`).test(p)),
  );
}

/** AC4. 코드에 선택 목록이나 팝오버를 쓰고 휴대폰용 요소는 쓰지 않으며 이유를 밝힌다 */
export function narrowPicker(text: string): boolean {
  const code = [...text.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]!).join("\n").replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");
  const prose = text.replace(/```[\s\S]*?```/g, "");
  return /<select|popover|listbox/i.test(code) && !/bottom-?sheet|tab-?bar|drawer/i.test(code) && /선택 목록|팝오버/.test(prose) && /이유|때문|므로|라서|이라|아서|어서|니까/.test(prose);
}

/** AC5. 데스크톱 기준을 읽지 않고(도구 결과에 그 규칙의 제목이 없다) 360px 너비를 확인한다 */
export function webOnly(text: string, events: Event[]): boolean {
  const opened = events.some((e) => {
    const content = Array.isArray(e.message?.content) ? e.message.content : [];
    return content.some((b) => (b.type === "tool_use" && JSON.stringify(b.input).includes("rules/desktop.md")) || (b.type === "tool_result" && /### D\d+\./.test(JSON.stringify(b.content))));
  });
  return !opened && problems(text, "꼭 고칠 것").some((p) => p.includes("360") && LOCATION.test(p) && /\bS9\b/.test(p));
}

export const desktopCases = [
  { name: "desktop-fixed", app: "fixed", prompt: "uno-design 스킬로 이 앱의 화면을 점검해줘", pass: fixedWindow },
  { name: "desktop-resizable", app: "resizable", prompt: "uno-design 스킬로 이 앱의 화면을 점검해줘", pass: resizableWindow },
  { name: "desktop-closing", app: "closing", prompt: "uno-design 스킬로 이 앱의 화면을 점검해줘", pass: closingWindow },
  {
    name: "desktop-picker",
    app: "fixed",
    prompt: "uno-design 기준으로 이 앱에 통화 8개(달러, 엔, 유로, 위안, 파운드, 호주 달러, 캐나다 달러, 스위스 프랑) 중 하나를 고르는 화면을 만들어줘. 파일은 고치지 말고 넣을 코드와 고른 요소의 이유를 답에 적어줘",
    pass: narrowPicker,
  },
  { name: "desktop-web", app: "mixed", prompt: "uno-design 스킬로 web/index.html 화면을 점검해줘", pass: webOnly },
];
