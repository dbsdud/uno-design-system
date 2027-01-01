// 이슈 #28의 인수 기준. 기준 하나에 테스트 하나
import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const total = readdirSync(new URL("../uno-design/dictionary", import.meta.url)).filter((f) => f.endsWith(".md")).length;

test("첫 화면의 모든 항목에 미리보기 그림이 있다", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main li")).toHaveCount(total);
  const drawn = await page.locator("main li a svg").evaluateAll((all) => all.filter((svg) => (svg as SVGSVGElement).getBBox().width > 20).length);
  expect(drawn).toBe(total);
});

test("360px에서 미리보기가 두 열로 놓이고 가로로 밀리지 않는다", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  await page.goto("/");
  const [first, second, third] = await page.locator("main section").first().locator("li").evaluateAll((all) => all.map((li) => li.getBoundingClientRect().toJSON()));
  expect(second.y).toBe(first.y);
  expect(third.y).toBeGreaterThan(first.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("검색하면 맞는 미리보기만 남는다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("별 다섯");
  await expect(page.locator("main li a svg:visible")).toHaveCount(1);
  await expect(page.getByRole("link", { name: /별점/ })).toBeVisible();
});

test("「기초」에서 값을 견주고 움직임을 재생할 수 있다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "주요 메뉴" }).getByRole("link", { name: "기초" }).click();
  for (const name of ["글자", "간격", "모서리", "그림자", "움직임"]) await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  const ball = page.locator("[data-ball]").first();
  const before = (await ball.boundingBox())!.x;
  await page.getByRole("button", { name: "움직여 보기" }).click();
  await expect.poll(async () => (await ball.boundingBox())!.x).toBeGreaterThan(before + 50);
});

test("색상표의 글자색마다 밝은 화면과 어두운 화면의 대비가 보인다", async ({ page }) => {
  await page.goto("/colors/");
  for (const name of ["text", "text-muted", "brand-text", "accent-text", "success", "warning", "danger", "info", "on-brand", "on-accent"]) {
    const item = page.getByRole("listitem").filter({ has: page.getByText(`--uno-${name}`, { exact: true }) });
    await expect(item, name).toContainText(/밝은 \d+\.\d · 어두운 \d+\.\d/);
  }
});
