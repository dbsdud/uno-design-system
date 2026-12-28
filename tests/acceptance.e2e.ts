// 이슈 #5의 인수 기준. 기준 하나에 테스트 하나
import { expect, test, type Page } from "@playwright/test";
import { COPY } from "../playwright.config";

/** 버튼을 누른 뒤 창이 화면에서 지나간 세로 위치를 모두 모은다 */
const positions = (page: Page, button: string) =>
  page.getByRole("button", { name: button, exact: true }).evaluate(
    (el) =>
      new Promise<number[]>((resolve) => {
        const seen = new Set<number>();
        const start = performance.now();
        const look = () => {
          for (const d of document.querySelectorAll("dialog")) if (d.offsetHeight) seen.add(Math.round(d.getBoundingClientRect().y));
        };
        look(); // 닫을 때는 누르기 전 위치부터 견준다
        (el as HTMLElement).click();
        const frame = () => {
          look();
          if (performance.now() - start < 500) requestAnimationFrame(frame);
          else resolve([...seen]);
        };
        requestAnimationFrame(frame);
      }),
  );

test("AC1 사전을 묘사로 검색해 들어가면 시연을 조작할 수 있다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("아래에서 올라오는");
  await page.getByRole("link", { name: /바텀 시트/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("바텀 시트");
  await expect(page.getByRole("heading", { name: "쓰지 말 때" })).toBeVisible();
  await page.getByRole("region", { name: "시연" }).getByRole("button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("AC2 움직임 줄이기를 켜면 창이 이동하지 않고 나타나고 사라진다", async ({ page }) => {
  for (const [path, open, close] of [
    ["/dictionary/modal/", "모달 열기", "닫기"],
    ["/dictionary/bottom-sheet/", "바텀 시트 열기", "닫기"],
  ] as const) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path);
    expect((await positions(page, open)).length, `${path} 평소에는 움직인다`).toBeGreaterThan(2);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    expect(await positions(page, open), `${path} 열기`).toHaveLength(1);
    expect(await positions(page, close), `${path} 닫기`).toHaveLength(1);
    await expect(page.getByRole("dialog")).toBeHidden();
  }
});

test("AC3 Tailwind 없는 Next.js에 복사한 부품이 추가 설정 없이 동작한다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.location().url.includes("favicon") && errors.push(m.text()));
  const background = () => page.getByRole("button", { name: "모달 열기" }).evaluate((e) => getComputedStyle(e.ownerDocument.body).getPropertyValue("--uno-bg") && getComputedStyle(e).backgroundColor);
  await page.goto(COPY);
  await expect(page.getByRole("button", { name: "서버에서 그린 버튼" })).toBeVisible();
  expect(await background()).not.toBe("rgba(0, 0, 0, 0)");
  for (const [open, title] of [["모달 열기", "복사한 모달"], ["시트 열기", "복사한 시트"]] as const) {
    await page.getByRole("button", { name: open }).click();
    const dialog = page.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    const color = () => dialog.evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.emulateMedia({ colorScheme: "light" });
    const light = await color();
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await color(), "어두운 화면에서 색이 바뀐다").not.toBe(light);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  }
  expect(errors).toEqual([]);
});

// 이슈 #12의 AC2. 공개 주소와 자동 갱신(AC1, AC3)은 실제 주소에서 확인한다
test("없는 주소를 열면 안내와 사전으로 가는 링크가 보인다", async ({ page }) => {
  const response = await page.goto("/dictionary/no-such-entry/");
  expect(response!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("페이지를 찾지 못했어요");
  await page.getByRole("link", { name: "사전에서 찾아보기" }).click();
  await expect(page.getByRole("searchbox")).toBeVisible();
});
