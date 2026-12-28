import { expect, test } from "bun:test";
import { contrastFailures } from "./check";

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
