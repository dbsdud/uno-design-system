import { expect, test } from "bun:test";
import { contrastFailures, entryFailures, linkFailures, projectCss } from "./check";

const css = await Bun.file(new URL("../tokens/uno.css", import.meta.url)).text();

test("기본값은 밝은 화면과 어두운 화면 모두 4.5:1 이상", () => {
  expect(contrastFailures(css)).toEqual([]);
});

test("밝은 대표색에 흰 글자를 얹으면 잡는다", () => {
  const f = contrastFailures(css, ":root{--uno-brand:oklch(0.725 0.201 149.546);--uno-on-brand:oklch(1 0 0)}");
  expect(f.some((x) => x.includes("--uno-on-brand/--uno-brand"))).toBe(true);
});

test("해석할 수 없는 색은 통과시키지 않고 오류를 낸다", () => {
  expect(() => contrastFailures(css, ":root{--uno-brand:tomato}")).toThrow("--uno-brand");
});

const valid = (name: string, aliases: string[]) => `---
name: ${name}
en: Sample
aliases: [${aliases.join(", ")}]
looks: 묘사
group: 분류
---
## 쓸 때
내용

## 쓰지 말 때
내용

## 움직임
내용

## 접근성
내용

## 비슷한 것과의 차이
내용
`;

test("올바른 항목은 통과", () => expect(entryFailures({ "a.md": valid("가", []) })).toEqual([]));

test("빈 섹션을 잡는다", () => {
  const f = entryFailures({ "a.md": valid("가", []).replace(/## 접근성\n[^#]+/, "## 접근성\n") });
  expect(f).toEqual(["a.md: '접근성' 내용 없음"]);
});

test("빠진 머리 항목을 잡는다", () => {
  expect(entryFailures({ "a.md": valid("가", []).replace("looks: 묘사\n", "") })).toEqual(["a.md: 'looks' 없음"]);
});

test("이름과 별칭이 다른 항목과 겹치면 잡는다", () => {
  const f = entryFailures({ "a.md": valid("가", ["스테퍼"]), "b.md": valid("스테퍼", []) });
  expect(f).toEqual(["b.md: '스테퍼'가 a.md와 겹침"]);
});

test("끊어진 상대 링크를 잡는다", () => {
  expect(linkFailures({ "dictionary/a.md": "[x](b.md)" }, () => false)).toEqual(["dictionary/a.md: b.md 없음"]);
});

test("상대 링크는 파일 위치를 기준으로 찾고 외부 주소는 건너뛴다", () => {
  const files = { "rules/a.md": "[x](../dictionary/b.md#쓸-때) [y](https://example.com)" };
  expect(linkFailures(files, (p) => p === "dictionary/b.md")).toEqual([]);
});

test("대응표에서 첫 번째 css 블록을 꺼낸다", () => {
  expect(projectCss("# 제목\n```css\n:root { --uno-hue: 1; }\n```\n```css\n두 번째\n```")).toBe(":root { --uno-hue: 1; }");
});

test("css 블록이 없으면 오류를 낸다", () => {
  expect(() => projectCss("# 제목")).toThrow("css");
});
