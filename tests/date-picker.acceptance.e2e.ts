// 이슈 #34의 인수 기준. 기준 하나에 테스트 하나
import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/dictionary/date-picker/"));

test("키보드만으로 달력에서 날짜를 고르고 초점이 돌아온다", async ({ page }) => {
  const open = page.getByRole("button", { name: "예약일 달력 열기" });
  await open.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("gridcell", { name: "2026년 12월 29일 화요일" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("gridcell", { name: "2027년 1월 6일 수요일" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "예약일" })).toHaveValue("2027-01-06");
  await expect(page.getByRole("grid")).toHaveCount(0);
  await expect(open).toBeFocused();
});

test("여러 모양으로 써도 같은 날짜로 보인다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "예약일" });
  for (const text of ["2027-03-05", "20270305", "2027.03.05"]) {
    await field.fill("");
    await field.blur();
    await field.fill(text);
    await field.blur();
    await expect(field).toHaveValue("2027-03-05");
  }
});

test("없는 날짜와 고를 수 없는 날짜는 쓴 글을 남기고 이유를 알린다", async ({ page }) => {
  const field = page.getByRole("textbox", { name: "방문일" });
  for (const [text, reason] of [["2027-02-30", /없는 날짜/], ["2030-01-01", /2027-12-31까지/], ["2027-01-09", /다른 날/]] as const) {
    await field.fill(text);
    await field.blur();
    await expect(field).toHaveValue(text);
    await expect(field).toHaveAccessibleDescription(reason);
  }
});

test("마우스로 1년 뒤 날짜를 몇 번 만에 고른다", async ({ page }) => {
  await page.getByRole("button", { name: "예약일 달력 열기" }).click();
  await page.getByRole("button", { name: "다음 해" }).click();
  await page.getByRole("gridcell", { name: "2027년 12월 24일 금요일" }).click();
  await expect(page.getByRole("textbox", { name: "예약일" })).toHaveValue("2027-12-24");
});

test.describe("휴대폰", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 640 } });

  test("아이콘을 누르면 자판 없이 바텀 시트로 열리고, 칸을 누르면 달력이 열리지 않는다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "예약일" });
    await field.tap();
    await expect(field).toBeFocused();
    await expect(page.getByRole("grid")).toHaveCount(0);
    await page.getByRole("button", { name: "예약일 달력 열기" }).tap();
    const sheet = page.getByRole("dialog", { name: "예약일" });
    await expect(sheet.getByRole("grid")).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("INPUT");
    await sheet.getByRole("gridcell", { name: "2026년 12월 24일 목요일" }).tap();
    await expect(field).toHaveValue("2026-12-24");
    await expect(page.getByRole("grid")).toHaveCount(0);
    await expect(field).not.toBeFocused();
  });
});

test("모달 안에서 Esc를 누르면 달력만 닫힌다", async ({ page }) => {
  await page.getByRole("button", { name: "창에서 고르기" }).click();
  const modal = page.getByRole("dialog", { name: "마감일 정하기" });
  await modal.getByRole("button", { name: "마감일 달력 열기" }).click();
  await expect(page.getByRole("grid")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("grid")).toHaveCount(0);
  await expect(modal).toBeVisible();
});
