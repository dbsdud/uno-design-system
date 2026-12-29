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

test("표는 360px에서 표 안에서만 가로로 밀리고 이름 칸은 남는다", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 700 } })).newPage();
  await page.goto("/dictionary/table/");
  const box = page.getByRole("region", { name: "시연" }).getByRole("region");
  const name = box.getByRole("rowheader").first();
  const before = (await name.boundingBox())!.x;
  await box.evaluate((el) => { el.scrollLeft = 80; });
  expect(await box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect((await name.boundingBox())!.x).toBeCloseTo(before, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  // 제목 글자와 숫자의 오른쪽 끝이 같은 줄에 있다
  const right = (el: Element) => { const range = document.createRange(); range.selectNodeContents([...el.childNodes].findLast((n) => n.nodeType === 3)!); return range.getBoundingClientRect().right; };
  expect(await box.getByRole("button", { name: "방문" }).evaluate(right)).toBeCloseTo(await box.getByRole("cell").first().evaluate(right), 0);
});

test("사전 글의 링크는 모두 있는 페이지로 간다", async ({ request }) => {
  const broken: string[] = [];
  await Promise.all(ids.map(async (id) => {
    const page = `/dictionary/${id}/`;
    const article = (await (await request.get(page)).text()).match(/<article[\s\S]*<\/article>/)![0];
    for (const [, href] of article.matchAll(/href="([^"]+)"/g)) if (!/^https:/.test(href!) && !(await request.get(new URL(href!, `http://x${page}`).pathname)).ok()) broken.push(`${id}: ${href}`);
  }));
  expect(broken).toEqual([]);
});

test("표의 제목을 누르면 순서가 바뀌고 방향을 알린다", async ({ page }) => {
  await page.goto("/dictionary/table/");
  const demo = page.getByRole("region", { name: "시연" });
  const head = demo.getByRole("columnheader", { name: "방문" });
  await expect(head).toHaveAttribute("aria-sort", "descending");
  const first = await demo.getByRole("rowheader").first().innerText();
  await head.getByRole("button").click();
  await expect(head).toHaveAttribute("aria-sort", "ascending");
  await expect(demo.getByRole("rowheader").last()).toHaveText(first);
});

test("검색되는 선택 목록은 키보드로 고르고, 목록에 없는 글은 값이 되지 않는다", async ({ page }) => {
  await page.goto("/dictionary/combobox/");
  const demo = page.getByRole("region", { name: "시연" });
  const box = demo.getByRole("combobox");
  await expect(async () => { await box.fill("부"); await expect(demo.getByRole("option")).not.toHaveCount(0, { timeout: 300 }); }).toPass();
  await box.press("ArrowDown");
  const active = demo.locator(`[id="${await box.getAttribute("aria-activedescendant")}"]`);
  const picked = await active.innerText();
  await box.press("Enter");
  await expect(box).toHaveValue(picked);
  await expect(box).toHaveAttribute("aria-expanded", "false");
  await expect(box).toBeFocused();
  await box.fill("없는 곳");
  await expect(demo.getByRole("status")).toContainText("찾지 못했어요");
  await box.press("Escape");
  await expect(box).toHaveValue(picked);
  await box.fill("없는 곳");
  await page.keyboard.press("Tab");
  await expect(box).toHaveValue(picked);
  await box.click();
  await demo.getByRole("option").nth(3).click();
  await expect(box).not.toHaveValue(picked);
});

test("쪽을 옮기면 지금 쪽을 알리고 끝에서도 초점을 잃지 않는다", async ({ page }) => {
  await page.goto("/dictionary/pagination/");
  const nav = page.getByRole("region", { name: "시연" }).getByRole("navigation");
  await expect(async () => { await nav.getByRole("link", { name: "2쪽", exact: true }).click(); await expect(nav.locator("[aria-current=page]")).toHaveText("2", { timeout: 300 }); }).toPass();
  await nav.getByRole("link", { name: "12쪽", exact: true }).click();
  await expect(nav.getByRole("link", { name: "12쪽", exact: true })).toBeFocused();
  const next = nav.getByRole("link", { name: "다음" });
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await next.press("Enter");
  await expect(nav.locator("[aria-current=page]")).toHaveText("12");
});

test("사이드바는 넓으면 늘 보이고 360px에서는 드로어로 열린다", async ({ browser }) => {
  for (const width of [1100, 360]) {
    const page = await (await browser.newContext({ viewport: { width, height: 700 } })).newPage();
    await page.goto("/dictionary/sidebar/");
    await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
    const demo = page.getByRole("region", { name: "시연" });
    const open = demo.getByRole("button", { name: "메뉴 열기" });
    if (width === 360) { await expect(demo.getByRole("navigation")).toBeHidden(); await open.click(); } else await expect(open).toBeHidden();
    await demo.getByRole("link", { name: "사용자" }).click();
    await expect(demo.getByRole("heading", { name: "사용자" })).toBeVisible();
    if (width === 360) { await expect(demo.getByRole("dialog")).toBeHidden(); await expect(open).toBeFocused(); }
    else await expect(demo.getByRole("link", { name: "사용자" })).toHaveAttribute("aria-current", "page");
    await page.close();
  }
});

test("파일은 골라서도 끌어 놓아서도 올리고, 실패한 파일만 다시 시도한다", async ({ page }) => {
  await page.goto("/dictionary/file-upload/");
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const demo = page.getByRole("region", { name: "시연" });
  const rows = demo.getByRole("listitem");
  const failed = rows.filter({ hasText: "연결이 끊겼어요" });
  await expect(failed).toHaveCount(1);
  await failed.getByRole("button", { name: /다시 시도/ }).click();
  await expect(failed).toHaveCount(0);
  await expect(rows.filter({ hasText: "올렸어요" })).toHaveCount(2);
  await demo.locator("input[type=file]").setInputFiles({ name: "고른 사진.png", mimeType: "image/png", buffer: Buffer.from("a") });
  await expect(rows.filter({ hasText: "고른 사진.png" })).toContainText("올렸어요");
  const data = await page.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File(["a"], "끌어온 사진.png", { type: "image/png" })); d.items.add(new File(["a"], "문서.txt", { type: "text/plain" })); return d; });
  await demo.locator("label").dispatchEvent("drop", { dataTransfer: data });
  await expect(rows.filter({ hasText: "끌어온 사진.png" })).toContainText("올렸어요");
  await expect(rows.filter({ hasText: "문서.txt" })).toContainText("사진만 올릴 수 있어요");
});

test("차트의 값은 표로도 볼 수 있고 막대는 0에서 시작한다", async ({ page }) => {
  for (const [id, rows] of [["line-chart", 7], ["radar-chart", 6]] as const) {
    await page.goto(`/dictionary/${id}/`);
    const demo = page.getByRole("region", { name: "시연" });
    await demo.getByText("표로 보기").click();
    await expect(demo.getByRole("rowheader")).toHaveCount(rows);
  }
  await page.goto("/dictionary/bar-chart/");
  const bars = await page.getByRole("region", { name: "시연" }).locator("[data-value]").evaluateAll((els) => els.map((el) => [Number((el as HTMLElement).dataset.value), el.getBoundingClientRect().width, el.getBoundingClientRect().x] as const));
  for (const [value, width, x] of bars) { expect(width / bars[0]![1]).toBeCloseTo(value / bars[0]![0], 1); expect(x).toBe(bars[0]![2]); }
});

test("꺾은선 차트에 마우스를 올리면 가까운 날의 값을 보여 준다", async ({ page }) => {
  await page.goto("/dictionary/line-chart/");
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const demo = page.getByRole("region", { name: "시연" });
  const chart = demo.getByRole("img");
  const { x, y, width, height } = (await chart.boundingBox())!;
  const read = demo.locator("[data-readout]");
  const last = "일요일이번 주 210명지난주 160명";
  await expect(read).toHaveText(last);
  await page.mouse.move(x + width * 0.3, y + height / 2);
  await expect(read).toHaveText("수요일이번 주 128명지난주 140명");
  await page.mouse.move(0, 0);
  await expect(read).toHaveText(last);
});

test("사진을 못 불러오면 이름 첫 글자가 보인다", async ({ page }) => {
  await page.goto("/dictionary/avatar/");
  const broken = page.getByRole("region", { name: "시연" }).locator("img[data-broken]");
  expect(await broken.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(0);
  await expect(broken).toBeHidden();
  await expect(broken.locator("..")).toHaveText("이");
});

test("여러 줄 입력란은 내용만큼 커지다 멈추고, 넘친 글을 자르지 않는다", async ({ page }) => {
  await page.goto("/dictionary/textarea/");
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const demo = page.getByRole("region", { name: "시연" });
  const box = demo.getByRole("textbox");
  const height = async () => (await box.boundingBox())!.height;
  const small = await height();
  await box.fill("한 줄\n".repeat(6));
  const grown = await height();
  expect(grown).toBeGreaterThan(small);
  await box.fill("가".repeat(120));
  await expect(box).toHaveValue("가".repeat(120));
  await expect(box).toHaveAttribute("aria-invalid", "true");
  await expect(demo).toContainText("20자를 줄여 주세요");
  await box.fill("한 줄\n".repeat(40));
  expect(await height()).toBeLessThan(400);
});

test("복사 버튼은 누른 자리에서 결과를 알리고 폭이 바뀌지 않으며 실패도 알린다", async ({ browser }) => {
  const context = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] });
  const page = await context.newPage();
  await page.goto("/dictionary/copy-button/");
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const demo = page.getByRole("region", { name: "시연" });
  const button = demo.getByRole("button");
  const before = await button.boundingBox();
  await button.click();
  await expect(demo.getByRole("status")).toHaveText("복사했어요");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await demo.locator("code").innerText());
  expect(await button.boundingBox()).toEqual(before);
  await expect(demo.getByRole("status")).toHaveText("", { timeout: 4000 });
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("막힘")); });
  await button.click();
  await expect(demo.getByRole("status")).toContainText("복사하지 못했어요");
});

test("간편 로그인 버튼은 크기가 모두 같다", async ({ page }) => {
  await page.goto("/dictionary/social-login/");
  const sizes = await page.getByRole("region", { name: "시연" }).getByRole("button").evaluateAll((els) => els.map((el) => `${el.clientWidth}x${el.clientHeight}`));
  expect(sizes.length).toBeGreaterThan(1);
  expect(new Set(sizes).size).toBe(1);
});
