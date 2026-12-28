import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const count = readdirSync(new URL("../trends/", import.meta.url)).filter((f) => f.endsWith(".md")).length;

test("트렌드 화면에서 상태, 이유, 날짜, 출처를 읽을 수 있다", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "트렌드" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("트렌드");
  await expect(page.getByRole("article")).toHaveCount(count);
  const bar = page.getByRole("article", { name: "반투명 막대" });
  await expect(page.getByRole("region", { name: "관찰" }).getByRole("article", { name: "반투명 막대" })).toBeVisible();
  await expect(bar).toContainText("판단 이유");
  await expect(bar.locator("time")).toHaveAttribute("datetime", /^\d{4}-\d{2}-\d{2}$/);
  expect(await bar.getByRole("link").count()).toBeGreaterThan(0);
  await expect(bar.getByRole("heading", { name: "출처" })).toBeVisible();
  await expect(bar.locator('a[href*=".md"]')).toHaveCount(0); // 저장소 안의 규칙 파일은 공개된 화면이 없다
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
