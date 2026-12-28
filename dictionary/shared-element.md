---
name: 공유 요소 전환
en: Shared Element Transition
aliases: [이어지는 화면 전환, Shared element, 공유 요소]
looks: 목록의 사진이 그대로 커지며 상세 화면이 되는 것
group: 움직임
---
## 쓸 때

- 목록에서 고른 것과 상세 화면의 큰 그림이 같은 대상일 때

## 쓰지 말 때

- 두 화면에 같은 것이 없을 때 → [페이드](fade.md)
- 한 화면에서 여러 개를 동시에 이어 붙이는 것 → 가장 중요한 하나만

## 움직임

- `--uno-time-screen`으로 커지고, 돌아갈 때는 `--uno-time-screen-out`으로 원래 자리에 돌아간다. View Transitions 기능에서는 양쪽에 같은 `view-transition-name`을 준다

## 접근성

- 움직임 줄이기에서는 바로 바꾼다
- 화면이 바뀌면 새 화면의 제목으로 초점을 옮긴다

## 비슷한 것과의 차이

- [크기 변화](scale.md)는 새것이 나타나고, 공유 요소 전환은 보던 것이 이어진다. 지원하지 않는 브라우저에서도 이동 자체는 되어야 한다
