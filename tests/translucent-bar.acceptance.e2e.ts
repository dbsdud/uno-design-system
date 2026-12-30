// 이슈 #18의 인수 기준. 기준 하나에 테스트 하나
import { expect, test, type Locator, type Page } from "@playwright/test";

/** 화면에 찍힌 막대의 바탕을 본다. seen: 뒤가 비쳐 생긴 색 차이(불투명하면 0), contrast: 막대의 글자와 가장 불리한 바탕의 대비 */
async function look(page: Page, bar: Locator) {
  await bar.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const box = (await bar.boundingBox())!;
  const colors = await bar.evaluate((el) => {
    const texts = [...el.querySelectorAll("a, strong")].map((t) => getComputedStyle(t).color);
    for (const child of el.children) (child as HTMLElement).style.visibility = "hidden"; // 바탕만 찍는다
    return texts;
  });
  const png = (await page.screenshot({ clip: { x: box.x + 16, y: box.y + 2, width: box.width - 32, height: box.height - 4 } })).toString("base64");
  return bar.evaluate(async (el, { png, colors }) => {
    for (const child of el.children) (child as HTMLElement).style.visibility = "";
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true })!;
    const linear = Array.from({ length: 256 }, (_, v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    const texts = colors.map((color) => {
      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
      return 0.2126 * linear[r!]! + 0.7152 * linear[g!]! + 0.0722 * linear[b!]!;
    });
    canvas.drawImage(image, 0, 0);
    const { data } = canvas.getImageData(0, 0, image.width, image.height);
    let [seen, low, high] = [0, 1, 0] as [number, number, number];
    for (let i = 0; i < data.length; i += 4) {
      for (const channel of [0, 1, 2]) seen = Math.max(seen, Math.abs(data[i + channel]! - data[channel]!)); // 첫 점과 견준다
      const back = 0.2126 * linear[data[i]!]! + 0.7152 * linear[data[i + 1]!]! + 0.0722 * linear[data[i + 2]!]!;
      low = Math.min(low, back);
      high = Math.max(high, back);
    }
    const contrast = Math.min(...texts.flatMap((text) => [low, high].map((back) => (Math.max(back, text) + 0.05) / (Math.min(back, text) + 0.05))));
    return { seen, contrast };
  }, { png, colors });
}

/** 사전의 시연에서 반투명을 켜고 스크롤되는 화면을 돌려준다 */
async function translucentDemo(page: Page, id: string) {
  await page.goto(`/dictionary/${id}/`);
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const demo = page.getByRole("region", { name: "시연" });
  await demo.getByRole("switch", { name: "반투명" }).check();
  await demo.getByRole("region").evaluate((el) => el.scrollIntoView({ block: "center" }));
  return demo;
}
const scroll = (screen: Locator, top: number) => screen.evaluate((el, y) => new Promise((done) => { el.scrollTop = y; requestAnimationFrame(() => requestAnimationFrame(done)); }), top);

/** 사이트를 아래로 내렸다가 조금 올린다 */
async function backUp(page: Page) {
  await page.goto("/");
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, 900);
  await expect(page.getByRole("banner")).not.toBeInViewport();
  await page.mouse.wheel(0, -60);
  await expect(page.getByRole("banner")).toBeInViewport({ ratio: 1 });
}

test("AC1 트렌드 화면에서 반투명 막대의 설명, 채택 이유, 출처가 보인다", async ({ page }) => {
  await page.goto("/trends/");
  const trend = page.getByRole("article", { name: "반투명 막대" });
  for (const name of ["무엇", "판단 이유", "출처"]) await expect(trend.getByRole("heading", { name })).toBeVisible();
  await expect(trend.getByRole("link", { name: /Materials/ })).toHaveAttribute("href", /^https:\/\/developer\.apple\.com\//);
});

test("AC2 반투명 시연의 글과 사진을 스크롤하면 막대 뒤로 비치고 막대의 글자는 계속 읽힌다", async ({ page }) => {
  test.setTimeout(30_000);
  for (const [id, width] of [["sticky-header", 1100], ["bottom-tab-bar", 360]] as const) {
    await page.setViewportSize({ width, height: 700 });
    const demo = await translucentDemo(page, id);
    const screen = demo.getByRole("region");
    const bar = id === "sticky-header" ? screen.locator("header") : demo.getByRole("navigation");
    await expect(screen.getByRole("img").first()).toBeAttached();
    await scroll(screen, 500);
    const seen: number[] = [];
    for (let top = 480; top >= 80; top -= 80) { // 올리는 동안에는 고정 헤더도 보인다
      await scroll(screen, top);
      const now = await look(page, bar);
      seen.push(now.seen);
      expect(now.contrast, `${id} ${top}px`).toBeGreaterThanOrEqual(4.5);
    }
    expect(Math.max(...seen), id).toBeGreaterThan(5);
  }
});

test("AC3 투명도 줄이기나 대비 높이기를 켜면 반투명 막대가 불투명하다", async ({ page }) => {
  test.setTimeout(30_000);
  const cdp = await page.context().newCDPSession(page);
  const seen = async () => {
    const demo = await translucentDemo(page, "bottom-tab-bar");
    await scroll(demo.getByRole("region"), 200);
    const tabs = (await look(page, demo.getByRole("navigation"))).seen;
    await backUp(page);
    return { tabs, top: (await look(page, page.getByRole("banner"))).seen };
  };
  const before = await seen();
  expect(before.tabs).toBeGreaterThan(0);
  expect(before.top).toBeGreaterThan(0);
  for (const feature of [{ name: "prefers-reduced-transparency", value: "reduce" }, { name: "prefers-contrast", value: "more" }]) {
    await cdp.send("Emulation.setEmulatedMedia", { features: [feature] });
    expect(await seen(), feature.name).toEqual({ tabs: 0, top: 0 });
  }
});

test("AC4 사이트를 내렸다가 조금 올리면 상단 막대가 나타나고 뒤로 내용이 비친다", async ({ page }) => {
  await backUp(page);
  expect((await look(page, page.getByRole("banner"))).seen).toBeGreaterThan(0);
});
