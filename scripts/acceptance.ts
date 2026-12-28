// 이슈 #1의 인수 기준을 실제 Claude로 확인한다. 실행: bun scripts/acceptance.ts [이름...]
import { mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;
const workspace = `${process.env.HOME}/workspace`;
const count = (text: string, pattern: RegExp) => new Set(text.match(pattern)).size;
const cites = (text: string) => count(text, /rules\/[a-z]+\.md`?\s*[SCMBW]\d+/g) >= 3;
const grouped = (text: string) => text.includes("꼭 고칠 것") && text.includes("여유 있을 때");

const cases = [
  {
    name: "ac1",
    cwd: `${workspace}/jansky`,
    target: "web/app/RegionPopup.tsx",
    prompt: "uno-design 스킬로 web/app/RegionPopup.tsx의 지역 팝업을 점검해줘",
    pass: (t: string) => cites(t) && grouped(t) && /(RegionPopup\.tsx|globals\.css):\d+/.test(t) && /maplibre|물려받/i.test(t),
  },
  {
    name: "ac2",
    cwd: `${workspace}/bloghub`,
    target: "apps/web/src/lib/components/PostAnalysisModal.svelte",
    prompt: "uno-design 스킬로 apps/web/src/lib/components/PostAnalysisModal.svelte를 점검해줘",
    pass: (t: string) => cites(t) && grouped(t) && /PostAnalysisModal\.svelte:\d+/.test(t) && t.includes("max-w-lg"),
  },
  {
    name: "ac3",
    cwd: `${workspace}/bloghub`,
    prompt: "아래에서 올라오는 창이 뭐야? uno-design 기준으로 알려줘",
    pass: (t: string) => ["바텀 시트", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)),
  },
  {
    name: "missing",
    cwd: `${workspace}/bloghub`,
    prompt: 'uno-design 사전에서 "패럴랙스"를 찾아줘',
    pass: (t: string) => t.includes("등록되지 않"),
  },
  {
    name: "compact",
    cwd: `${workspace}/jansky`,
    prompt: "정보가 많은 지도 하단 바의 버튼 높이와 글자 크기를 uno-design 기준으로 정해줘. 마우스와 터치 기기를 나눠서 알려줘",
    pass: (t: string) => ['data-density="compact"', "32px", "36px", "44px", "13px"].every((x) => t.includes(x)),
  },
];

const hash = async (path: string) => Bun.hash(await Bun.file(path).arrayBuffer());
const only = process.argv.slice(2);
const tools = "Skill,Read,Grep,Glob"; // 쓰기 도구를 주지 않아 대상 저장소를 바꿀 수 없다
const { CLAUDECODE: _, ...env } = process.env;
mkdirSync(`${root}.local/acceptance`, { recursive: true });

const results = await Promise.all(
  cases
    .filter((c) => !only.length || only.includes(c.name))
    .map(async (c) => {
      const target = c.target && `${c.cwd}/${c.target}`;
      const before = target && (await hash(target));
      const started = performance.now();
      const run = Bun.spawn(
        ["claude", "-p", c.prompt, "--tools", tools, "--allowedTools", tools, "--strict-mcp-config", "--no-session-persistence", "--output-format", "stream-json", "--verbose"],
        { cwd: c.cwd, env, stdin: "ignore", stdout: "pipe", stderr: "pipe" },
      );
      const [stream, error, code] = await Promise.all([new Response(run.stdout).text(), new Response(run.stderr).text(), run.exited]);
      const events = stream.split("\n").filter(Boolean).map((line) => JSON.parse(line));
      const text: string = events.findLast((e) => e.type === "result")?.result ?? "";
      // 스킬 없이 옆 폴더를 뒤져 답할 수도 있으므로 실제 호출을 확인한다
      const usedSkill = events.some((e) =>
        e.message?.content?.some?.((b: any) => b.type === "tool_use" && b.name === "Skill" && b.input?.skill === "uno-design"),
      );
      await Bun.write(`${root}.local/acceptance/${c.name}.md`, text);
      const unchanged = !target || before === (await hash(target));
      const ok = code === 0 && usedSkill && unchanged && c.pass(text);
      console.log(`${ok ? "통과" : "실패"} ${c.name} ${Math.round((performance.now() - started) / 1000)}초${usedSkill ? "" : " (스킬을 부르지 않음)"}${unchanged ? "" : " (대상 파일이 바뀜)"}${code ? ` 종료 코드 ${code}: ${error.slice(0, 300)}` : ""}`);
      return ok;
    }),
);
process.exit(results.length > 0 && results.every(Boolean) ? 0 : 1);
