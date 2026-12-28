# uno 디자인 시스템

개인 프로젝트의 UI/UX 기준과, 그 기준으로 화면을 만들고 점검하는 Claude 스킬이다.

## 설치

```bash
git clone https://github.com/dbsdud/uno-design-system ~/.claude/skills/uno-design
```

이미 다른 곳에 받아 두었다면 심볼릭 링크로 잇는다.

```bash
ln -s <저장소 경로> ~/.claude/skills/uno-design
```

## 쓰는 법

Claude Code에서 말로 요청한다.

- 이름 찾기: "아래에서 올라오는 창이 뭐야?"
- 점검: "uno-design으로 이 화면 점검해줘"
- 만들기: "uno-design 기준으로 설정 화면 만들어줘"

## 구성

- `rules/`: 판단 규칙
- `dictionary/`: 요소와 움직임 사전
- `tokens/`: 색·글자·간격·움직임 값과 프로젝트별 대응표

## 검사

```bash
bun test                    # 검사 스크립트의 단위 테스트
bun run check               # 글자 대비, 사전 필수 항목, 끊어진 링크
bun scripts/acceptance.ts   # 실제 Claude로 스킬 확인 (사용량이 든다)
```
