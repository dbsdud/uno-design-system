import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

const ids = readdirSync(new URL("../dictionary/", import.meta.url)).map((f) => f.replace(".md", ""));
const GROUPS = 4; // 동시에 나눠 돌린다

for (let group = 0; group < GROUPS; group++) {
  test(`모든 시연이 오류 없이 움직이고 움직임 줄이기를 지킨다 (${group + 1}/${GROUPS})`, async ({ browser }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({ viewport: { width: 360, height: 700 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const problems: string[] = [];
    let id = "";
    page.on("pageerror", (e) => problems.push(`${id}: ${e.message}`));
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) problems.push(`${id}: ${m.text()}`); });
    for (id of ids.filter((_, i) => i % GROUPS === group)) {
      await page.goto(`/dictionary/${id}/`);
      await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
      problems.push(...(await page.evaluate(async () => {
        const found = new Set<string>();
        const region = document.querySelector<HTMLElement>('[aria-label="시연"]')!;
        if (!region.innerText.trim() && !region.querySelector("svg, input")) found.add("시연이 비어 있음");
        if (region.innerText.includes("준비하고 있어요")) found.add("시연 없음");
        const look = () => {
          if (document.documentElement.scrollWidth > 360) found.add(`가로로 밀림 ${document.documentElement.scrollWidth}px`);
          for (const a of document.getAnimations()) {
            const effect = a.effect as KeyframeEffect;
            const moves = ["transform", "translate", "scale", "rotate"].some((p) => new Set(effect.getKeyframes().map((k) => k[p]).filter(Boolean)).size > 1);
            if (moves) found.add("움직임 줄이기에서 이동함");
            if (effect.getTiming().iterations === Infinity) found.add("움직임 줄이기에서 되풀이함");
          }
        };
        const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
        look();
        for (const button of region.querySelectorAll<HTMLElement>("button:not(:disabled), input[type=checkbox], input[type=radio]")) {
          if (button.isConnected) button.click();
          await wait(30);
          look();
        }
        await wait(350); // 기다림 표시는 300ms 뒤에 나온다
        look();
        return [...found];
      })).map((p) => `${id}: ${p}`));
    }
    expect(problems).toEqual([]);
  });
}

test("순서를 바꾸면 항목이 미끄러지고 바뀐 자리를 알린다", async ({ page }) => {
  await page.goto("/dictionary/list-reorder/");
  await page.getByRole("button", { name: "빨래 개기 위로" }).click();
  await expect(page.getByRole("status")).toContainText("1번째");
  await expect(page.getByRole("button", { name: "빨래 개기 위로" })).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("region", { name: "시연" }).getByRole("listitem").first()).toContainText("빨래 개기");
});

test("스테퍼는 한계에 닿아도 초점을 잃지 않는다", async ({ page }) => {
  await page.goto("/dictionary/stepper/");
  const less = page.getByRole("button", { name: "수량 줄이기" });
  await less.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press("Enter");
  await expect(less).toBeFocused();
  await expect(less).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("region", { name: "시연" }).getByRole("status")).toHaveText("1");
});

test("끝없는 목록은 실패하면 다시 시도할 수 있고 끝을 알린다", async ({ page }) => {
  await page.goto("/dictionary/infinite-scroll/");
  const bottom = () => page.locator("[data-scroll]").evaluate((el) => el.scrollTo(0, el.scrollHeight));
  const retry = page.getByRole("button", { name: "다시 시도" });
  await expect(async () => { await bottom(); await expect(retry).toBeVisible({ timeout: 200 }); }).toPass({ timeout: 8000 });
  await retry.click();
  await expect(async () => { await bottom(); await expect(page.getByText("마지막 글이에요")).toBeVisible({ timeout: 200 }); }).toPass({ timeout: 8000 });
});

test("툴팁은 초점으로도 뜨고 Esc로 닫힌다", async ({ page }) => {
  await page.goto("/dictionary/tooltip/");
  await page.getByRole("region", { name: "시연" }).getByRole("button").first().focus();
  const tip = page.getByRole("tooltip");
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
});
