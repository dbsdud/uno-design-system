---
name: 반투명 막대
status: 관찰
checked: 2026-12-28
---
## 무엇

- 화면 위나 아래에 떠 있는 막대 뒤로 지나가는 내용이 흐릿하게 비친다. 애플이 iOS 26부터 "Liquid Glass"라는 이름으로 막대와 버튼에 넓게 쓴다

## 판단 이유

- 끌리는 점: 막대가 내용을 덜 가리고, 위에 떠 있다는 것이 드러난다
- 걸리는 점: 뒤에 오는 내용에 따라 글자의 대비가 달라져 [글자 대비 4.5:1 기준(B1)](../rules/basics.md)을 늘 지키기 어렵다. 닐슨 노먼 그룹도 어수선한 배경 위의 조작 요소가 읽기 어렵다고 지적했다
- 애플도 아껴 쓰고 내용 영역에는 쓰지 말라고 안내한다
- 웹에서는 투명도 줄이기 설정을 읽는 기능을 아직 지원하지 않는 브라우저가 있다
- 채택을 다시 볼 때: 글과 사진 위에서 모두 이 기준을 지키는 흐림과 바탕 농도를 찾았을 때. 그전에는 불투명한 막대를 쓴다

## 출처

- [Apple Human Interface Guidelines: Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [Nielsen Norman Group: Liquid Glass Is Cracked, and Usability Suffers in iOS 26 (2025-10-10)](https://www.nngroup.com/articles/liquid-glass/)
- [MDN: prefers-reduced-transparency](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency)
