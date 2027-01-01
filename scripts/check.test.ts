import { expect, test } from "bun:test";
import { textContrast, contrastFailures, demoFailures, entryFailures, linkFailures, overrideFailures, projectCss, rawValueFailures, trendFailures } from "./check";

const css = await Bun.file(new URL("../uno-design/tokens/uno.css", import.meta.url)).text();

test("기본값은 밝은 화면과 어두운 화면 모두 4.5:1 이상", () => {
  expect(contrastFailures(css)).toEqual([]);
});

test("밝은 대표색에 흰 글자를 얹으면 잡는다", () => {
  const f = contrastFailures(css, ":root{--uno-brand:oklch(0.725 0.201 149.546);--uno-on-brand:oklch(1 0 0)}");
  expect(f.some((x) => x.includes("--uno-on-brand/--uno-brand"))).toBe(true);
});

test("섞어 만든 바탕 위의 글자도 계산한다", () => {
  const f = contrastFailures(css.replace("var(--uno-brand-text) 12%", "var(--uno-brand-text) 60%"));
  expect(f.some((x) => x.includes("--uno-brand-text/--uno-selected"))).toBe(true);
});

test("반투명 막대의 글자는 뒤에 가장 불리한 색이 와도 4.5:1을 지키고, 옅으면 잡는다", () => {
  const thin = (percent: number, override = "") => contrastFailures(css.replace("var(--uno-surface) 88%, transparent", `var(--uno-surface) ${percent}%, transparent`), override);
  expect(thin(83).map((f) => f.replace(/ [\d.]+$/, ""))).toEqual(["light --uno-text-muted/--uno-translucent", "dark --uno-text-muted/--uno-translucent"]);
  expect(thin(85)).toEqual([]);
  const green = ":root{--uno-brand-text:light-dark(oklch(0.48 0.13 150), oklch(0.78 0.18 150))}";
  expect(thin(85, green)).toEqual(["light --uno-brand-text/--uno-translucent 4.35"]); // 기본값이 통과해도 대표색을 바꾸면 달라진다
  expect(thin(88, green)).toEqual([]);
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

test("같은 변수를 두 번 선언하면 오류를 낸다", () => {
  const twice = ":root{--uno-brand:oklch(0.9 0 0)} .dark{--uno-brand:oklch(0.3 0 0)}";
  expect(() => contrastFailures(css, twice)).toThrow("--uno-brand");
});

test("입력란 테두리가 바탕과 3:1보다 흐리면 잡는다", () => {
  const f = contrastFailures(css, ":root{--uno-control-line:light-dark(oklch(0.91 0 0), oklch(0.31 0 0))}");
  expect(f.filter((x) => x.includes("--uno-control-line")).length).toBe(4);
});

test("프로젝트는 대표색과 색조만 바꿀 수 있다", () => {
  expect(overrideFailures(":root{--uno-hue:150;--uno-tint:0.01;--uno-brand:oklch(0.5 0 0);--uno-space-4:2rem;--uno-brnad:x}")).toEqual([
    "--uno-space-4는 프로젝트에서 바꿀 수 없음",
    "--uno-brnad는 프로젝트에서 바꿀 수 없음",
  ]);
});

test("크기 값은 compact와 터치 화면에서 다시 정할 수 있다", () => {
  expect(contrastFailures(`${css}\n[data-density="x"] { --uno-control-height: 1px; --uno-control-size: 1rem; --uno-control-pad: 1px; }`)).toEqual([]);
});

test("크기 값과 이름이 비슷한 색은 여전히 두 번 선언할 수 없다", () => {
  expect(() => contrastFailures(`${css}\n.x { --uno-control-line: oklch(0.6 0 0); }`)).toThrow("두 번 선언됨");
});

test("시연이 없는 항목과 사전에 없는 시연을 잡는다", () => {
  const index = 'const demos = {\n  button: a.B,\n  "text-field": a.C,\n  ghost: a.D,\n};';
  expect(demoFailures(["button", "text-field", "card"], index)).toEqual(["card: 시연 없음", "ghost: 사전에 없는 시연"]);
});

test("부품에 직접 적은 색과 시간을 잡고, 되풀이하는 움직임은 넘어간다", () => {
  const css = `.a { color: #fff; background: var(--uno-bg); }
.b { transition: opacity 200ms ease; }
.c { animation: spin 0.8s linear infinite; }
.d { background: oklch(0 0 0 / 0.5); color: white; }
/* 200ms */`;
  expect(rawValueFailures({ "x.css": css })).toEqual(["x.css: #fff", "x.css: 200ms", "x.css: oklch(", "x.css: white"]);
});

test("기호만 있는 섹션과 띄어쓰기만 다른 별칭을 잡는다", () => {
  expect(entryFailures({ "a.md": valid("모달", []).replace("## 움직임\n내용", "## 움직임\n- —") })).toEqual(["a.md: '움직임' 내용 없음"]);
  expect(entryFailures({ "a.md": valid("바텀 시트", []), "b.md": valid("모달", ["바텀시트"]) })).toEqual(["b.md: '바텀시트'가 a.md와 겹침"]);
});

const trend = `---
name: 반투명 막대
adopted: 2026-12-28
---
## 무엇
내용

## 판단 이유
내용

## 출처
- [어느 글](https://example.com/a)
`;

test("트렌드: 올바른 기록은 통과", () => expect(trendFailures({ "a.md": trend })).toEqual([]));

test("트렌드: 빠진 항목, 잘못된 날짜와 출처를 잡는다", () => {
  const f = (from: string | RegExp, to: string) => trendFailures({ "a.md": trend.replace(from, to) });
  expect(f("name: 반투명 막대\n", "")).toEqual(["a.md: 'name' 없음"]);
  expect(f("2026-12-28", "2026-02-30")).toEqual(["a.md: 'adopted'는 YYYY-MM-DD 날짜"]);
  expect(f("2026-12-28", "최근")).toEqual(["a.md: 'adopted'는 YYYY-MM-DD 날짜"]);
  expect(f("https://example.com/a", "a.md")).toEqual(["a.md: '출처'에 https 링크 필요"]);
  expect(f("## 출처", "## 참고")).toEqual(["a.md: '출처'에 https 링크 필요"]);
  expect(f("## 판단 이유\n내용", "## 판단 이유\n")).toEqual(["a.md: '판단 이유' 내용 없음"]);
});

test("색상표의 대비는 가장 낮은 바탕의 값을 버림해서 보여 준다", () => {
  const same = css.replace(/--uno-warning: [^;]+;/, "--uno-warning: oklch(0.5 0 0);");
  expect(textContrast(same, "--uno-warning")!.light).toBe("5.6"); // 흰 바탕이면 6.0
  expect(textContrast(css, "--uno-line")).toBeUndefined();
});
