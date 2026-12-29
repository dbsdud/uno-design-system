import { defineConfig } from "@playwright/test";

export const SITE = "http://localhost:4401";
export const COPY = "http://localhost:4402"; // 부품을 복사해 넣은 빈 Next.js 프로젝트

export default defineConfig({
  testDir: "tests",
  testMatch: "*.e2e.ts", // bun test가 *.spec.ts와 *.test.ts를 함께 실행하므로 이름을 나눈다
  fullyParallel: true,
  workers: 4, // 움직임을 재는 테스트가 있어 컴퓨터가 버거우면 결과를 믿을 수 없다
  forbidOnly: true,
  timeout: 15_000,
  reporter: "list",
  use: { baseURL: SITE },
  projects: [
    { name: "chrome", use: { channel: "chrome" } },
    ...(process.env.SAFARI ? [{ name: "safari", use: { browserName: "webkit" as const }, testMatch: "safari.e2e.ts" }] : []), // 당분간 확인에서 뺐다. 돌리려면 SAFARI=1
  ],
  webServer: [
    { command: "bun tests/serve-site.ts", url: SITE, timeout: 90_000 },
    { command: "bun tests/next-fixture/serve.ts", url: COPY, timeout: 120_000 },
  ],
});
