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

test("흐르는 띠는 초당 60px로 흐르고 마우스, 초점, 버튼으로 멈춘다", async ({ page }) => {
  await page.goto("/dictionary/ticker/");
  const strip = page.getByRole("region", { name: "소식" });
  const track = strip.locator("> div");
  const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
  await expect.poll(() => track.evaluate((el) => Math.round(el.scrollWidth / 2 / (el.getAnimations()[0]!.effect!.getComputedTiming().duration as number / 1000)))).toBe(60);
  await expect(strip.getByRole("link")).toHaveCount(4); // 이어 보이게 복제한 것은 세지 않는다
  expect(await state()).toBe("running");
  await strip.hover();
  expect(await state()).toBe("paused");
  await page.mouse.move(0, 0);
  await strip.getByRole("link").first().focus();
  expect(await state()).toBe("paused");
  await page.getByRole("button", { name: "소식 멈추기" }).click();
  await page.mouse.move(0, 0);
  expect(await state()).toBe("paused");
  await page.getByRole("button", { name: "소식 흐르게 하기" }).click();
  await page.mouse.move(0, 0);
  expect(await state()).toBe("running");
});

test("흐르는 띠는 움직임 줄이기에서 멈춘 채 가로로 밀어 본다", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce", viewport: { width: 360, height: 700 } })).newPage();
  await page.goto("/dictionary/ticker/");
  const strip = page.getByRole("region", { name: "소식" });
  expect(await strip.evaluate((el) => { el.scrollLeft = 100; return [el.scrollLeft, el.getAnimations({ subtree: true }).length]; })).toEqual([100, 0]);
  await expect(page.getByRole("button", { name: "소식 멈추기" })).toBeHidden();
  await page.context().close();
});

test("떠 있는 창은 뒤 화면을 써도 남고, 닫으면 연 버튼으로 초점이 돌아온다", async ({ page }) => {
  await page.goto("/dictionary/floating-panel/");
  const opener = page.getByRole("button", { name: "방송 보기" });
  const panel = page.getByRole("dialog", { name: "생방송" });
  const ways = [() => page.keyboard.press("Escape"), () => panel.getByRole("button", { name: "닫기" }).click()];
  for (const close of ways) {
    await opener.click();
    await expect(panel).toBeFocused();
    await page.getByRole("heading", { level: 1 }).click();
    await expect(panel).toBeVisible();
    await panel.focus();
    await close();
    await expect(panel).toBeHidden();
    await expect(opener).toBeFocused();
  }
  await page.setViewportSize({ width: 360, height: 700 });
  await opener.click();
  await expect(page.locator("dialog[open]")).toBeVisible(); // 휴대폰에서는 바텀 시트다
});

test("상태 줄은 실패가 풀릴 때까지 남고, 풀리면 초점을 잃지 않는다", async ({ page }) => {
  await page.goto("/dictionary/banner/");
  await expect(page.getByRole("status")).toContainText("불러오지 못했어요");
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect(page.getByRole("button", { name: "다시 시도" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "최근 소식" })).toBeFocused();
});

test("검색란을 비우면 초점이 칸에 남는다", async ({ page }) => {
  await page.goto("/dictionary/search-field/");
  const box = page.getByRole("searchbox", { name: "과일 검색" });
  await box.fill("사과");
  await expect(page.getByRole("status")).toHaveText("1개");
  await page.getByRole("button", { name: "검색어 비우기" }).click();
  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();
});

test("모프는 자리를 그대로 두고 모양만 줄이며 두 번 실행하지 않는다", async ({ page }) => {
  await page.goto("/dictionary/morph/");
  const pay = page.getByRole("button", { name: "24,900원 결제하기" });
  const shape = () => pay.evaluate((el) => getComputedStyle(el, "::before").clipPath);
  const again = page.getByRole("button", { name: "처음으로" });
  const [size, below, wide] = [await pay.boundingBox(), await again.boundingBox(), await shape()];
  await pay.click();
  await expect(page.getByRole("status")).toHaveText("결제하는 중");
  await expect.poll(shape).not.toBe(wide);
  await pay.press("Enter");
  await expect(page.getByRole("status")).toHaveText("결제했어요");
  await page.mouse.move(0, 0);
  await expect.poll(() => pay.boundingBox()).toEqual(size);
  expect(await again.boundingBox()).toEqual(below);
  await expect(pay).toBeFocused();
  await pay.press("Enter");
  await page.waitForTimeout(400); // 다시 실행됐다면 300ms 뒤에 바뀐다
  await expect(page.getByRole("status")).toHaveText("결제했어요");
});

test("모프는 움직임 줄이기에서 모양을 유지하고 글로 알린다", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/dictionary/morph/");
  const pay = page.getByRole("button", { name: "24,900원 결제하기" });
  const shape = () => pay.evaluate((el) => getComputedStyle(el, "::before").clipPath);
  const wide = await shape();
  await pay.click();
  await expect(pay.getByText("결제하는 중")).toHaveCSS("opacity", "1");
  expect(await shape()).toBe(wide);
  await page.context().close();
});
