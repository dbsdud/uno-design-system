// 이슈 #33의 인수 기준. 스킬이 답하는지는 scripts/acceptance.ts의 suggest가 본다
import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/dictionary/suggested-input/"));

test("추천 칩을 누르면 값과 칩의 선택 상태가 함께 바뀌고 낭독된다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "배달 요청" });
  const chip = page.getByRole("group", { name: "배달 요청 추천" }).getByRole("button", { name: "문 앞" });
  await chip.click();
  await expect(field).toHaveValue("문 앞에 놓아 주세요");
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("status").filter({ hasText: "문 앞에 놓아 주세요" })).toHaveCount(1);
});

test("추천에 없는 답을 직접 쓸 수 있고 추천과 같으면 칩이 선택된다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "배달 요청" });
  const chip = page.getByRole("button", { name: "문 앞" });
  await field.fill("옆집에 맡겨 주세요");
  await expect(field).toHaveValue("옆집에 맡겨 주세요");
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  await field.fill("문 앞에 놓아 주세요");
  await expect(chip).toHaveAttribute("aria-pressed", "true");
});

test("여러 개를 받는 칸은 Enter나 쉼표로 더하고 하나씩 지운다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "라벨" });
  await field.pressSequentially("바다,산책");
  await field.press("Enter");
  await expect(field).toHaveValue("");
  await page.getByRole("button", { name: "바다 지우기" }).click();
  await expect(page.getByRole("button", { name: "바다 지우기" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "산책 지우기" })).toBeVisible();
});

test("초점이 있을 때만 보이는 추천을 키보드와 마우스로 고를 수 있다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "월요일" });
  const chip = page.getByRole("group", { name: "월요일 추천" }).getByRole("button", { name: "집" });
  await expect(chip).toBeHidden();
  await field.focus();
  await page.keyboard.press("Tab");
  await expect(chip).toBeFocused();
  await page.keyboard.press("Space");
  await expect(field).toHaveValue("집");
  await page.getByRole("textbox", { name: "화요일" }).focus();
  await expect(chip).toBeHidden();
  await page.getByRole("group", { name: "화요일 추천" }).getByRole("button", { name: "회사" }).click();
  await expect(page.getByRole("textbox", { name: "화요일" })).toHaveValue("회사");
});
