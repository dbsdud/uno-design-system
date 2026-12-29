// 이슈 #35의 인수 기준. 기준 하나에 테스트 하나
import { expect, test, type Page } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/dictionary/date-range-picker/"));

const group = (page: Page, name: string) => page.getByRole("group", { name, exact: true });
const from = (page: Page, name: string) => group(page, name).getByRole("textbox", { name: "시작일" });
const to = (page: Page, name: string) => group(page, name).getByRole("textbox", { name: "종료일" });
const day = (page: Page, name: string) => page.getByRole("gridcell", { name });
const shows = async (page: Page, name: string, a: string, b: string) => {
  await expect(from(page, name)).toHaveValue(a);
  await expect(to(page, name)).toHaveValue(b);
};

test("시작일만 고르고 닫으면 원래 기간이 그대로다", async ({ page }) => {
  const closings = [() => page.keyboard.press("Escape"), () => page.getByRole("heading", { level: 1 }).click(), () => page.getByRole("button", { name: "닫기" }).click()];
  for (const [i, closing] of closings.entries()) {
    if (i === 2) await page.setViewportSize({ width: 360, height: 700 }); // 닫기 버튼은 바텀 시트에 있다
    await page.getByRole("button", { name: "시작일 달력 열기" }).first().click();
    await day(page, "2026년 12월 10일").click();
    await expect(page.getByRole("status").filter({ hasText: "종료일을 고르세요" })).toBeVisible();
    await closing();
    await expect(page.getByRole("grid")).toHaveCount(0);
    await shows(page, "조회 기간", "2026-12-01", "2026-12-29");
  }
});

test("최대 기간을 넘기면 한도를 알리고 시작일을 유지한 채 끝을 다시 고른다", async ({ page }) => {
  await page.getByRole("button", { name: "시작일 달력 열기" }).first().click();
  await day(page, "2026년 12월 1일").click();
  await day(page, "2027년 1월 20일").click();
  await expect(page.getByRole("status").filter({ hasText: "31일까지" })).toBeVisible();
  await day(page, "2026년 12월 31일").click();
  await shows(page, "조회 기간", "2026-12-01", "2026-12-31");
});

test("칩을 누르면 두 날짜가 바뀌고 날짜를 직접 바꾸면 맞는 칩만 선택된다", async ({ page }) => {
  const week = page.getByRole("button", { name: "최근 7일" });
  await week.click();
  await shows(page, "조회 기간", "2026-12-23", "2026-12-29");
  await expect(week).toHaveAttribute("aria-pressed", "true");
  await from(page, "조회 기간").fill("2026-12-01");
  await to(page, "조회 기간").fill("2026-12-31");
  await to(page, "조회 기간").blur();
  await expect(week).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "이번 달" })).toHaveAttribute("aria-pressed", "true");
});

test("종료일 칸에서 열면 종료일만 바뀐다", async ({ page }) => {
  await page.getByRole("button", { name: "종료일 달력 열기" }).first().click();
  await day(page, "2026년 12월 15일").click();
  await shows(page, "조회 기간", "2026-12-01", "2026-12-15");
});

test("막도록 정한 화면에서는 사이의 못 고르는 날을 알려 준다", async ({ page }) => {
  await from(page, "숙박 기간").fill("2027-01-04");
  await to(page, "숙박 기간").fill("2027-01-07");
  await to(page, "숙박 기간").blur();
  await expect(group(page, "숙박 기간").getByText(/2027-01-05/)).toBeVisible();
});

test("다음에 할 일과 전체 기간, 일수를 알린다", async ({ page }) => {
  const say = (text: string) => expect(page.getByRole("status").filter({ hasText: text })).toHaveCount(1);
  await page.getByRole("button", { name: "시작일 달력 열기" }).first().click();
  await say("시작일을 고르세요");
  await day(page, "2026년 12월 20일").click();
  await say("종료일을 고르세요");
  await day(page, "2026년 12월 24일").click();
  await say("2026-12-20 ~ 2026-12-24, 5일");
});
