import { expect, test } from "bun:test";
import { addValues } from "../uno-design/components/suggested-values";

const suggestions = [{ value: "restaurant", label: "맛집" }, { value: "여행", label: "여행" }];

test("쉼표로 나누고 앞뒤 빈칸, 빈 값, 중복을 뺀다", () => {
  expect(addValues(["카페"], " 전시 , , 카페,전시", suggestions)).toEqual(["카페", "전시"]);
});

test("추천의 이름이나 값을 직접 쓰면 추천 값으로 더한다", () => {
  expect(addValues([], "맛집, restaurant, 여행", suggestions)).toEqual(["restaurant", "여행"]);
});

test("더할 것이 없으면 받은 목록을 그대로 돌려준다", () => {
  const current = ["여행"];
  expect(addValues(current, " 여행 ,", suggestions)).toBe(current);
});
