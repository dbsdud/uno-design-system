import { expect, test, type Page } from "@playwright/test";

const open = async (page: Page, id: string, button: string) => {
  await page.goto(`/dictionary/${id}/`);
  await page.getByRole("button", { name: button, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)));
  return dialog;
};

for (const [id, button] of [["modal", "모달 열기"], ["bottom-sheet", "바텀 시트 열기"]] as const) {
  test.describe(id, () => {
    test("열면 초점이 들어가고, 어떻게 닫아도 연 버튼으로 돌아온다", async ({ page }) => {
      const dialog = await open(page, id, button);
      const opener = page.getByRole("button", { name: button, exact: true });
      const ways = [() => page.keyboard.press("Escape"), () => page.getByRole("button", { name: "닫기", exact: true }).click(), () => page.mouse.click(5, 5)];
      for (const [i, close] of ways.entries()) {
        if (i) await opener.click();
        expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
        await close();
        await expect(dialog).toBeHidden();
        await expect(opener).toBeFocused();
      }
    });

    test("열리는 도중에 닫으면 그 자리에서 되돌아간다", async ({ page }) => {
      await page.goto(`/dictionary/${id}/`);
      const ys = await page.getByRole("button", { name: button, exact: true }).evaluate(async (el) => {
        const frame = () => new Promise(requestAnimationFrame);
        const dialog = document.querySelector("dialog")!;
        const y = () => dialog.getBoundingClientRect().y;
        (el as HTMLElement).click();
        const seen: number[] = [];
        for (let i = 0; i < 5; i++) { await frame(); seen.push(y()); }
        dialog.querySelector<HTMLElement>('[aria-label="닫기"]')!.click();
        for (let i = 0; dialog.open && !("closing" in dialog.dataset) && i < 1000; i++) await Promise.resolve(); // React가 닫을 때까지. 화면은 아직 그려지지 않는다
        // 같은 프레임 안에서 견주므로 컴퓨터가 느려도 결과가 같다
        return { before: seen.at(-1)!, after: y(), closing: "closing" in dialog.dataset, start: seen[0]! };
      });
      expect(ys.closing).toBe(true);
      expect(Math.abs(ys.start - ys.before)).toBeGreaterThan(1);
      expect(ys.after).toBeCloseTo(ys.before, 0);
    });
  });
}

test("모달은 360px에서 양옆 16px 이상을 남기고 긴 내용은 본문만 스크롤된다", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 600 });
  const dialog = await open(page, "modal", "긴 내용 열기");
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(16);
  expect(360 - box.x - box.width).toBeGreaterThanOrEqual(16);
  await dialog.getByText("마지막 줄이에요").scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "닫기", exact: true })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("안에서 누르고 밖에서 놓으면 닫히지 않는다", async ({ page }) => {
  const dialog = await open(page, "modal", "모달 열기");
  const box = (await dialog.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height - 10);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expect(dialog).toBeVisible();
});

test.describe("바텀 시트 끌기", () => {
  const grab = async (page: Page) => {
    const dialog = await open(page, "bottom-sheet", "바텀 시트 열기");
    const box = (await dialog.boundingBox())!;
    await page.mouse.move(box.x + 60, box.y + 30);
    await page.mouse.down();
    const y = async () => (await dialog.boundingBox())!.y - box.y;
    const drag = async (dy: number, steps = 10, pause = 16) => {
      for (let i = 1; i <= steps; i++) { await page.mouse.move(box.x + 60, box.y + 30 + (dy * i) / steps); await page.waitForTimeout(pause); }
    };
    return { dialog, height: box.height, drag, y };
  };

  test("손을 그대로 따라오고, 조금 끌었다 놓으면 돌아온다", async ({ page }) => {
    const { dialog, drag, y } = await grab(page);
    await drag(50);
    expect(await y()).toBeCloseTo(50, 0);
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect.poll(y).toBeCloseTo(0, 0);
    await expect(dialog).toBeVisible();
  });

  test("절반 넘게 끌면 닫힌다", async ({ page }) => {
    const { dialog, drag, height } = await grab(page);
    await drag(height * 0.7);
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "바텀 시트 열기" })).toBeFocused();
  });

  test("짧게 던져도 닫히고, 다시 열면 제자리에서 열린다", async ({ page }) => {
    const { dialog, drag, y } = await grab(page);
    await drag(70, 4, 8);
    await page.mouse.up();
    await expect(dialog).toBeHidden();
    await page.getByRole("button", { name: "바텀 시트 열기" }).click();
    await expect.poll(y).toBeCloseTo(0, 0);
  });

  test("위로 당기면 뻑뻑해진다", async ({ page }) => {
    const { drag, y } = await grab(page);
    await drag(-100);
    expect(await y()).toBeLessThan(-10);
    expect(await y()).toBeGreaterThan(-60);
  });

  test("위로 당겼다 놓고 돌아오는 중에 다시 잡아도 튀지 않는다", async ({ page }) => {
    const { dialog, drag, y } = await grab(page);
    await drag(-150);
    const header = (await dialog.boundingBox())!;
    await page.mouse.up();
    await page.mouse.move(header.x + 60, header.y + 40); // 돌아오는 중인 제목 줄
    await page.mouse.down();
    const at = await y();
    expect(at).toBeLessThan(-1);
    await page.mouse.move(header.x + 60, header.y + 41);
    expect(Math.abs((await y()) - at)).toBeLessThan(3);
  });

  test("끌기가 취소되면 돌아온다", async ({ page }) => {
    const { dialog, drag, y, height } = await grab(page);
    await drag(height * 0.7);
    await dialog.locator("header").dispatchEvent("pointercancel", { pointerId: 1, bubbles: true });
    await expect.poll(y).toBeCloseTo(0, 0);
    await expect(dialog).toBeVisible();
  });
});

test.describe("터치", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 640 } });

  test("시트 안의 목록을 내려도 시트는 움직이지 않는다", async ({ page }) => {
    const dialog = await open(page, "bottom-sheet", "바텀 시트 열기");
    const box = (await dialog.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", { x: 180, y: Math.round(box.y + box.height - 60), yDistance: -150, speed: 1500 });
    expect((await dialog.boundingBox())!.y).toBeCloseTo(box.y, 0);
    expect(await dialog.evaluate((d) => Math.max(...[...d.querySelectorAll("*")].map((e) => e.scrollTop)))).toBeGreaterThan(50);
  });

  test("compact 버튼은 36px로 보이고 44px까지 눌린다", async ({ page }) => {
    await page.goto("/dictionary/button/");
    const button = page.locator('[data-density="compact"]').getByRole("button").first();
    const result = await button.evaluate((el) => {
      el.scrollIntoView({ block: "center" });
      const r = el.getBoundingClientRect();
      let hit = 0;
      for (let y = r.top - 20; y < r.bottom + 20; y++) if (el.contains(document.elementFromPoint(r.x + r.width / 2, y))) hit++;
      return { height: r.height, hit };
    });
    expect(result.height).toBe(36);
    expect(result.hit).toBeGreaterThanOrEqual(44);
  });
});

test("처리 중인 버튼은 크기가 그대로이고 다시 눌러도 한 번만 처리한다", async ({ page }) => {
  await page.goto("/dictionary/button-loading/");
  const button = page.getByRole("region", { name: "시연" }).getByRole("button").first();
  const width = (await button.boundingBox())!.width;
  await button.click();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  expect((await button.boundingBox())!.width).toBe(width);
  await button.click({ force: true }); // 기본 클릭은 aria-disabled가 풀릴 때까지 기다린다
  await page.waitForTimeout(300);
  await expect(page.getByText("저장한 횟수: 1")).toBeVisible();
});

test("막힌 버튼은 흐려지고 마우스에 반응하지 않으며 초점을 지킨다", async ({ page }) => {
  await page.goto("/dictionary/snackbar/");
  const button = page.getByRole("button", { name: "글 지우기" });
  await expect(button).toHaveCSS("opacity", "1");
  await button.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await expect(button).toHaveCSS("opacity", "0.5");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  // 흐려진 뒤에도 초점 테두리가 바탕과 3:1 이상 구분된다
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const ratio = await button.evaluate((el) => {
      const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
      const rgb = () => [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
      const light = (c: number[]) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
      let base: Element | null = el.parentElement;
      while (base && getComputedStyle(base).backgroundColor === "rgba(0, 0, 0, 0)") base = base.parentElement;
      ctx.fillStyle = getComputedStyle(base!).backgroundColor; ctx.fillRect(0, 0, 1, 1);
      const under = light(rgb());
      ctx.globalAlpha = 0.5; ctx.fillStyle = getComputedStyle(el).outlineColor; ctx.fillRect(0, 0, 1, 1);
      const over = light(rgb());
      return (Math.max(under, over) + 0.05) / (Math.min(under, over) + 0.05);
    });
    expect(ratio, colorScheme).toBeGreaterThanOrEqual(3);
  }
  await page.emulateMedia({ colorScheme: "light" });
  const background = () => button.evaluate(async (el) => { await Promise.all(el.getAnimations().map((a) => a.finished)); return getComputedStyle(el).backgroundColor; });
  const before = await background();
  await button.hover({ force: true });
  expect(await background()).toBe(before);
});

test("처리 중인 버튼은 흐려지지 않는다", async ({ page }) => {
  await page.goto("/dictionary/social-login/");
  const [first, second] = [0, 1].map((i) => page.getByRole("region", { name: "시연" }).getByRole("button").nth(i));
  await first!.click();
  await expect(second!).toHaveCSS("opacity", "0.5"); // 함께 막힌 나머지 버튼
  await expect(first!).toHaveAttribute("aria-disabled", "true");
  await expect(first!).toHaveCSS("opacity", "1");
});

test("입력란의 오류가 칸과 연결된다", async ({ page }) => {
  await page.goto("/dictionary/text-field/");
  const field = page.getByRole("textbox", { name: "이메일" });
  await field.fill("uno");
  await field.blur();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription(/@/);
});

test("부품 페이지의 코드 목록에 필요한 파일이 모두 있다", async ({ request }) => {
  const pages = ["button", "button-loading", "text-field", "select", "slider", "chip", "suggested-input", "date-picker", "date-range-picker", "modal", "bottom-sheet", "dropdown-menu", "tabs", "toast", "snackbar", "skeleton", "empty-state", "card"];
  for (const id of pages) {
    const html = await (await request.get(`/dictionary/${id}/`)).text();
    const files = [...html.matchAll(/<summary[^>]*>([^<]+)<\/summary>/g)].map((m) => m[1]!.replace(/\.tsx?$/, ""));
    const needs = [...html.matchAll(/from (?:"|&quot;|&#34;)\.\/([\w.-]+)/g)].map((m) => m[1]!);
    expect(files.length, id).toBeGreaterThan(1);
    expect(files, id).toEqual(expect.arrayContaining(needs));
  }
});

test("사전 글 속 링크는 예시 페이지의 항목으로 이동한다", async ({ page }) => {
  await page.goto("/dictionary/bottom-sheet/");
  expect(await page.locator('a[href*=".md"]').count()).toBe(0);
  await page.getByRole("article").getByRole("link", { name: "팝오버" }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("팝오버");
});

test("사이트 상단 막대는 초점이 있으면 숨지 않고, 움직임 줄이기에서 바로 숨고, 초점이 옮겨 간 자리를 가리지 않는다", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const bar = page.getByRole("banner");
  const bottom = () => bar.evaluate((el) => el.getBoundingClientRect().bottom);
  const scroll = (top: number) => page.evaluate((y) => new Promise((done) => { scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(done)); }), top);
  await scroll(600);
  expect(await bottom()).toBe(0); // 미끄러지는 중이면 0보다 크다
  await bar.getByRole("link", { name: "기초" }).focus();
  await scroll(900);
  expect(await bottom()).toBeGreaterThan(40);
  const links = page.locator("main li a");
  await links.nth(40).focus();
  await links.nth(4).focus(); // 위로 돌아가면 막대가 나타난다
  await expect.poll(bottom).toBeGreaterThan(40);
  expect(await links.nth(4).evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(await bottom());
});

test("360px에서 상단 메뉴와 화면 밝기 선택이 한 줄에 들어간다", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  await page.goto("/");
  expect((await page.locator(".top").boundingBox())!.height).toBeLessThan(70);
  await expect(page.getByLabel("화면 밝기")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test("검색 결과가 없으면 이유와 다음 행동을 보여 준다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("없는요소");
  await expect(page.getByRole("status")).toContainText("찾지 못했어요");
  await page.getByRole("button", { name: "검색어 지우기" }).click();
  await expect(page.getByRole("link", { name: /바텀 시트/ })).toBeVisible();
});

test("별점은 별 전용 색으로 채우고 진한 테두리로 바탕과 구분한다", async ({ page }) => {
  await page.goto("/dictionary/rating/");
  const color = (name: string) => page.evaluate((name) => { const i = document.createElement("i"); i.style.color = `var(${name})`; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; }, name);
  const star = page.locator("label[data-on] svg").first();
  await expect(star).toHaveCSS("fill", await color("--uno-star"));
  await expect(star).toHaveCSS("stroke", await color("--uno-warning"));
  await expect(page.locator("label:not([data-on]) svg").first()).toHaveCSS("fill", "none");
});

test("상단과 브라우저 탭에 로고가 있고 청록 계열이 색상표에 쓰임과 함께 있다", async ({ page, request }) => {
  await page.goto("/colors/");
  await expect(page.locator(".home svg")).toBeVisible();
  for (const rel of ["icon", "apple-touch-icon"]) {
    const href = (await page.locator(`link[rel="${rel}"]`).getAttribute("href"))!;
    expect((await request.get(href)).status(), rel).toBe(200);
  }
  for (const name of ["--uno-accent", "--uno-accent-text", "--uno-star"]) await expect(page.getByText(name, { exact: true })).toBeVisible();
});

test("진행 중을 알리는 점은 5초가 지나도 계속 움직인다", async ({ page }) => {
  for (const id of ["live-badge", "pulse"]) {
    await page.goto(`/dictionary/${id}/`);
    const left = await page.getByRole("region", { name: "시연" }).evaluate((el) => el.getAnimations({ subtree: true }).map((a) => a.effect!.getComputedTiming().endTime));
    expect(left, id).toContain(Infinity);
  }
});
