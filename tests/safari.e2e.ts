// 기본은 Chrome만, SAFARI=1이면 Safari 엔진(WebKit)에서도 돌린다. 창을 닫는 움직임과 초점은 브라우저마다 다르게 동작한다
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

for (const name of ["보여 줄 순서", "화면 밝기"]) {
  test(`선택 목록(${name})의 화살표가 글자와 같은 간격으로 안쪽에 있고 긴 답과 겹치지 않는다`, async ({ page }) => {
    await page.goto("/dictionary/select/");
    await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
    const select = page.getByLabel(name);
    // 브라우저 기본 화살표는 위치를 물어볼 수 없어 그려진 픽셀로 잰다
    const gaps = async () => {
      const png = (await select.screenshot({ scale: "css" })).toString("base64");
      return page.evaluate(async (png) => {
        const img = new Image();
        img.src = `data:image/png;base64,${png}`;
        await img.decode();
        const canvas = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const y = Math.round(img.height / 2) - 6;
        const { data, width } = ctx.getImageData(0, y, img.width, 12);
        const base = data[4 * 4]!;
        const inked: number[] = [];
        for (let x = 3; x < width - 3; x++) if ([...Array(12).keys()].some((r) => Math.abs(data[(r * width + x) * 4]! - base) > 60)) inked.push(x);
        const right = inked.at(-1)!;
        let arrow = inked.length - 1;
        while (arrow > 0 && inked[arrow]! - inked[arrow - 1]! === 1) arrow--;
        return { left: inked[0]!, right: width - 1 - right, beforeArrow: inked[arrow]! - inked[arrow - 1]! };
      }, png);
    };
    const { left, right } = await gaps();
    expect(right).toBeGreaterThanOrEqual(10);
    expect(Math.abs(left - right)).toBeLessThanOrEqual(3);
    expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(32);
    await select.evaluate((el: HTMLSelectElement) => {
      el.style.width = "100%";
      el.parentElement!.style.width = "120px";
      el.selectedOptions[0]!.textContent = "아주 길어서 칸에 다 들어가지 않는 답";
    });
    expect((await gaps()).beforeArrow).toBeGreaterThanOrEqual(5);
  });
}

test("선택 목록의 높이가 입력란과 같다", async ({ page }) => {
  await page.goto("/dictionary/text-field/");
  const field = (await page.getByRole("textbox", { name: "이메일" }).boundingBox())!.height;
  await page.goto("/dictionary/select/");
  expect((await page.getByLabel("보여 줄 순서").boundingBox())!.height).toBe(field);
});

test("Pretendard가 설치되지 않아도 내려받아 보여 준다", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].filter((f) => f.family.includes("Pretendard Variable") && f.status === "loaded").length)).toBeGreaterThan(0);
});

test("슬라이더의 막대와 손잡이를 직접 그리고, 키보드로 옮기면 채운 길이가 따라간다", async ({ page }) => {
  await page.goto("/dictionary/slider/");
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  const slider = page.getByRole("slider", { name: "소리 크기" });
  expect(await slider.evaluate((el) => getComputedStyle(el).appearance)).toBe("none");
  const at = () => slider.evaluate((el) => getComputedStyle(el).getPropertyValue("--at").trim());
  expect(await at()).toBe("0.6");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  expect(await at()).toBe("0.61");
  await expect(page.getByText("61", { exact: true })).toBeVisible();
});

test("고른 상태는 어느 요소든 대표색으로 보인다", async ({ page }) => {
  const color = (name: string) => page.evaluate((name) => { const i = document.createElement("i"); i.style.color = `var(${name})`; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; }, name);
  await page.goto("/dictionary/chip/");
  const chip = page.locator('[aria-pressed="true"]').first();
  await expect(chip).toHaveCSS("color", await color("--uno-brand-text"));
  await expect(chip).toHaveCSS("background-color", await color("--uno-selected"));
  await page.goto("/dictionary/segmented-control/");
  await expect(page.locator("label", { has: page.getByRole("radio", { name: "주" }) })).toHaveCSS("color", await color("--uno-brand-text"));
  await page.goto("/dictionary/checkbox/");
  await expect(page.locator("input:checked").first()).toHaveCSS("background-color", await color("--uno-brand"));
});

test("검색창의 지우기 버튼은 글자가 있을 때만 나오고 누르면 비우고 초점을 남긴다", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("searchbox");
  const clear = page.getByRole("button", { name: "검색어 비우기" });
  await expect(clear).toBeHidden();
  await box.fill("버튼");
  await clear.click();
  await expect(box).toHaveValue("");
  await expect(box).toBeFocused();
  await expect(clear).toBeHidden();
});

test("사전 항목 화면에서도 상단에 사전이 현재 위치로 보인다", async ({ page }) => {
  await page.goto("/dictionary/slider/");
  await expect(page.getByRole("navigation").getByRole("link", { name: "사전" })).toHaveAttribute("aria-current", "true");
});

test.describe("추천 입력", () => {
  test.beforeEach(({ page }) => page.goto("/dictionary/suggested-input/"));

  test("같은 칩을 다시 누르면 쓰던 글로 돌아간다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "배달 요청" });
    await field.fill("초인종은 누르지 말고 문자만 주세요");
    await page.getByRole("button", { name: "문 앞" }).click();
    await page.getByRole("button", { name: "경비실" }).click();
    await page.getByRole("button", { name: "경비실" }).click();
    await expect(field).toHaveValue("초인종은 누르지 말고 문자만 주세요");
  });

  test("칩을 눌러도 초점이 있던 자리에 그대로 있다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "배달 요청" });
    await page.getByRole("button", { name: "문 앞" }).click();
    await expect(field).not.toBeFocused();
    await field.focus();
    await page.getByRole("button", { name: "경비실" }).click();
    await expect(field).toBeFocused();
  });

  test("한글을 조합하는 중의 Enter로는 더하지 않는다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "라벨" });
    await field.fill("바다");
    await field.dispatchEvent("keydown", { key: "Enter", isComposing: true });
    await field.dispatchEvent("keydown", { key: "Enter", keyCode: 229 }); // Safari는 조합이 끝난 뒤에 이렇게 알린다
    await expect(field).toHaveValue("바다");
    await field.press("Enter");
    await expect(page.getByRole("button", { name: "바다 지우기" })).toBeVisible();
  });

  test("쓰다 만 글은 칸을 떠날 때 더하고, 초점이 있던 칩을 지우면 칸으로 돌아온다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "라벨" });
    await field.fill("바다");
    await field.blur();
    const added = page.getByRole("button", { name: "바다 지우기" });
    await added.focus();
    await page.keyboard.press("Enter");
    await expect(added).toHaveCount(0);
    await expect(field).toBeFocused();
  });

  test("글자 수를 넘기는 추천은 값을 자르지 않고 이유를 알린다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "배달 요청" });
    await field.fill("벨 금지");
    await page.getByRole("button", { name: "자세히" }).click();
    await expect(field).toHaveValue("벨 금지");
    await expect(field).toHaveAccessibleDescription(/30자/);
  });
});

test.describe("날짜 선택", () => {
  test.beforeEach(({ page }) => page.goto("/dictionary/date-picker/"));
  const day = (page: Page, name: string) => page.getByRole("gridcell", { name });

  test("Home, End, PageUp, PageDown으로 주, 달, 해를 옮긴다", async ({ page }) => {
    await page.getByRole("button", { name: "예약일 달력 열기" }).click();
    for (const [key, name] of [["Home", "2026년 12월 27일"], ["End", "2027년 1월 2일"], ["PageUp", "2026년 12월 2일"], ["Shift+PageDown", "2027년 12월 2일"], ["PageDown", "2028년 1월 2일"]] as const) {
      await page.keyboard.press(key);
      await expect(day(page, name)).toBeFocused();
    }
  });

  test("못 고르는 날은 눌러도 골라지지 않고 범위 밖의 달로 가지 않는다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "방문일" });
    await field.fill("2026-12-28");
    await page.getByRole("button", { name: "방문일 달력 열기" }).click();
    await expect(page.getByRole("button", { name: "이전 달" })).toHaveAttribute("aria-disabled", "true");
    await day(page, "2026년 12월 26일").click({ force: true });
    await expect(page.getByRole("grid")).toBeVisible();
    await expect(field).toHaveValue("2026-12-28");
  });

  test("달을 넘겨도 달력의 높이가 그대로다", async ({ page }) => {
    await page.getByRole("button", { name: "예약일 달력 열기" }).click();
    const height = () => page.getByRole("grid").evaluate((el) => (el as HTMLElement).offsetHeight); // 열리며 커지는 중에도 다 커진 크기를 잰다
    const before = await height();
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: "다음 달" }).click();
      expect(await height()).toBe(before);
    }
  });

  test("바깥을 누르거나 아이콘을 다시 누르면 닫힌다", async ({ page }) => {
    const open = page.getByRole("button", { name: "예약일 달력 열기" });
    await open.click();
    await expect(page.getByRole("grid")).toBeVisible();
    await open.click();
    await expect(page.getByRole("grid")).toHaveCount(0);
    await open.click();
    await page.getByRole("heading", { level: 1 }).click();
    await expect(page.getByRole("grid")).toHaveCount(0);
  });

  test("비우면 오류 없이 빈 값이 된다", async ({ page }) => {
    const field = page.getByRole("textbox", { name: "예약일" });
    await field.fill("");
    await field.blur();
    await expect(field).toHaveValue("");
    await expect(field).not.toHaveAttribute("aria-invalid", "true");
  });

  test.describe("좁은 화면의 창 안", () => {
    test.use({ viewport: { width: 360, height: 700 } });
    test("창을 겹치지 않고 칸 아래에 펼치며 Esc로 달력만 닫힌다", async ({ page }) => {
      await page.getByRole("button", { name: "창에서 고르기" }).click();
      const modal = page.getByRole("dialog", { name: "마감일 정하기" });
      const open = modal.getByRole("button", { name: "마감일 달력 열기" });
      await open.click();
      await expect(modal.getByRole("grid")).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("grid")).toHaveCount(0);
      await expect(modal).toBeVisible();
      await expect(open).toBeFocused();
    });
  });
});

test.describe("기간 선택", () => {
  test.beforeEach(({ page }) => page.goto("/dictionary/date-range-picker/"));
  const day = (page: Page, name: string) => page.getByRole("gridcell", { name });
  const box = (page: Page, i: number) => page.getByRole("textbox").nth(i);

  test("거꾸로 골라도 앞선 날이 시작이 되고 사이가 이어진다", async ({ page }) => {
    const open = page.getByRole("button", { name: "시작일 달력 열기" }).first();
    await open.click();
    await expect(page.getByRole("grid")).toHaveCount(2);
    await day(page, "2027년 1월 3일").click();
    await day(page, "2026년 12월 30일").click();
    await expect(box(page, 0)).toHaveValue("2026-12-30");
    await expect(box(page, 1)).toHaveValue("2027-01-03");
    await expect(open).toBeFocused();
    await open.click();
    await expect(page.locator("[role=gridcell][aria-selected=true]")).toHaveCount(5);
  });

  test("같은 날을 두 번 누르면 하루짜리 기간이 된다", async ({ page }) => {
    await page.getByRole("button", { name: "시작일 달력 열기" }).first().click();
    await day(page, "2026년 12월 10일").click();
    await day(page, "2026년 12월 10일").click();
    await expect(page.getByText("2026-12-10 ~ 2026-12-10, 1일")).toBeVisible();
  });

  test("한도를 넘는 칩은 기간을 바꾸지 않고 이유를 알린다", async ({ page }) => {
    await page.getByRole("button", { name: "올해" }).click();
    await expect(page.getByText(/올해: 31일까지/)).toBeVisible();
    await expect(box(page, 0)).toHaveValue("2026-12-01");
  });

  test("달력이 열린 채 다른 칸의 아이콘을 누르면 그 칸의 달력으로 바뀐다", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 }); // 낮으면 달력이 다른 칸을 덮는다
    await page.getByRole("button", { name: "시작일 달력 열기" }).first().click();
    await page.getByRole("button", { name: "종료일 달력 열기" }).first().click();
    await expect(page.getByRole("status").filter({ hasText: "종료일을 고르세요" })).toBeVisible();
    await page.waitForTimeout(300); // 앞의 달력이 닫혔다는 소식이 늦게 와도 남아 있어야 한다
    await expect(page.getByRole("grid").first()).toBeVisible();
  });
});
