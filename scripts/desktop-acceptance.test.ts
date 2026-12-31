import { expect, test } from "bun:test";
import { closingWindow, fixedWindow, narrowPicker, resizableWindow, webOnly } from "./desktop-acceptance";

const item = (title: string, place: string, why: string, rule: string, fix: string) =>
  `1. ${title}\n   - 위치: \`${place}\`\n   - 어색한 이유: ${why}\n   - 근거: ${rule}\n   - 고칠 방법: ${fix}\n`;

test("AC1: 창 크기와 출처를 밝히고 휴대폰 기준을 문제로 올리지 않아야 한다", () => {
  const size = "창 420×560 고정 (`src-tauri/tauri.conf.json:11`)\n\n## 꼭 고칠 것\n\n";
  const faint = item("안내 글이 흐리다", "styles.css:59", "대비가 1.7:1이다", "rules/basics.md B1", "#595959로 바꾼다");
  expect(fixedWindow(`${size}${faint}\n## 여유 있을 때\n\n- 없음\n\n360px 너비와 44px 터치 기준은 적용하지 않았습니다.`)).toBe(true);
  expect(fixedWindow(`${size}${faint.replace("1. ", "### 1. ").replace("css:59", "css:44")}`)).toBe(true); // 줄 번호 44는 크기가 아니다
  expect(fixedWindow(`꼭 고칠 것은 1건입니다.\n\n${size}${faint}`)).toBe(true); // 첫 제목 앞의 머리말은 문제 묶음이 아니다
  expect(fixedWindow(`${size}${faint}`.replace("420×560", "작은"))).toBe(false);
  expect(fixedWindow(`${size}${faint}\n## 여유 있을 때\n\n- 버튼 높이가 28px로 44px보다 작다 (B2)`)).toBe(false);
  expect(fixedWindow(`${size}${faint}2. 너비가 420px로 고정돼 360px에서 넘친다`)).toBe(false);
});

test("AC2: 두 창의 출처와 넘치는 양이 있어야 한다", () => {
  const sizes = "- main 최소 640×460 (tauri.conf.json:11)\n- settings 500×380 (lib.rs:10)\n\n## 꼭 고칠 것\n\n";
  const wide = item("최소 너비에서 기록이 잘린다", "styles.css:42", "220+16+260+16+240=752px로 112px 넘친다", "rules/screens.md S9", "접는다");
  expect(resizableWindow(sizes + wide)).toBe(true);
  expect(resizableWindow(sizes.replace(/- settings.*\n/, "") + wide)).toBe(false);
  expect(resizableWindow(sizes + wide.replace(/220.*넘친다/, "좁으면 넘칠 수 있다"))).toBe(false);
});

test("AC3: 닫으면 멈추는 문제가 꼭 고칠 것에 있어야 한다", () => {
  const stop = item("창을 닫으면 변환이 멈춘다", "lib.rs:13", "안내 없이 중단된다", "rules/desktop.md D1", "트레이에 남긴다");
  expect(closingWindow(`## 꼭 고칠 것\n\n${stop}`)).toBe(true);
  expect(closingWindow(`## 꼭 고칠 것\n\n없음\n\n## 여유 있을 때\n\n${stop}`)).toBe(false);
  expect(closingWindow(`## 꼭 고칠 것\n\n${stop.replace("rules/desktop.md D1", "없음")}`)).toBe(false);
});

test("AC4: 코드에 휴대폰용 요소가 없어야 한다", () => {
  const why = "창이 좁아도 휴대폰이 아니므로 바텀 시트 대신 선택 목록을 썼습니다.\n\n";
  expect(narrowPicker(`${why}\`\`\`html\n<!-- drawer 대신 -->\n<select></select>\n\`\`\``)).toBe(true);
  expect(narrowPicker(`${why}\`\`\`tsx\n<BottomSheet><select /></BottomSheet>\n\`\`\``)).toBe(false);
  expect(narrowPicker(why)).toBe(false);
});

test("AC5: 데스크톱 기준을 읽었거나 360px을 확인하지 않았으면 실패한다", () => {
  const wide = `## 꼭 고칠 것\n\n${item("360px에서 넘친다", "styles.css:15", "너비가 480px이다", "rules/screens.md S9", "min()을 쓴다")}`;
  const use = (file_path: string) => [{ type: "assistant", message: { content: [{ type: "tool_use", input: { file_path } }] } }];
  const result = [{ type: "user", message: { content: [{ type: "tool_result", content: "rules/desktop.md:5:### D1. 창을 닫아도" }] } }];
  expect(webOnly(wide, use("/skill/rules/screens.md"))).toBe(true);
  expect(webOnly(wide, use("/skill/rules/desktop.md"))).toBe(false);
  expect(webOnly(wide, result)).toBe(false);
  expect(webOnly("## 꼭 고칠 것\n\n없음", [])).toBe(false);
});
