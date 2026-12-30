---
name: 반투명 막대
adopted: 2026-12-30
---
## 무엇

- 화면 위나 아래에 떠 있는 막대 뒤로 지나가는 내용이 흐릿하게 비친다. 애플이 iOS 26부터 "Liquid Glass"라는 이름으로 막대와 버튼에 넓게 쓴다
- [고정 헤더](../dictionary/sticky-header.md)와 [하단 탭바](../dictionary/bottom-tab-bar.md)의 시연에서 켜 볼 수 있다. 이 사이트의 상단 막대에도 쓴다

## 판단 이유

- 채택한 이유: 막대가 내용을 덜 가리고, 위에 떠 있다는 것이 드러난다
- 쓰는 범위: 불투명한 막대가 기본이다. 사진이나 지도처럼 뒤의 내용이 중요한 화면에서만 고르고, 카드, 본문, 창에는 쓰지 않는다. 애플도 아껴 쓰고 내용 영역에는 쓰지 말라고 안내한다
- 걸리는 점: 뒤에 오는 내용에 따라 글자의 대비가 달라진다. 닐슨 노먼 그룹도 어수선한 배경 위의 조작 요소가 읽기 어렵다고 지적했다
- 막는 방법: 바탕을 `--uno-surface` 88%로 둔다. 뒤에 가장 불리한 색(밝은 화면은 검정, 어두운 화면은 흰색)이 와도 글자 대비 4.5:1을 지키고, 흐림 효과가 없는 브라우저에서도 같다. 대표색을 바꾼 프로젝트도 자동으로 검사한다
- 설정 존중: 투명도 줄이기나 대비 높이기를 켜면 막대가 불투명해진다. 투명도 줄이기 설정을 읽지 못하는 브라우저가 있어 기본 모습에서도 대비를 지킨다

## 출처

- [Apple Human Interface Guidelines: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Nielsen Norman Group: Liquid Glass Is Cracked, and Usability Suffers in iOS 26 (2025-10-10)](https://www.nngroup.com/articles/liquid-glass/)
- [MDN: prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency)
