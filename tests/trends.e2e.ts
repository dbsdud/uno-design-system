import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const count = readdirSync(new URL("../uno-design/trends/", import.meta.url)).filter((f) => f.endsWith(".md")).length;

test("트렌드 화면은 채택한 유행을 이유, 날짜, 출처와 함께 보여 주고 없으면 안내한다", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "트렌드" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("트렌드");
  await expect(page.getByRole("article")).toHaveCount(count);
  await expect(page.getByText("아직 기준에 넣은 유행이 없어요")).toHaveCount(count ? 0 : 1);
  for (const article of await page.getByRole("article").all()) {
    await expect(article.locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
    await expect(article.getByRole("heading", { name: "출처" })).toBeVisible();
    expect(await article.locator('a[href^="https://"]').count()).toBeGreaterThan(0);
    await expect(article.locator('a[href*=".md"]')).toHaveCount(0); // 저장소 안의 규칙 파일은 공개된 화면이 없다
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
