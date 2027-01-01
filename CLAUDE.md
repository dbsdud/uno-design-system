# uno 디자인 시스템

앞으로 만드는 모든 개인 프로젝트의 UI/UX 기준이 되는 저장소다. bloghub와 jansky의 현재 화면을 본보기로 삼지 않는다.

- 스킬 파일: `uno-design/`. 이 폴더만 플러그인으로 설치되므로 `package.json`과 잠금 파일을 두지 않는다
- 설계와 결정: `docs/specs/spec-design-system.md`
- 이어서 할 메모: `.local/HANDOFF.md` (깃 제외, main 체크아웃 폴더에만 둔다)
- 실행 도구: Bun 1.5
- 화면을 바꾸면 테스트와 별개로 `bun scripts/capture.ts <항목>`의 그림을 직접 보고 모양, 간격, 균형을 확인한다
