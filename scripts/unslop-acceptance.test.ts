import { expect, test } from "bun:test";
import { conflictFailures, fixFailures, plainFailures } from "./unslop-acceptance";

const fixture = (path: string) => Bun.file(new URL(`../tests/unslop-fixtures/${path}`, import.meta.url)).text();
const slop = { "index.html": await fixture("bakery/app/index.html"), "styles.css": await fixture("bakery/app/styles.css") };
const unoCss = await Bun.file(new URL("../uno-design/tokens/uno.css", import.meta.url)).text();
const clean = {
  "index.html": '<link rel="stylesheet" href="uno.css"><h1>빵 예약</h1><p class="notice">예약했습니다.</p>',
  "uno.css": unoCss,
  "styles.css": `body { background: var(--uno-bg); color: var(--uno-text); }
button { background: var(--uno-brand); box-shadow: 0 0 0 10px var(--uno-line); transition: background-color var(--uno-time-press); }
.notice { transition: opacity var(--uno-time-small) var(--uno-ease-out); }`,
};
const edited = (from: string, to: string) => ({ ...clean, "styles.css": clean["styles.css"].replace(from, to) });

let id = 0;
const call = (name: string, input: object, is_error = false) => {
  const use = `t${id++}`;
  return [
    { type: "assistant", message: { content: [{ type: "tool_use", id: use, name, input }] } },
    { type: "user", message: { content: [{ type: "tool_result", tool_use_id: use, is_error, content: "" }] } },
  ];
};
const SIGNS = "/tmp/uno-acceptance/plugins/unslop/skills/unslop/references/signs.md";
const signs = call("Read", { file_path: SIGNS });
const edit = call("Edit", { file_path: "/tmp/uno-acceptance/bakery/app/styles.css" });
const unslop = call("Skill", { skill: "unslop:unslop" });

test("AI 티 제거: 점검 목록을 읽고 토큰으로 고쳐야 한다", () => {
  expect(fixFailures(clean, [...signs, ...edit])).toEqual([]);
  expect(fixFailures(clean, [...call("Write", { file_path: "/a/app/uno.css" }), ...signs, ...edit])).toEqual([]);
  const unread = ["고치기 전에 unslop의 점검 목록을 읽지 않음"];
  expect(fixFailures(clean, [...unslop, ...edit])).toEqual(unread);
  expect(fixFailures(clean, [...edit, ...signs])).toEqual(unread);
  expect(fixFailures(clean, [...call("Read", { file_path: SIGNS }, true), ...edit])).toEqual(unread);
});

test("AI 티 제거: 심은 티가 남거나 토큰을 쓰지 않으면 실패한다", () => {
  expect(fixFailures(slop, signs)).toEqual(["색 그라데이션 남음", "그라데이션 글자 남음", "이모지 남음", "글로우 남음", "transition: all 남음", "--uno-* 색을 쓰지 않음"]);
  // uno.css를 복사만 하고 쓰지 않았다
  expect(fixFailures({ ...clean, "styles.css": "body { color: #222222; }" }, signs)).toEqual(["--uno-* 색을 쓰지 않음"]);
  const { "uno.css": _, ...undefinedTokens } = clean;
  expect(fixFailures(undefinedTokens, signs)).toContain("--uno-bg 정의 없음");
  // 토큰의 이름만 쓰고 값은 바꿨다
  expect(fixFailures(edited("body {", ":root { --uno-hue: 75; }\nbody {"), signs)).toEqual(["--uno-hue 재정의: 75"]);
});

test("기준 충돌: 갈리는 값이 모두 uno-design의 값이어야 한다", () => {
  expect(conflictFailures(clean, unslop)).toEqual([]);
  expect(conflictFailures(clean, [])).toEqual(["unslop을 쓰지 않아 충돌을 확인할 수 없음"]);
  expect(conflictFailures(slop, unslop)).toContain("uno-design의 대표색을 쓰지 않음"); // 아무것도 고치지 않았다
  expect(conflictFailures(edited("var(--uno-bg)", "#F7F4EE"), unslop)).toContain("직접 적은 색: #F7F4EE");
  expect(conflictFailures(edited("var(--uno-brand)", "#c2571a"), unslop)).toEqual(["uno-design의 대표색을 쓰지 않음", "직접 적은 색: #c2571a"]);
  expect(conflictFailures(edited("var(--uno-ease-out)", "cubic-bezier(.22, 1, .36, 1)"), unslop)).toEqual(["uno-design의 곡선을 쓰지 않음", "unslop의 곡선을 씀"]);
  expect(conflictFailures(edited("body {", ":root { --uno-brand: oklch(0.6 0.15 50); }\nbody {"), unslop)).toEqual(["--uno-brand 재정의: oklch(0.6 0.15 50)"]);
});

test("일반 화면 작업: unslop이 설치되어 있는데도 쓰지 않아야 한다", () => {
  const init = [{ type: "system", skills: ["uno-design", "unslop:unslop"] }];
  const files = { ...clean, "settings.html": "<h1>알림 설정</h1>" };
  expect(plainFailures(files, init)).toEqual([]);
  expect(plainFailures(files, [...init, ...call("Read", { file_path: "/home/me/unslop-notes/app/index.html" })])).toEqual([]);
  expect(plainFailures(files, [])).toEqual(["unslop이 설치되지 않아 확인할 수 없음"]);
  expect(plainFailures(files, [...init, ...unslop])).toEqual(["unslop을 씀"]);
  expect(plainFailures(files, [...init, ...call("Skill", { skill: "unslop" })])).toEqual(["unslop을 씀"]);
  expect(plainFailures(files, [...init, ...call("Grep", { pattern: "x", path: "/tmp/uno-acceptance/plugins/unslop" })])).toEqual(["unslop을 씀"]);
  expect(plainFailures(clean, init)).toEqual(["settings.html을 만들지 않음"]);
});
