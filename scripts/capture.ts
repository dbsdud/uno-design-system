// 테스트로 잡히지 않는 모양과 균형을 눈으로 비교하도록, 화면마다 세 장(SAFARI=1이면 여섯 장)을 한 그림에 붙인다
// 사용법: bun run build && bun scripts/capture.ts [사전 항목 또는 /주소/ ...]   (없으면 첫 화면)
import { chromium, webkit } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url).pathname;
const out = `${root}.local/captures`;
await mkdir(out, { recursive: true });
const fullPage = process.argv.includes("--full"); // 화면 아래까지 모두 찍는다
const names = process.argv.slice(2).filter((a) => a !== "--full");
const paths = (names.length ? names : ["/"]).map((p) => (p.startsWith("/") ? p : `/dictionary/${p}/`));
const server = Bun.serve({
  port: 0,
  fetch: (r) => { const { pathname } = new URL(r.url); return new Response(Bun.file(`${root}site/dist${pathname}${pathname.endsWith("/") ? "index.html" : ""}`)); },
});
const views = [
  { name: "밝은 화면", width: 1100, height: 760, colorScheme: "light" },
  { name: "어두운 화면", width: 1100, height: 760, colorScheme: "dark" },
  { name: "휴대폰", width: 360, height: 760, colorScheme: "light", hasTouch: true },
] as const;
const engines = await Promise.all([chromium.launch({ channel: "chrome" }), ...(process.env.SAFARI ? [webkit.launch()] : [])]);
for (const path of paths) {
  const shots = await Promise.all(
    engines.flatMap((browser, i) =>
      views.map(async ({ name, width, height, ...rest }) => {
        const context = await browser.newContext({ viewport: { width, height }, ...rest });
        const page = await context.newPage();
        const response = await page.goto(new URL(path, server.url).href);
        if (!response?.ok()) throw new Error(`${path}: ${response?.status()}`);
        await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
        await page.evaluate(() => document.fonts.ready);
        const image = (await page.screenshot({ fullPage })).toString("base64");
        await context.close();
        return `<figure><figcaption>${["Chrome", "Safari 엔진"][i]} · ${name}</figcaption><img width="${width * 0.6}" src="data:image/png;base64,${image}"></figure>`;
      }),
    ),
  );
  const sheet = await engines[0]!.newPage({ viewport: { width: 1640, height: 1000 } });
  await sheet.setContent(`<style>body{display:grid;grid-template-columns:repeat(3,max-content);gap:16px;margin:16px;background:gray;font:14px sans-serif}figure{margin:0}</style>${shots.join("")}`);
  const file = `${out}/${path.replaceAll("/", " ").trim().replaceAll(" ", "-") || "home"}.png`;
  await sheet.screenshot({ path: file, fullPage: true });
  await sheet.close();
  console.log(file);
}
await Promise.all(engines.map((b) => b.close()));
await server.stop(true);
