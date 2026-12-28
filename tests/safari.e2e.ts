// Chrome과 Safari 엔진(WebKit)에서 모두 돌린다. 창을 닫는 움직임과 초점은 브라우저마다 다르게 동작한다
import { expect, test, type Page } from "@playwright/test";
import { COPY } from "../playwright.config";

const openDialog = async (page: Page, id: string, name: string) => {
  await page.goto(`/dictionary/${id}/`);
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  await page.getByRole("button", { name, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(350);
  return dialog;
};

for (const [id, name, axis] of [["modal", "모달 열기", "y"], ["bottom-sheet", "바텀 시트 열기", "y"], ["drawer", "메뉴 열기", "x"]] as const) {
  test(`${id}: 닫을 때도 움직이고 마우스로 연 버튼에 초점이 돌아온다`, async ({ page }) => {
    const dialog = await openDialog(page, id, name);
    const seen = await dialog.evaluate(
      (d, axis) =>
        new Promise<number>((resolve) => {
          const places = new Set<number>();
          const start = performance.now();
          d.querySelector<HTMLElement>('[aria-label="닫기"]')!.click();
          const frame = () => {
            if ((d as HTMLElement).offsetHeight) places.add(Math.round(d.getBoundingClientRect()[axis]));
            if (performance.now() - start < 500) requestAnimationFrame(frame);
            else resolve(places.size);
          };
          requestAnimationFrame(frame);
        }),
      axis,
    );
    expect(seen).toBeGreaterThan(2);
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name, exact: true })).toBeFocused();
  });
}

test("시트를 던지면 놓은 자리에서 이어서 내려간다", async ({ page }) => {
  const dialog = await openDialog(page, "bottom-sheet", "바텀 시트 열기");
  const box = (await dialog.boundingBox())!;
  const places = dialog.evaluate(
    (d) =>
      new Promise<number[]>((resolve) => {
        d.querySelector("header")!.addEventListener("pointerup", () => {
          const seen: number[] = [];
          const frame = () => {
            if (!(d as HTMLElement).offsetHeight || seen.length > 60) return resolve(seen);
            seen.push(Math.round(d.getBoundingClientRect().y));
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        });
      }),
  );
  await page.mouse.move(box.x + 60, box.y + 30);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) { await page.mouse.move(box.x + 60, box.y + 30 + i * 30); await page.waitForTimeout(12); }
  await page.mouse.up();
  const seen = await places;
  expect(new Set(seen).size).toBeGreaterThan(2);
  expect(seen).toEqual([...seen].sort((a, b) => a - b));
  await expect(dialog).toBeHidden();
});

test("창이 열려 있으면 뒤 화면이 스크롤되지 않는다", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 500 });
  const dialog = await openDialog(page, "modal", "모달 열기");
  await page.mouse.move(5, 250);
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});

test.describe("부품 조합", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${COPY}/all`);
    await page.waitForLoadState("networkidle");
  });

  test("시트 안의 확인 창을 닫아도 시트는 남는다", async ({ page }) => {
    await page.getByRole("button", { name: "시트 열기" }).click();
    for (const close of [() => page.keyboard.press("Escape"), () => page.getByRole("dialog", { name: "안쪽 모달" }).getByRole("button", { name: "닫기" }).click()]) {
      await page.getByRole("button", { name: "확인 창 열기" }).click();
      const inner = page.getByRole("dialog", { name: "안쪽 모달" });
      await expect(inner).toBeVisible();
      await close();
      await expect(inner).toBeHidden();
      await page.waitForTimeout(300);
      await expect(page.getByRole("dialog", { name: "바깥 시트" })).toBeVisible();
    }
  });

  test("초점이 있던 토스트가 바뀌어도 새 토스트가 사라지고 초점을 잃지 않는다", async ({ page }) => {
    const remove = page.getByRole("button", { name: "지우기", exact: true });
    const undo = page.getByRole("button", { name: "되돌리기" });
    await remove.focus();
    await page.keyboard.press("Enter");
    await undo.focus();
    await remove.evaluate((el) => (el as HTMLElement).click());
    await expect(page.locator("body")).not.toBeFocused();
    await expect(undo).toBeHidden({ timeout: 8000 });
  });

  test("고른 탭이 없어지면 첫 탭을 보여 준다", async ({ page }) => {
    await page.getByRole("tab", { name: "둘" }).click();
    await page.getByRole("button", { name: "둘 없애기" }).click();
    await expect(page.getByRole("tab", { name: "하나" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("첫 내용")).toBeVisible();
  });

  test("메뉴 바깥을 눌러 닫아도 초점이 버튼에 남는다", async ({ page }) => {
    await page.getByRole("button", { name: "메뉴" }).click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.mouse.click(600, 600);
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(page.getByRole("button", { name: "메뉴" })).toBeFocused();
  });
});
