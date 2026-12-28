import { expect, test } from "bun:test";
import { matches } from "./search";

const sheet = { name: "바텀 시트", en: "Bottom Sheet", aliases: ["하단 시트"], looks: "화면 아래에서 올라와 일부를 덮는 창" };

test("이름, 영문, 별칭, 묘사로 찾는다", () => {
  for (const q of ["바텀", "bottom", "하단", "덮는 창"]) expect(matches(q, sheet)).toBe(true);
});
test("띄어쓰기와 대소문자를 가리지 않는다", () => {
  for (const q of ["바텀시트", "BOTTOMSHEET", " 바텀  시트 "]) expect(matches(q, sheet)).toBe(true);
});
test("어미가 달라도 낱말의 앞부분으로 찾는다", () => expect(matches("아래에서 올라오는", sheet)).toBe(true));
test("여러 낱말은 모두 맞아야 한다", () => expect(matches("바텀 모달", sheet)).toBe(false));
test("빈 검색어는 모두 보여 준다", () => expect(matches("  ", sheet)).toBe(true));
