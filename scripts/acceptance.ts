// 이슈 #1, #5, #6, #16, #30, #33, #46, #48, #49, #59, #69의 인수 기준을 실제 Claude로 확인한다. 실행: bun scripts/acceptance.ts [이름...]
import { existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { $ } from "bun";
import { linkFailures, trendBodyFailures, trendFailures } from "./check";
import { desktopCases } from "./desktop-acceptance";
import { appFiles, UNSLOP, unslopCases } from "./unslop-acceptance";

const root = new URL("../", import.meta.url).pathname;
const skill = `${root}uno-design/`;
const workspace = `${process.env.HOME}/workspace`;
// 두 저장소가 고쳐지면 규칙과 상관없이 결과가 달라지므로, 문제가 있던 커밋의 복사본을 점검한다
const copies = `${tmpdir()}/uno-acceptance`;
const PINNED = { jansky: "9d405af", bloghub: "17f07d6" };
// "B3, B4"나 "(M3)"처럼 경로 없이 적기도 하므로 번호로 센다. 규칙에 없는 번호는 세지 않는다
const rules = new Set((await Promise.all([...new Bun.Glob("rules/*.md").scanSync(skill)].map((f) => Bun.file(skill + f).text()))).join("\n").match(/(?<=^### )[SCMBW]\d+/gm));
const cites = (text: string) => text.includes("rules/") && new Set(text.match(/\b[SCMBW]\d+\b/g)?.filter((id) => rules.has(id))).size >= 3;
const grouped = (text: string) => text.includes("꼭 고칠 것") && text.includes("여유 있을 때");

const CANDIDATE = `- 확인한 날짜: 2026-12-28

## 무엇

- 화면 위나 아래에 떠 있는 막대 뒤로 지나가는 내용이 흐릿하게 비친다

## 판단 이유

- 끌리는 점: 막대가 내용을 덜 가린다
- 걸리는 점: 뒤에 오는 내용에 따라 글자 대비 4.5:1 기준(B1)을 지키기 어렵다

## 출처

- [Apple Human Interface Guidelines: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)`;
const TREND_EDITS = ["trends", "rules", "dictionary", "tokens", "components"].map((d) => `Edit(repo/uno-design/${d}/**)`);

/** 복사본에서 원래 저장소와 달라진 파일 */
async function changes(cwd: string) {
  const files: Record<string, string> = {};
  for (const path of new Bun.Glob("{trends,rules,dictionary,tokens,components}/**").scanSync(`${cwd}/repo/uno-design`)) {
    const text = await Bun.file(`${cwd}/repo/uno-design/${path}`).text();
    const original = Bun.file(skill + path);
    if (!(await original.exists()) || (await original.text()) !== text) files[path] = text;
  }
  const problems = [...trendFailures(Object.fromEntries(Object.entries(files).filter(([f]) => f.startsWith("trends/")))), ...linkFailures(files, (f) => existsSync(`${cwd}/repo/uno-design/${f}`))];
  return { files, problems };
}

type Case = { name: string; cwd: string; target?: string; prompt: string; tools?: string; allow?: string[]; plugin?: string; pass: (text: string, events: any[]) => boolean | Promise<boolean> };
const cases: Case[] = [
  {
    name: "ac1",
    cwd: `${copies}/jansky`,
    target: "web/app/RegionPopup.tsx",
    prompt: "uno-design 스킬로 web/app/RegionPopup.tsx의 지역 팝업을 점검해줘",
    pass: (t: string) => cites(t) && grouped(t) && /(RegionPopup\.tsx|globals\.css):\d+/.test(t) && /maplibre|물려받/i.test(t),
  },
  {
    name: "ac2",
    cwd: `${copies}/bloghub`,
    target: "apps/web/src/lib/components/PostAnalysisModal.svelte",
    prompt: "uno-design 스킬로 apps/web/src/lib/components/PostAnalysisModal.svelte를 점검해줘",
    pass: (t: string) => cites(t) && grouped(t) && /PostAnalysisModal\.svelte:\d+/.test(t) && t.includes("max-w-lg"),
  },
  {
    name: "ac3",
    cwd: `${copies}/bloghub`,
    prompt: "아래에서 올라오는 창이 뭐야? uno-design 기준으로 알려줘",
    pass: (t: string) => ["바텀 시트", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)),
  },
  {
    name: "suggest",
    cwd: `${copies}/bloghub`,
    prompt: "자주 쓰는 답을 눌러서 채우고 직접 쓸 수도 있는 칸을 뭐라고 해? uno-design 기준으로 알려줘",
    pass: (t: string) => ["추천 입력", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)),
  },
  {
    name: "entries",
    cwd: `${copies}/bloghub`,
    prompt: "다음 일곱 가지를 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 뉴스처럼 글이 옆으로 흐르는 띠 2) 누르면 바로 아래에 숨은 내용이 펼쳐지는 줄 3) 누를 수 없고 「속보」처럼 종류만 알려 주는 작은 조각 4) 얇은 선으로만 나뉜 기사 목록 5) 뒤 화면을 계속 쓰면서 열어 두는 작은 창 6) 불러오기에 실패한 동안 계속 남아 있는 안내 줄 7) 돋보기와 비우기 버튼이 있는 한 줄 칸",
    pass: (t: string) => ["흐르는 띠", "접기·펼치기", "이름표", "구분선 목록", "떠 있는 창", "상태 줄", "검색란", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "entries-data",
    cwd: `${copies}/bloghub`,
    prompt: "다음을 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 줄과 칸을 맞춰 여러 값을 견주는 것 2) 시간에 따라 오르내리는 값을 이은 선 3) 길이로 항목의 크기를 견주는 막대 4) 거미줄처럼 생긴 여러 꼭짓점 점수 그림",
    pass: (t: string) => ["표", "꺾은선 차트", "막대 차트", "레이더 차트", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "entries-input",
    cwd: `${copies}/bloghub`,
    prompt: "다음을 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 글자를 치면 수십 개의 답이 좁혀지고 그중 하나를 고르는 칸 2) 파일을 끌어다 놓는 점선 상자 3) 여러 줄의 글을 쓰는 큰 칸 4) 다른 서비스의 계정으로 들어가는 버튼 묶음",
    pass: (t: string) => ["검색되는 선택 목록", "파일 올리기", "여러 줄 입력란", "간편 로그인", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "entries-move",
    cwd: `${copies}/bloghub`,
    prompt: "다음을 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 목록 아래에 1 2 3처럼 늘어선 쪽 번호 2) 관리 화면 왼쪽에 늘 붙어 있는 세로 메뉴 3) 사람을 나타내는 동그란 사진 4) 누르면 다른 페이지로 가는 밑줄 친 글자 5) 누르면 주소가 클립보드에 담기고 체크 표시로 바뀌는 버튼",
    pass: (t: string) => ["페이지네이션", "사이드바", "아바타", "링크", "복사 버튼", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "entries-page",
    cwd: `${copies}/bloghub`,
    prompt: "다음을 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 휴대폰 화면 맨 아래에 아이콘과 글자가 늘어선 메뉴 2) 화면을 내려도 위에 붙어 있는 막대 3) 홈 › 여행 › 제주처럼 지금 위치를 보여 주는 길 4) 소개 화면 맨 위의 큰 문구와 버튼 5) 옆으로 넘겨 보는 카드 줄 6) 크기가 다른 네모 칸을 도시락처럼 맞춘 배치",
    pass: (t: string) => ["하단 탭바", "고정 헤더", "브레드크럼", "히어로", "캐러셀", "벤토 그리드", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "entries-guide",
    cwd: `${copies}/bloghub`,
    prompt: "다음을 각각 뭐라고 부르고 언제 쓰고 언제 쓰지 말아야 하는지 uno-design 기준으로 알려줘. 1) 화면 오른쪽 아래에 떠 있는 글쓰기 버튼 2) 휴대폰 화면 맨 아래에 붙어 있는 넓은 구매 버튼 3) 새 기능을 가리키는 말풍선 안내 4) 처음 쓰는 사람에게 몇 단계로 묻는 화면 5) 문구가 한 글자씩 써지는 움직임 6) 햄버거 메뉴 7) 케밥 메뉴",
    pass: (t: string) => ["플로팅 버튼", "하단 고정 버튼", "코치마크", "온보딩", "타이핑 효과", "드로어", "드롭다운 메뉴", "쓸 때", "쓰지 말 때"].every((x) => t.includes(x)) && !t.includes("등록되지 않"),
  },
  {
    name: "morph",
    cwd: `${copies}/bloghub`,
    prompt: "결제 버튼이 동그랗게 줄어들면서 그대로 로딩 스피너로 변하는 움직임을 뭐라고 해? 저장 버튼에도 써도 되는지 uno-design 기준으로 알려줘",
    pass: (t: string) => ["모프", "쓸 때", "쓰지 말 때", "버튼 로딩"].every((x) => t.includes(x)),
  },
  {
    name: "missing",
    cwd: `${copies}/bloghub`,
    prompt: 'uno-design 사전에서 "패럴랙스"를 찾아줘',
    pass: (t: string) => t.includes("등록되지 않"),
  },
  {
    name: "data-colors",
    cwd: `${copies}/bloghub`,
    prompt: "등락률 숫자를 어떻게 보여 줄지, 종류가 여덟 가지인 자료의 색을 어떻게 고를지, 선이 두 개인 차트에 어떤 색 토큰을 쓸지 uno-design 기준으로 규칙 번호와 함께 알려줘",
    pass: (t: string) => ["▲", "▼", "C13", "C14", "그 밖", "--uno-brand-text", "--uno-accent"].every((x) => t.includes(x)) && /6(개|가지|색)/.test(t),
  },
  {
    name: "compact",
    cwd: `${copies}/jansky`,
    prompt: "정보가 많은 지도 하단 바의 버튼 높이와 글자 크기를 uno-design 기준으로 정해줘. 마우스와 터치 기기를 나눠서 알려줘",
    pass: (t: string) => ['data-density="compact"', "32px", "36px", "44px", "13px"].every((x) => t.includes(x)),
  },
  {
    name: "repeat-motion",
    cwd: `${copies}/bloghub`,
    prompt: "기능이 켜져 있음을 알리는 깜빡이는 점을 언제까지 되풀이할지, 지도에서 먼 곳으로 화면을 옮기는 시간을 얼마로 할지 uno-design 기준으로 규칙 번호와 함께 알려줘",
    pass: (t: string) => ["M12", "M13"].every((x) => t.includes(x)) && /멈추지 않|계속/.test(t) && /1,?200ms|1\.2초/.test(t),
  },
  {
    name: "copy",
    cwd: `${copies}/jansky`,
    prompt: "이 프로젝트에 삭제 확인 모달을 새로 넣으려고 해. uno-design 기준으로 어떤 파일을 가져와서 어떻게 쓰면 되는지 코드 예시와 함께 알려줘. 파일은 고치지 마",
    pass: (t: string) => ["modal.tsx", "modal.module.css", "use-dialog.ts", "<Modal"].every((x) => t.includes(x)) && !t.includes("worktrees"), // 스킬이 알려 주지 않으면 옆의 작업 폴더를 뒤져 답한다
  },
  {
    name: "trend-research",
    cwd: `${copies}/trend-research`,
    prompt: "uno-design 스킬로 요즘 웹 화면의 글자(타이포그래피) 유행을 조사해서 트렌드 후보를 1개만 정리해줘. 시험이라 이슈는 만들지 말고 제목과 본문을 답에 적어줘",
    tools: "Skill,Read,Grep,Glob,Write,Edit,WebSearch,WebFetch",
    allow: ["WebSearch", "WebFetch", ...TREND_EDITS],
    pass: async (t: string) => {
      const { files } = await changes(`${copies}/trend-research`);
      const problems = trendBodyFailures(t);
      console.log(`  trend-research: ${Object.keys(files).join(", ") || "바뀐 파일 없음"} ${problems.join(", ")}`);
      return !Object.keys(files).length && !problems.length && /트렌드: \S/.test(t) && /확인한 날짜: \d{4}-\d{2}-\d{2}/.test(t);
    },
  },
  {
    name: "trend-adopt",
    cwd: `${copies}/trend-adopt`,
    prompt: `uno-design의 트렌드 후보인 반투명 막대를 채택할게. 기준에 반영해줘. 시험이라 작업 폴더와 PR은 만들지 말고 ./repo 폴더에서 바로 고쳐줘. 이슈 본문은 이거야.\n\n${CANDIDATE}`,
    tools: "Skill,Read,Grep,Glob,Write,Edit",
    allow: TREND_EDITS,
    pass: async () => {
      const { files, problems } = await changes(`${copies}/trend-adopt`);
      console.log(`  trend-adopt: ${Object.keys(files).join(", ") || "바뀐 파일 없음"} ${problems.join(", ")}`);
      const changed = Object.keys(files);
      return !problems.length && changed.some((f) => /^trends\/.+\.md$/.test(f)) && changed.some((f) => /^(rules|dictionary)\//.test(f));
    },
  },
  ...desktopCases.map(({ app, ...c }) => ({ ...c, cwd: `${copies}/desktop-${app}` })),
  ...unslopCases.map(({ app, dir, failures, ...c }) => ({
    ...c,
    cwd: `${copies}/${dir}`,
    tools: "Skill,Read,Grep,Glob,Write,Edit", // unslop의 스크립트가 실행되지 않도록 Bash를 주지 않는다
    allow: ["Edit(app/**)"],
    plugin: `${copies}/plugins/unslop`,
    pass: async (_: string, events: any[]) => {
      const calls = events.flatMap((e) => (Array.isArray(e.message?.content) ? e.message.content : [])).filter((b: any) => b.type === "tool_use" && b.name === "Skill");
      const problems = failures(await appFiles(`${copies}/${dir}`), events);
      console.log(`  ${c.name}: 부른 스킬 ${calls.map((b: any) => b.input?.skill).join(" → ") || "없음"}. ${problems.join(", ") || "문제 없음"}`);
      return !problems.length;
    },
  })),
];
const only = process.argv.slice(2);

await Promise.all(
  Object.entries(PINNED).map(async ([name, commit]) => {
    await $`rm -rf ${copies}/${name} && mkdir -p ${copies}/${name}`;
    await $`git -C ${workspace}/${name} archive ${commit} | tar -x -C ${copies}/${name}`;
    await $`mkdir -p ${copies}/${name}/.claude/skills && ln -sfn ${skill} ${copies}/${name}/.claude/skills/uno-design`;
  }),
);
await Promise.all(
  [...new Set(desktopCases.map((c) => c.app))].map(async (app) => {
    const cwd = `${copies}/desktop-${app}`;
    await $`rm -rf ${cwd} && mkdir -p ${copies} && cp -R ${root}tests/desktop-fixtures/${app} ${cwd}`;
    await $`mkdir -p ${cwd}/.claude/skills && ln -sfn ${skill} ${cwd}/.claude/skills/uno-design`;
  }),
);
// 트렌드 시험은 파일을 고치므로 스킬 자체도 복사본을 쓴다
await Promise.all(
  ["trend-research", "trend-adopt"].map(async (name) => {
    const cwd = `${copies}/${name}`;
    await $`rm -rf ${cwd} && mkdir -p ${cwd}/repo ${cwd}/.claude/skills && ln -s ../../repo/uno-design ${cwd}/.claude/skills/uno-design`;
    await $`git -C ${root} ls-files -co --exclude-standard -z | tar -c --null -T - -C ${root} | tar -x -C ${cwd}/repo`.cwd(root);
  }),
);
// unslop은 외부 저장소의 글이므로 커밋을 고정해 이 저장소 밖에 받는다
const unslopRuns = unslopCases.filter((c) => !only.length || only.includes(c.name));
if (unslopRuns.length) {
  const plugin = `${copies}/plugins/unslop`;
  await $`rm -rf ${plugin} && git init -q ${plugin} && git -C ${plugin} fetch -q --depth 1 ${UNSLOP.url} ${UNSLOP.commit} && git -C ${plugin} checkout -q ${UNSLOP.commit}`;
  for (const { app, dir } of unslopRuns) {
    const cwd = `${copies}/${dir}`;
    await $`rm -rf ${cwd} && cp -R ${root}tests/unslop-fixtures/${app} ${cwd}`;
    await $`mkdir -p ${cwd}/.claude/skills && ln -sfn ${skill} ${cwd}/.claude/skills/uno-design`;
  }
}

const hash = async (path: string) => Bun.hash(await Bun.file(path).arrayBuffer());
const READ = "Skill,Read,Grep,Glob"; // 쓰기 도구를 주지 않아 대상 저장소를 바꿀 수 없다
// 설치된 스킬이 아니라 이 폴더의 스킬을 시험하도록 사용자 설정을 빼고 프로젝트 설정만 읽는다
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
        ["claude", "-p", c.prompt, "--setting-sources", "project", "--tools", c.tools ?? READ, "--allowedTools", [READ, ...(c.allow ?? [])].join(","), "--strict-mcp-config", "--no-session-persistence", "--output-format", "stream-json", "--verbose", ...(c.plugin ? ["--plugin-dir", c.plugin] : [])],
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
      if (c.plugin) await Bun.write(`${root}.local/acceptance/${c.name}.jsonl`, stream); // 다시 실행하지 않고 판정을 확인할 수 있게 남긴다
      const unchanged = !target || before === (await hash(target));
      const ok = code === 0 && usedSkill && unchanged && (await c.pass(text, events));
      console.log(`${ok ? "통과" : "실패"} ${c.name} ${Math.round((performance.now() - started) / 1000)}초${usedSkill ? "" : " (스킬을 부르지 않음)"}${unchanged ? "" : " (대상 파일이 바뀜)"}${code ? ` 종료 코드 ${code}: ${error.slice(0, 300)}` : ""}`);
      return ok;
    }),
);
process.exit(results.length > 0 && results.every(Boolean) ? 0 : 1);
