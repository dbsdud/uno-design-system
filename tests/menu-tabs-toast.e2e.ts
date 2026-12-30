import { expect, test, type Page } from "@playwright/test";

const demo = (page: Page) => page.getByRole("region", { name: "시연" });

test.describe("드롭다운 메뉴", () => {
  const trigger = (page: Page) => demo(page).getByRole("button", { name: "더 보기" });
  test.beforeEach(({ page }) => page.goto("/dictionary/dropdown-menu/"));

  test("방향키로 옮기고 Enter로 실행하며 초점이 연 버튼으로 돌아온다", async ({ page }) => {
    const item = (name: string) => page.getByRole("menuitem", { name });
    await trigger(page).focus();
    await page.keyboard.press("Enter");
    await expect(item("이름 바꾸기")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(item("삭제")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(item("이름 바꾸기")).toBeFocused();
    await page.keyboard.press("End");
    await expect(item("삭제")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(demo(page).getByText("고른 일: 복사하기")).toBeVisible();
    await expect(trigger(page)).toBeFocused();
  });

  test("버튼을 다시 누르거나 바깥을 누르면 닫히고, 쓸 수 없는 항목은 실행되지 않는다", async ({ page }) => {
    const menu = page.getByRole("menu");
    await trigger(page).click();
    await expect(menu).toBeVisible();
    await page.getByRole("menuitem", { name: "공유하기" }).click({ force: true });
    await expect(menu).toBeVisible();
    await trigger(page).click();
    await expect(menu).toBeHidden();
    await trigger(page).click();
    await expect(menu).toBeVisible();
    await page.mouse.click(5, 300);
    await expect(menu).toBeHidden();
  });

  for (const side of ["left:4px;top:4px", "right:4px;bottom:4px"]) {
    test(`화면 끝(${side})에서도 잘리지 않는다`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await trigger(page).evaluate((el, css) => { el.style.cssText = `position:fixed;z-index:11;${css}`; }, side);
      await trigger(page).click();
      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();
      await menu.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      const box = (await menu.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
      expect(box.y + box.height).toBeLessThanOrEqual(640);
    });
  }
});

test("탭은 방향키로 옮기면 내용과 밑줄이 함께 바뀐다", async ({ page }) => {
  await page.goto("/dictionary/tabs/");
  const tab = (name: string) => page.getByRole("tab", { name });
  await tab("홈").click();
  await page.keyboard.press("ArrowRight");
  await expect(tab("찜")).toBeFocused();
  await expect(tab("찜")).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
  await expect(page.getByRole("tabpanel")).toContainText("찜한");
  await page.keyboard.press("End");
  await expect(tab("마이")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab("홈")).toBeFocused();
  const [line, home] = [page.locator("[data-line]"), tab("홈")];
  await expect.poll(async () => Math.abs((await line.boundingBox())!.x - (await home.boundingBox())!.x)).toBeLessThan(1);
  await expect.poll(async () => Math.abs((await line.boundingBox())!.width - (await home.boundingBox())!.width)).toBeLessThan(1);
});

test.describe("토스트", () => {
  test("3초 뒤 사라지고, 연달아 띄우면 마지막 하나만 남는다", async ({ page }) => {
    await page.clock.install();
    await page.goto("/dictionary/toast/");
    const button = demo(page).getByRole("button", { name: "저장하기" });
    const toast = page.getByRole("status").getByText(/저장했어요/);
    await button.click();
    await page.clock.runFor(2000);
    await button.click();
    await expect(toast).toHaveCount(1);
    await expect(toast).toContainText("2번째");
    await page.clock.runFor(2000);
    await expect(toast).toBeVisible();
    await page.clock.runFor(1500);
    await expect(toast).toBeHidden();
  });

  test("스낵바는 6초 머물고, 마우스나 초점이 있으면 기다리며, 되돌릴 수 있다", async ({ page }) => {
    await page.clock.install();
    await page.goto("/dictionary/snackbar/");
    const remove = demo(page).getByRole("button", { name: "글 지우기" });
    const undo = page.getByRole("button", { name: "되돌리기" });
    await remove.click();
    await page.clock.runFor(5000);
    await expect(undo).toBeVisible();
    await undo.hover();
    await page.clock.runFor(10_000);
    await expect(undo).toBeVisible();
    await page.mouse.move(5, 5);
    await undo.focus();
    await page.clock.runFor(10_000);
    await expect(undo).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(undo).toBeHidden();
    await expect(demo(page).getByText("글 3개")).toBeVisible();
    await expect(page.locator("body")).not.toBeFocused();
  });
});
