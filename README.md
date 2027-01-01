# uno 디자인 시스템

개인 프로젝트의 UI/UX 기준과, 그 기준으로 화면을 만들고 점검하는 Claude 스킬이다.

## 설치

Claude Code 플러그인으로 설치한다.

```bash
claude plugin marketplace add hwang-uno/claude-plugins
claude plugin install uno-design@hwang-uno
```

갱신한 뒤에는 Claude Code를 다시 시작한다. 버전 번호 없이 main의 최신 커밋을 받는다.

```bash
claude plugin marketplace update hwang-uno
claude plugin update uno-design@hwang-uno
```

- 직접 부를 때의 이름은 `/uno-design:uno-design`이다
- 예전 방식의 `~/.claude/skills/uno-design`이 남아 있으면 스킬이 두 번 나온다. 링크면 링크만 지우고, 내려받은 폴더면 올리지 않은 변경이 없는지 확인한 뒤 지운다
- 설치된 폴더는 복사본이라 갱신하면 고친 내용이 사라진다. 기준은 이 저장소의 `uno-design/`에서 고쳐 PR로 올린다

고치는 중인 기준은 설치하지 않고 시험한다.

```bash
claude --plugin-dir <저장소 경로>/uno-design
```

## 쓰는 법

Claude Code에서 말로 요청한다.

- 이름 찾기: "아래에서 올라오는 창이 뭐야?"
- 점검: "uno-design으로 이 화면 점검해줘"
- 만들기: "uno-design 기준으로 설정 화면 만들어줘"
- 트렌드: "요즘 화면 유행을 조사해서 uno-design 트렌드 이슈로 정리해줘", "반투명 막대를 채택할게"

## 구성

- `uno-design/`: 스킬이자 플러그인. 이 폴더만 설치된다. `package.json`과 잠금 파일을 두지 않는다
  - `rules/`: 판단 규칙. `desktop.md`는 Tauri 데스크톱 앱의 화면일 때만 읽는다
  - `dictionary/`: 요소와 움직임 사전
  - `components/`: 복사해 쓰는 React 부품
  - `tokens/`: 색·글자·간격·움직임 값과 프로젝트별 대응표
  - `trends/`: 채택한 유행과 이유. 지켜보는 후보는 `트렌드` 라벨이 붙은 이슈에 있다
- `site/`: 예시 페이지. 사전 검색, 기초 값, 색상표, 트렌드, 항목별 시연, 부품 코드

## 예시 페이지

```bash
bun install
bun run site   # http://localhost:4321
```

공개 주소는 https://design.hwang.uno 다. main이 바뀌면 Cloudflare Pages가 `bun run build`로 `site/dist`를 만들어 올린다. 빌드 환경에는 `BUN_VERSION`을 `mise.toml`과 같은 버전으로 정한다.

## 검사

```bash
bun test                    # 단위 테스트
bun run check               # 글자 대비, 사전과 트렌드의 필수 항목, 끊어진 링크, 빠진 시연, 직접 적은 색과 시간
bun run typecheck           # 타입
claude plugin validate uno-design   # 플러그인 구성
bun run e2e                 # Chrome으로 부품과 시연 확인. Next.js에 복사한 것도 확인한다 (pnpm 필요)
bun scripts/capture.ts slider chip   # 사전 항목을 Chrome의 밝은·어두운·휴대폰 화면으로 찍어 .local/captures에 나란히 붙인다
bun scripts/acceptance.ts   # 실제 Claude로 스킬 확인 (사용량이 든다)
```
