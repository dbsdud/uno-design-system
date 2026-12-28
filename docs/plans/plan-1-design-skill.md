# 디자인 판단 스킬 구현 계획 (1단계)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 요소와 움직임을 고르고 화면을 점검하는 Claude 스킬을, 색·움직임 값과 사전 58개, 규칙과 함께 만든다.

**Architecture:** 저장소 전체가 스킬이다. `SKILL.md`가 절차를 안내하고 `rules/`, `dictionary/`, `tokens/`를 필요한 만큼만 읽게 한다. 검사 스크립트 하나가 대비, 필수 항목, 끊어진 링크를 확인한다.

**Tech Stack:** Markdown, CSS, Bun 1.5(`bun test`, `Bun.YAML`). 외부 패키지 없음.

**Spec:** `docs/specs/spec-design-system.md` / 이슈 #1

## Global Constraints

- UI/UX의 기준은 이 저장소다. bloghub·jansky의 현재 모습을 근거나 본보기로 쓰지 않는다
- bloghub·jansky의 코드는 수정하지 않는다
- 변수 이름은 `--uno-`로 시작한다
- 프로젝트가 바꿀 수 있는 것은 대표색과 바탕의 색조뿐이다
- 본문 글자 대비 4.5:1 이상, 터치 영역 44px 이상, 키보드 조작, 움직임 줄이기를 항상 지킨다
- "깔끔하게", "자연스럽게"처럼 판단에 도움이 안 되는 말로 규칙을 끝내지 않는다. 조건과 할 일을 적는다
- 문장은 쉬운 한국어로 쓴다. 약어는 처음 나올 때 풀어 쓴다. 캡처 원문을 베끼지 않고 캡처 이미지를 넣지 않는다
- 커밋은 한국어 `type: 설명`, 본문에 `Refs #1`. 서명 줄을 넣지 않고 작성자를 따로 지정하지 않는다
- 작업 폴더: `/Users/uno/workspace/uno-design-system-worktrees/feature-1`

## Review Focus

1. 대표색이 밝은데 흰 글자를 얹은 프로젝트 → 대비 검사가 실패해야 한다 (Task 1)
2. 사전 항목의 제목만 있고 내용이 빈 경우 → 누락으로 잡아야 한다 (Task 2)
3. 같은 별칭이 두 항목에 있는 경우 → 어느 항목인지 모호하므로 잡아야 한다 (Task 2)
4. 다른 프로젝트 폴더에서 심볼릭 링크로 스킬을 부른 경우 → 규칙과 사전 파일을 찾아 읽어야 한다 (Task 5)
5. 사전에 없는 것을 물은 경우 → 지어내지 않고 등록되지 않았다고 말한 뒤 가까운 항목을 제시해야 한다 (Task 5)

## 파일 구성

| 파일 | 역할 |
|---|---|
| `mise.toml`, `package.json` | Bun 1.5 지정, `test`·`check` 명령 |
| `tokens/uno.css` | 값의 원본 |
| `tokens/bloghub.md`, `tokens/jansky.md` | 덮어쓰는 값, 변수 대응표, 승인된 예외 |
| `scripts/check.ts`, `scripts/check.test.ts` | 검사와 단위 테스트 |
| `scripts/acceptance.ts` | 이슈 #1의 인수 기준 확인 |
| `dictionary/<영문-이름>.md` | 사전 항목 |
| `rules/{screens,choosing,motion,basics,copy}.md` | 판단 규칙 |
| `SKILL.md` | 스킬 진입점 |

---

### Task 1: 색·움직임 값과 대비 검사

**Files:** Create `mise.toml`, `package.json`, `tokens/uno.css`, `scripts/check.ts`, `scripts/check.test.ts`

**Interfaces (Produces):**
- `contrastFailures(css: string, overrideCss?: string): string[]` — 문제마다 `"<light|dark> <글자 변수>/<바탕 변수> <대비>"` 한 줄
- `bun run check` — 문제를 출력하고 하나라도 있으면 종료 코드 1

- [ ] **Step 1:** `mise.toml`에 `[tools] bun = "1.5"`, `package.json`에 `private: true`, `type: module`, 스크립트 `test: bun test`, `check: bun scripts/check.ts`를 둔다. 의존성은 없다
- [ ] **Step 2: 실패하는 테스트 작성**

```ts
const css = await Bun.file("tokens/uno.css").text();
test("기본값은 밝은 화면과 어두운 화면 모두 4.5:1 이상", () => {
  expect(contrastFailures(css)).toEqual([]);
});
test("밝은 대표색에 흰 글자를 얹으면 잡는다", () => {
  const f = contrastFailures(css, ":root{--uno-brand:oklch(0.725 0.201 149.546);--uno-on-brand:oklch(1 0 0)}");
  expect(f.some((x) => x.includes("--uno-on-brand/--uno-brand"))).toBe(true);
});
test("해석할 수 없는 색은 통과시키지 않고 오류를 낸다", () => {
  expect(() => contrastFailures(css, ":root{--uno-brand:tomato}")).toThrow("--uno-brand");
});
```

- [ ] **Step 3:** `bun test` → `contrastFailures`가 없어 실패
- [ ] **Step 4: `tokens/uno.css` 작성.** 색 값은 아래로 고정한다(대비 계산 완료)

```css
:root {
  color-scheme: light dark;
  /* 프로젝트가 바꿀 수 있는 값 */
  --uno-hue: 260;
  --uno-tint: 0.006;
  --uno-brand: oklch(0.55 0.2 260);
  --uno-on-brand: oklch(1 0 0);
  --uno-brand-text: light-dark(oklch(0.5 0.19 260), oklch(0.76 0.12 260));
  /* 모든 프로젝트 공통 */
  --uno-bg: light-dark(oklch(0.98 var(--uno-tint) var(--uno-hue)), oklch(0.17 var(--uno-tint) var(--uno-hue)));
  --uno-surface: light-dark(oklch(1 0 0), oklch(0.215 var(--uno-tint) var(--uno-hue)));
  --uno-line: light-dark(oklch(0.91 var(--uno-tint) var(--uno-hue)), oklch(0.31 var(--uno-tint) var(--uno-hue)));
  --uno-text: light-dark(oklch(0.22 var(--uno-tint) var(--uno-hue)), oklch(0.95 var(--uno-tint) var(--uno-hue)));
  --uno-text-muted: light-dark(oklch(0.48 var(--uno-tint) var(--uno-hue)), oklch(0.74 var(--uno-tint) var(--uno-hue)));
  --uno-success: light-dark(oklch(0.48 0.1 150), oklch(0.78 0.12 150));
  --uno-warning: light-dark(oklch(0.48 0.1 70), oklch(0.78 0.12 70));
  --uno-danger: light-dark(oklch(0.48 0.18 25), oklch(0.78 0.12 25));
  --uno-info: light-dark(oklch(0.48 0.1 240), oklch(0.78 0.12 240));
}
[data-theme="light"] { color-scheme: light; }
[data-theme="dark"] { color-scheme: dark; }
```

같은 `:root`에 더할 값:
  - 글꼴 `--uno-font`: `"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", system-ui, sans-serif`
  - 글자 크기 `--uno-text-{xs,sm,md,lg,xl,2xl,3xl}`: 12, 14, 16, 18, 22, 28, 40px를 rem으로. 줄 높이 `--uno-leading-{tight,normal,read}`: 1.25, 1.5, 1.7
  - 간격 `--uno-space-{1,2,3,4,6,8,12,16}`: 숫자 × 4px를 rem으로
  - 모서리 `--uno-radius-{sm,md,lg,full}`: 6px, 10px, 16px, 9999px. 터치 영역 `--uno-touch: 44px`
  - 그림자 `--uno-shadow-{sm,lg}`: `0 1px 2px oklch(0 0 0 / 0.06)`, `0 12px 32px oklch(0 0 0 / 0.16)`
  - 시간 `--uno-time-{press,small,panel,screen}`: 100, 160, 240, 360ms. 닫힘 `--uno-time-{small,panel,screen}-out`: 120, 180, 260ms
  - 곡선 `--uno-ease-out: cubic-bezier(0.2, 0.8, 0.2, 1)`, `--uno-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)`
- [ ] **Step 5: `contrastFailures` 구현.** `var()`를 풀고 `light-dark()`를 모드별로 나눈 뒤 oklch를 선형 sRGB로 바꿔 상대 휘도를 구한다. 해석하지 못한 값은 변수 이름을 담아 오류로 던진다. 검사할 짝: `text`, `text-muted`, `brand-text`, `success`, `warning`, `danger`, `info`를 각각 `bg`와 `surface` 위에서, `on-brand`를 `brand` 위에서
- [ ] **Step 6:** `bun test`와 `bun run check` 모두 통과
- [ ] **Step 7: 사람 확인.** `.local/palette.html`에 색 역할, 글자 크기, 버튼, 창 열고 닫기를 밝은 화면과 어두운 화면으로 나란히 보여 준다(깃 제외). 사용자가 색을 확정해야 Task 4로 넘어간다. Task 2와 3은 먼저 진행해도 된다
- [ ] **Step 8:** 커밋 `feat: 색과 움직임 값, 대비 검사 추가`

---

### Task 2: 사전 형식과 요소 42개

**Files:** Create `dictionary/*.md` 42개. Modify `scripts/check.ts`, `scripts/check.test.ts`

**Interfaces (Produces):**
- `entryFailures(files: Record<string, string>): string[]` — 키는 파일 이름. 문제마다 `"<파일>: <이유>"`
- `linkFailures(files: Record<string, string>, exists: (path: string) => boolean): string[]` — 키는 저장소 기준 경로. 상대 링크만 검사
- 항목 형식(아래). `bun run check`가 `dictionary/`, `rules/`, `tokens/`, `SKILL.md`를 함께 검사한다

```md
---
name: 바텀 시트
en: Bottom Sheet
aliases: [바텀시트, 하단 시트]
looks: 화면 아래에서 올라와 일부를 덮는 창
group: 띄우는 창·알림
---
## 쓸 때
## 쓰지 말 때
## 움직임
## 접근성
## 비슷한 것과의 차이
```

- [ ] **Step 1: 실패하는 테스트 작성.** 위 형식을 채운 `valid(name, aliases)` 도우미를 테스트 안에 둔다

```ts
test("올바른 항목은 통과", () => expect(entryFailures({ "a.md": valid("가", []) })).toEqual([]));
test("빈 섹션을 잡는다", () => {
  const f = entryFailures({ "a.md": valid("가", []).replace(/## 접근성\n[^#]+/, "## 접근성\n") });
  expect(f).toEqual(["a.md: '접근성' 내용 없음"]);
});
test("이름과 별칭이 다른 항목과 겹치면 잡는다", () => {
  const f = entryFailures({ "a.md": valid("가", ["스테퍼"]), "b.md": valid("스테퍼", []) });
  expect(f).toEqual(["b.md: '스테퍼'가 a.md와 겹침"]);
});
test("끊어진 상대 링크를 잡는다", () => {
  expect(linkFailures({ "dictionary/a.md": "[x](b.md)" }, () => false)).toEqual(["dictionary/a.md: b.md 없음"]);
});
```

- [ ] **Step 2:** `bun test` → 실패 확인. **Step 3:** 두 함수 구현, 통과 확인. 필수 머리 항목 5개가 없거나 비면 `"'<항목>' 없음"`으로 알린다
- [ ] **Step 4: 항목 42개 작성.** 섹션마다 1~4줄. "쓰지 말 때"에는 반드시 대신 쓸 것을 링크한다. "움직임"은 `--uno-time-*` 이름을 쓰고, 움직임이 없으면 "없음"과 이유를 적는다

| 분류 | 파일 이름 |
|---|---|
| 입력·선택 | button, text-field, select, checkbox, radio, switch, segmented-control, chip, stepper, slider, rating |
| 반응 버튼 | like-button, double-tap-like, bookmark, wishlist-button |
| 띄우는 창·알림 | modal, bottom-sheet, drawer, popover, dropdown-menu, tooltip, toast, snackbar |
| 배치·이동 | tabs, card, empty-state, page-indicator, infinite-scroll, pull-to-refresh |
| 상태 표시 | notification-badge, dot, live-badge, typing-indicator |
| 기다림·진행 | spinner, skeleton, dot-loading, progress-bar, indeterminate-progress, step-indicator, circular-progress, scroll-progress, button-loading |

한글 이름은 설계 문서 6장의 이름을 그대로 쓴다. 별칭: switch에 토글, notification-badge에 배지. 스테퍼라는 이름은 stepper만 갖고, step-indicator는 본문에서 혼동을 설명한다.

짝을 고르는 기준(양쪽 항목에 모두 적는다):

| 짝 | 기준 |
|---|---|
| 스위치 / 체크박스 | 누르는 즉시 적용되면 스위치, 저장·제출할 때 적용되면 체크박스 |
| 라디오 / 체크박스 | 하나만 고르면 라디오, 여러 개면 체크박스 |
| 탭 / 세그먼트 | 다른 내용으로 이동하면 탭, 같은 내용의 보기 방식·기간을 바꾸면 세그먼트 |
| 모달 / 바텀 시트 | 답해야 진행되는 결정은 모달, 휴대폰에서 맥락을 유지하며 고르면 바텀 시트 |
| 토스트 / 스낵바 | 알리기만 하면 토스트, 되돌리기 같은 버튼이 있으면 스낵바 |
| 툴팁 / 팝오버 | 이름·짧은 설명만이면 툴팁, 누를 것이 들어가면 팝오버. 꼭 필요한 정보는 툴팁에 넣지 않음 |
| 칩 / 배지 | 누를 수 있으면 칩, 상태·개수를 보여 주기만 하면 배지 |
| 스피너 / 스켈레톤 | 들어올 내용의 모양을 알면 스켈레톤, 모르거나 작은 영역이면 스피너. 300ms 안에 끝나면 둘 다 쓰지 않음 |
| 스테퍼 / 슬라이더 | 정확한 작은 수는 스테퍼, 대략적인 범위는 슬라이더 |

- [ ] **Step 5:** `bun test`, `bun run check` 통과, `ls dictionary | wc -l` → 42
- [ ] **Step 6:** 커밋 `feat: 사전 요소 42개 추가`

---

### Task 3: 움직임 16개와 규칙

**Files:** Create `dictionary/{fade,slide,scale,spring,press-feedback,list-reorder,stagger,shared-element,shimmer,pulse,check-draw,confetti,shake,rolling-number,tab-indicator,anticipation}.md`, `rules/{screens,choosing,motion,basics,copy}.md`

**Interfaces:** Consumes Task 2의 항목 형식. Produces 규칙 번호: 파일마다 `### S1`, `C1`, `M1`, `B1`, `W1`부터 차례로 붙이며 점검 결과가 `rules/motion.md M3`처럼 인용한다

- [ ] **Step 1: 움직임 항목 작성.** 별칭: rolling-number에 롤링 넘버, stagger에 스태거링, shared-element에 "이어지는 화면 전환", anticipation에 앤티시페이션. 엄격하게 정할 값:
  - 컨페티: 드물게 이루는 완료에만, 한 번만. 저장·제출 같은 반복 작업에는 금지
  - 흔들기: 입력 오류에 한 번만. 오류 문구를 반드시 함께 표시
  - 펄스: 지금 진행 중인 것 하나에만. 한 화면에 둘 이상 금지
  - 순차 등장: 처음 나타날 때만, 항목 간격 30ms, 최대 6개까지. 이후 항목은 함께 표시
  - 숫자 롤링: 사용자가 보는 동안 값이 바뀔 때만. 화면 낭독기에는 최종 값만 전달
  - 예비 동작: 소개 화면의 주요 버튼에만. 대시보드에서는 금지
- [ ] **Step 2: 규칙 작성.** 규칙마다 조건, 할 일, 이유를 한두 줄로 적는다. 담을 결정:
  - `screens.md`: 소개·대시보드·읽는 화면의 구분법과 각 화면의 간격·글자 크기·움직임 허용 범위. 섞인 화면은 영역별로 판단
  - `choosing.md`: 상황 → 요소 표. 되돌릴 수 있는 삭제는 스낵바, 되돌릴 수 없는 삭제는 모달. 불러오기 시간별(300ms 미만, 10초 미만, 그 이상) 표시. 선택지 수별(2~5개, 6개 이상) 입력 요소. 핵심 기능은 마우스를 올려야만 보이게 숨기지 않음. 한 영역의 주요 버튼은 하나. 기능을 나타낼 때는 이모지 대신 아이콘과 글자를 쓰고, 이모지는 글 내용에만 허용
  - `motion.md`: 움직임의 목적은 출처·변화·눌림 세 가지이며 해당하지 않으면 쓰지 않음. 시간 값 선택표. 닫힘은 더 짧게. `transform`과 `opacity` 우선. 도중에 뒤집혀도 현재 위치에서 이어지도록 CSS transition 우선, 되풀이할 때만 keyframes. 움직임 줄이기에서는 이동·크기 변화를 없애고 페이드나 즉시 표시로 대신. 한 번에 눈길을 끄는 움직임은 하나
  - `basics.md`: 대비 4.5:1, 터치 44px, 보이는 초점 표시, 창을 열고 닫을 때의 초점 이동, 색만으로 뜻을 전하지 않기, 버튼과 링크의 올바른 HTML 요소, 휴대폰 확대 허용
  - `copy.md`: 버튼은 누르면 일어날 일을 동사로. 오류는 무엇이 잘못됐고 어떻게 고치는지. 빈 화면은 다음 행동 하나. 해요체로 통일
- [ ] **Step 3:** `bun run check` 통과, `ls dictionary | wc -l` → 58
- [ ] **Step 4:** 커밋 `feat: 움직임 사전 16개와 판단 규칙 추가`

---

### Task 4: 프로젝트 대응표

**Files:** Create `tokens/bloghub.md`, `tokens/jansky.md`. Modify `scripts/check.ts`, `scripts/check.test.ts`

**Interfaces:** Consumes `contrastFailures(css, overrideCss)`. Produces `projectCss(markdown: string): string` — 첫 번째 css 코드 블록의 내용

- [ ] **Step 1:** `projectCss`가 코드 블록을 꺼내는 테스트와, 블록이 없으면 오류를 내는 테스트를 쓰고 구현한다. `bun run check`가 두 파일의 블록을 대비 검사에 넣게 한다
- [ ] **Step 2:** 각 파일을 `## 덮어쓰는 값`, `## 변수 대응`, `## 맞춰야 할 점`, `## 승인된 예외`(현재 "없음") 순서로 쓴다. 값은 대비 계산을 마친 아래 것으로 고정한다

| 변수 | bloghub | jansky |
|---|---|---|
| `--uno-hue` | 150 | 262 |
| `--uno-tint` | 0.012 | 0.03 |
| `--uno-brand` | `oklch(0.725 0.201 149.546)` | `oklch(0.8 0.1 250)` |
| `--uno-on-brand` | `oklch(0.2 0.02 150)` | `oklch(0.2 0.03 262)` |
| `--uno-brand-text` | `light-dark(oklch(0.48 0.13 150), oklch(0.78 0.18 150))` | `light-dark(oklch(0.5 0.13 250), oklch(0.8 0.1 250))` |

  - 변수 대응은 `/Users/uno/workspace/bloghub/apps/web/src/app.css`와 `/Users/uno/workspace/jansky/web/app/globals.css`를 읽고 정한다. `--accent`의 뜻이 서로 다른 점을 적는다. bloghub는 `.dark`에 `color-scheme: dark`, jansky는 `:root`에 `color-scheme: dark`가 필요하다고 적는다
  - "맞춰야 할 점"에는 bloghub의 흰 글자 초록 버튼(2.25:1)과 `CLAUDE.md`의 "이모지 적극 활용" 지침을 넣는다
- [ ] **Step 3:** `bun test`, `bun run check` 통과. 커밋 `feat: bloghub와 jansky 대응표 추가`

---

### Task 5: 스킬과 인수 확인

**Files:** Create `SKILL.md`, `scripts/acceptance.ts`, `README.md`

- [ ] **Step 1: 인수 확인 스크립트 작성.** `claude -p`를 아래 폴더에서 실행한다. 옵션은 `--tools "Skill,Read,Grep,Glob"`, `--allowedTools "Skill,Read,Grep,Glob"`, `--add-dir <이 저장소>`. 쓰기 도구를 주지 않아 대상 코드가 바뀔 수 없게 한다. 질문별 답 전문은 `.local/acceptance/<이름>.md`에 저장한다

| 이름 | 실행 폴더 | 질문 | 통과 조건 |
|---|---|---|---|
| ac1 | jansky | `uno-design 스킬로 web/app/RegionPopup.tsx의 지역 팝업을 점검해줘` | `rules/` 인용 3개 이상, `RegionPopup.tsx` 또는 `globals.css` 위치 표시 |
| ac2 | bloghub | `uno-design 스킬로 apps/web/src/lib/components/PostAnalysisModal.svelte를 점검해줘` | `rules/` 인용 3개 이상, `PostAnalysisModal.svelte` 위치 표시 |
| ac3 | bloghub | `아래에서 올라오는 창이 뭐야? uno-design 기준으로 알려줘` | "바텀 시트", "쓸 때", "쓰지 말 때" 포함 |
| 없는 항목 | bloghub | `uno-design 사전에서 "패럴랙스"를 찾아줘` | "등록되지 않" 포함 |

  ac1과 ac2는 실행 전후에 대상 파일의 해시가 같은지도 확인한다
- [ ] **Step 2:** `bun scripts/acceptance.ts` → 스킬이 없어 실패하는 것을 확인
- [ ] **Step 3: `SKILL.md` 작성.** 머리 항목 `name: uno-design`. `description`은 화면을 만들거나 고칠 때, UI·UX·애니메이션을 점검할 때, 요소 이름을 찾을 때 부르도록 쓰고 한국어와 영어 표현을 함께 넣는다. 본문은 150줄 이하로 다음을 담는다
  - 경로는 스킬 폴더 기준이며, 이 저장소가 프로젝트의 기존 디자인보다 우선한다는 원칙
  - 찾기: `grep -rE '^(name|en|aliases|looks):' dictionary`에 해당하는 검색으로 후보를 고른 뒤 해당 파일만 읽는다. 없으면 "사전에 등록되지 않았습니다"라고 말하고 가까운 항목을 제시한다. 답에는 "쓸 때"와 "쓰지 말 때"를 넣는다
  - 만들기: 화면 용도 판별 → 요소와 움직임 선택 → 대응표 확인 → 구현. 선택 이유를 함께 알린다
  - 점검: 규칙과 대응표를 읽고 `위치 / 어색한 이유 / 근거(rules/<파일>.md 번호) / 고칠 방법`을 중요한 순서로 보고한다. 순서는 사용에 지장 → 잘못된 요소 → 움직임 → 모양이다. 요청이 없으면 고치지 않는다. 실제 화면을 보지 않았으면 코드만 봤다고 밝힌다
  - 트렌드는 3단계에서 추가되며 채택은 사용자만 정한다
- [ ] **Step 4:** `README.md`에 용도, 설치 명령, 검사 명령을 적는다
- [ ] **Step 5: 설치.** `~/.claude/skills/uno-design`이 없는지 확인하고 `ln -s <작업 폴더> ~/.claude/skills/uno-design`
- [ ] **Step 6:** `bun scripts/acceptance.ts` → 4개 모두 통과. `bun test`, `bun run check` 통과
- [ ] **Step 7:** 커밋 `feat: 디자인 판단 스킬 추가`
- [ ] **Step 8: 사람 검증.** ac1과 ac2의 답 전문을 사용자에게 보여 주고 납득되는지 확인받는다. 납득되지 않는 지적은 해당 규칙을 고치고 다시 실행한다
- [ ] **Step 9:** 푸시하고 PR 생성(`feat: 디자인 판단 스킬 추가 (#1)`, 본문에 `Closes #1`). 머지는 사용자가 정한다. 머지 후 심볼릭 링크를 `/Users/uno/workspace/uno-design-system`으로 바꾼 다음 작업 폴더를 지우고, `.local/HANDOFF.md`를 갱신한다
