# 부품과 예시 페이지 구현 계획 (2단계)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 사전 58개를 직접 조작해 보는 예시 페이지와, 프로젝트에 복사해 쓰는 React 부품 10종을 만든다.

**Architecture:** 루트에 `package.json` 하나를 두고 Astro는 `site/`를 바라본다. 예시 페이지는 `dictionary/`, `tokens/uno.css`, `components/`를 복사하지 않고 그대로 읽는다. 부품은 파일 두 개(`.tsx`, `.module.css`)로 끝나고 외부 라이브러리를 쓰지 않는다.

**Tech Stack:** Bun 1.5, Astro 7.5.3, @astrojs/react 7.1.11, React 19.3.1, @playwright/test 1.66.1(설치된 Chrome 사용). 버전은 고정해 적는다.

**Spec:** `docs/specs/spec-design-system.md` / 이슈 #5

## Global Constraints

- 부품 CSS에는 `--uno-` 값 외의 색과 시간을 직접 적지 않는다. 되풀이하는 기다림 표시의 시간만 예외다
- 부품은 Tailwind와 Bun 전용 기능 없이 동작한다. 상태를 쓰는 부품은 첫 줄이 `"use client";`다
- 브라우저 기본 기능(`<dialog>`, popover)을 먼저 쓴다. 열고 닫기는 CSS `transition`과 `@starting-style`로 만든다(M6)
- 누르는 영역은 터치 화면에서 44px 이상, 키보드 조작과 움직임 줄이기를 항상 지원한다
- 문구는 쉬운 한국어 해요체(W4), 이모지를 아이콘으로 쓰지 않는다(C6)
- `data-theme`은 `<html>`에만 붙인다. Next.js가 `light-dark()`를 변환해 안쪽 요소에서는 바뀌지 않는다(시험으로 확인)
- 브라우저 테스트 파일은 `*.e2e.ts`로 이름 짓는다. `bun test`가 `*.spec.ts`까지 실행하기 때문이다(시험으로 확인)
- 잠금 파일은 `bun.lock` 하나만 저장소에 둔다. bloghub·jansky의 코드는 고치지 않는다
- 커밋은 한국어 `type: 설명`, 본문에 `Refs #5`. 서명 줄 없음, 작성자를 따로 지정하지 않음

## Review Focus

1. 창이 열리는 중에 닫거나, 끄는 중에 다른 손가락이 닿거나 끌기가 취소된 경우 → 튀거나 중간에 멈추지 않는다 (Task 3)
2. 바텀 시트 안의 긴 목록을 내리는 경우 → 목록만 움직이고 시트는 닫히지 않는다 (Task 3)
3. 화면 가장자리의 버튼에서 메뉴를 연 경우 → 화면 밖으로 잘리지 않는다 (Task 4)
4. 로딩 중인 버튼을 다시 누르거나 토스트가 연달아 뜨는 경우 → 한 번만 처리하고 마지막 토스트만 남는다 (Task 2, 4)
5. 사전 글 속 링크(`popover.md`)를 누르는 경우 → 예시 페이지의 해당 항목으로 이동한다 (Task 2)

## 파일 구성

| 파일 | 역할 |
|---|---|
| `components/<이름>.tsx`, `<이름>.module.css` | 부품. button, text-field, modal, bottom-sheet, dropdown-menu, tabs, toast, skeleton, empty-state, card |
| `components/drag.ts` | 바텀 시트의 끌기 계산(순수 함수) |
| `site/astro.config.mjs`, `site/src/content.config.ts` | Astro 설정, 사전 읽기, 사전 링크를 페이지 주소로 바꾸기 |
| `site/src/pages/{index,colors}.astro`, `dictionary/[id].astro` | 검색 목록, 색상표, 항목 설명과 시연(부품이면 코드까지) |
| `site/src/search.ts` | 검색 판정(순수 함수) |
| `site/src/demos/index.ts` + 분류별 `*.tsx` | 항목 id와 시연의 연결 |
| `tests/*.e2e.ts`, `tests/next-fixture/` | 브라우저 테스트, 복사 확인용 빈 Next.js 프로젝트 |
| `playwright.config.ts` | 예시 페이지와 복사본을 띄우고 테스트를 동시에 실행 |

---

### Task 1: 버튼 하나로 끝까지 통하는 뼈대

**Interfaces — Produces:**
- `Button(props: ButtonHTMLAttributes & { variant?: "primary" | "secondary" | "ghost" | "danger"; loading?: boolean })`
- `demos: Record<string, ComponentType>` (`site/src/demos/index.ts`), `matches(query: string, entry: { name; en; aliases; looks }): boolean` (`site/src/search.ts`)
- 명령: `bun run site`(예시 페이지), `bun run e2e`(브라우저 테스트), 기존 `test`·`check`

- [ ] 인수 테스트 3개를 먼저 쓴다: `ac1` 검색란에 "아래에서 올라오는" 입력 → "바텀 시트"로 이동 → 시연의 버튼을 눌러 창이 열림. `ac2` 움직임 줄이기에서 모달과 바텀 시트가 열릴 때 `transform` 이동이 없음. `ac3` 복사본 페이지에서 버튼을 눌러 모달이 열리고 닫힘
- [ ] `tests/next-fixture/`를 jansky와 같은 버전으로 만든다. 테스트 준비 단계가 임시 폴더로 옮기고 `components/`와 `tokens/uno.css`를 복사해 pnpm으로 설치·빌드한다. 서버 쪽 `page.tsx`에서 부품을 불러온다
- [ ] `bun run e2e` 실행. Expected: 3개 모두 실패(페이지와 부품이 없음)
- [ ] 단위 테스트 → 구현: `matches`는 이름·영문·별칭·묘사에서 띄어쓰기와 대소문자를 무시하고 찾으며, 여러 단어는 모두 들어 있어야 한다
- [ ] Button과 예시 페이지(목록, 항목, 색상표)를 만든다. 로딩 중에는 너비가 그대로이고 클릭을 무시한다
- [ ] Expected: 사전 글에 `.md`로 끝나는 링크가 없고, 58개 항목 페이지가 만들어지고, 복사본의 Button이 밝은 화면·어두운 화면에서 다른 색으로 보인다
- [ ] 커밋

### Task 2: 모달과 나머지 정적 부품

**Interfaces — Produces:** `Modal({ open, onClose, title, children, footer? })`, `TextField({ label, hint?, error?, ...input })`, `Skeleton({ width?, height?, radius? })`, `EmptyState({ title, description?, action? })`, `Card({ href?, children })`

- [ ] 브라우저 테스트 먼저: 열면 초점이 창 안으로, Esc·닫기 버튼·바깥 클릭으로 닫히고 연 버튼으로 초점 복귀. 360px에서 양옆 여백 16px 이상(S9). 긴 내용은 본문만 스크롤. 입력란 오류가 `aria-describedby`로 이어짐. 로딩 중 버튼은 두 번 눌러도 한 번만 처리
- [ ] 구현 후 Expected: 위 테스트와 `ac3` 통과
- [ ] 커밋

### Task 3: 끌어서 닫는 바텀 시트

**Interfaces — Produces:**
- `BottomSheet({ open, onClose, title, children })`
- `rubberband(over: number, size: number): number` — 끝을 넘은 거리를 점점 뻑뻑하게 줄인다. `(over * size * 0.55) / (size + 0.55 * over)`
- `project(velocity: number): number` — 놓은 속도(px/ms)로 더 갈 거리를 예측한다
- `release({ offset, velocity, height }): { close: boolean; duration: number }` — 예측한 자리가 높이의 절반을 넘으면 닫는다. `--uno-ease-out`의 처음 기울기(4)로 `4 × 남은 거리 ÷ 속도`를 구해 손가락 속도를 이어받고, 120ms와 `--uno-time-panel` 사이로 제한한다

- [ ] 규칙을 먼저 더한다: `rules/motion.md` M11(끌기). 놓은 뒤의 시간은 속도에서 계산하므로 M2의 예외이고, `transition`을 쓰므로 M6은 그대로 지킨다
- [ ] 단위 테스트 → 구현: 천천히 조금 끌면 되돌아가고, 짧아도 빠르게 던지면 닫힌다. 위로 던지면 닫히지 않는다. `rubberband`는 계속 늘되 `size`를 넘지 않는다
- [ ] 브라우저 테스트 → 구현: 끌어서 닫기, 조금 끌면 복귀, 끌기 취소 시 복귀, 안쪽 목록 스크롤은 시트를 움직이지 않음, 닫기 버튼과 Esc, 움직임 줄이기에서 이동 없음
- [ ] 커밋
- [ ] **사용자 확인**: 예시 페이지를 띄워 버튼·모달·바텀 시트의 느낌을 보여 주고 의견을 받는다. 나머지 시연을 만들기 전에 방향을 맞추는 단계다

### Task 4: 드롭다운 메뉴, 탭, 토스트

**Interfaces — Produces:** `DropdownMenu({ label, items: { label; onSelect; danger?; disabled? }[] })`, `Tabs({ label, tabs: { id; label; content }[] })`, `toast(message: string, options?: { action?: { label; onClick } }): void`와 `<Toaster />`

- [ ] 브라우저 테스트 먼저: 메뉴는 방향키·Home·End·Enter·Esc, 닫으면 초점 복귀, 화면 오른쪽 아래 끝에서도 안 잘림. 탭은 방향키로 이동하고 보이는 내용이 바뀜. 토스트는 `role="status"`, 3초 뒤 사라지고 되돌리기 버튼이 있으면 더 길게 머물며, 마우스나 초점이 올라가 있으면 사라지지 않고, 연달아 띄우면 마지막 하나만 남음
- [ ] 구현 후 Expected: 위 테스트 통과
- [ ] 커밋

### Task 5: 나머지 시연과 누락 검사

- [ ] `scripts/check.ts`에 테스트 먼저: `demoFailures`(사전 id에 시연이 없거나 사전에 없는 시연), `rawValueFailures`(부품 CSS에 직접 적은 색·시간), 1단계에서 미룬 두 가지(기호만 있는 섹션, 띄어쓰기만 다른 별칭)
- [ ] 분류별로 남은 시연을 만든다. 각 시연은 해당 사전 항목의 "움직임"과 "접근성"을 그대로 따른다. 되풀이하는 것은 화면을 열자마자 여러 개가 돌지 않게 항목 페이지에서만 보여 준다
- [ ] 사전 스테퍼 항목에 한계에서의 `aria-disabled` 설명을 더한다(1단계에서 미룬 것)
- [ ] 브라우저 테스트: 58개 페이지를 모두 열어 콘솔 오류가 없고, 360px에서 가로로 밀리지 않고, 시연 영역이 비어 있지 않다
- [ ] 커밋

### Task 6: 스킬 연결과 마무리

- [ ] `SKILL.md`의 만들기 절차에 부품 복사 방법(jansky는 복사, bloghub는 모양과 동작만 맞춤)과 `data-theme` 위치를 더하고, `README.md`에 예시 페이지 여는 법을 적는다
- [ ] `scripts/acceptance.ts`의 jansky·bloghub 점검 대상을 고정된 커밋(`9d405af`, `17f07d6`)의 복사본으로 바꾼다. 두 저장소가 고쳐지면 규칙과 상관없이 실패하기 때문이다. 인수 기준과 통과 조건은 바꾸지 않는다
- [ ] 전체 확인: `bun test`, `bun run check`, `bun run e2e`, 스킬 인수 시험 4개
- [ ] 새 검토자의 전체 검토 → 수정 → PR. 머지는 사용자가 정한다
