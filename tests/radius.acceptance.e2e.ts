// 이슈 #63의 인수 기준. 기준 하나에 테스트 하나
import { expect, test, type Locator, type Page } from "@playwright/test";

const radius = (target: Locator) => target.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
const demo = async (page: Page, id: string) => {
  await page.goto(`/dictionary/${id}/`);
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  return page.locator(".demo");
};

test("「기초」에서 고른 모서리가 같은 부품의 모서리와 같다", async ({ page }) => {
  await page.goto("/basics/");
  const rows = await page.locator("section", { has: page.getByRole("heading", { name: "모서리", exact: true }) }).locator("li").evaluateAll((all) =>
    all.flatMap((li) => li.querySelector("strong")!.textContent!.split(", ").map((use) => [use, getComputedStyle(li.querySelector(".shape")!).borderTopLeftRadius])),
  );
  const guide = Object.fromEntries(rows);

  const actual: Record<string, string> = {};
  actual["버튼"] = await radius((await demo(page, "button")).getByRole("button", { name: "저장하기" }).first());
  actual["입력란"] = await radius((await demo(page, "text-field")).getByRole("textbox", { name: "이름" }));
  actual["카드"] = await radius((await demo(page, "card")).getByRole("article").first());
  await (await demo(page, "dropdown-menu")).getByRole("button", { name: "더 보기" }).click();
  actual["메뉴"] = await radius(page.getByRole("menu"));
  await (await demo(page, "modal")).getByRole("button", { name: "모달 열기" }).click();
  actual["모달"] = await radius(page.getByRole("dialog"));

  expect(guide).toMatchObject(actual);
});

test("검색란은 입력란 부품과, 벤토 그리드의 칸은 카드 부품과 모서리가 같다", async ({ page }) => {
  const input = await radius((await demo(page, "text-field")).getByRole("textbox", { name: "이름" }));
  const card = await radius((await demo(page, "card")).getByRole("article").first());
  expect.soft(await radius((await demo(page, "search-field")).getByRole("searchbox", { name: "과일 검색" }))).toBe(input);
  const cells = await (await demo(page, "bento-grid")).getByRole("listitem").evaluateAll((all) => all.map((li) => getComputedStyle(li).borderTopLeftRadius));
  expect(new Set(cells)).toEqual(new Set([card]));
});

test("첫 화면의 검색란과 비우기 버튼은 입력란 부품과 모서리가 같다", async ({ page }) => {
  const input = await radius((await demo(page, "text-field")).getByRole("textbox", { name: "이름" }));
  await page.goto("/");
  const search = page.getByRole("searchbox", { name: "사전 검색" });
  await search.fill("창");
  expect.soft(await radius(search)).toBe(input);
  expect(await radius(page.getByRole("button", { name: "검색어 비우기" }))).toBe(input);
});
