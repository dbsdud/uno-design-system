// 예시 페이지를 빌드해 띄운다. astro preview는 백그라운드로 분리되어 테스트가 끝나도 남을 수 있어 쓰지 않는다
import { $ } from "bun";

const root = new URL("../", import.meta.url).pathname;
await $`bun run build`.cwd(root).quiet();
Bun.serve({
  port: Number(process.env.PORT ?? 4401),
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const file = Bun.file(`${root}site/dist${pathname}${pathname.endsWith("/") ? "index.html" : ""}`);
    return (await file.exists()) ? new Response(file) : new Response(Bun.file(`${root}site/dist/404.html`), { status: 404 }); // Cloudflare Pages와 같게;
  },
});
