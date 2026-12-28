---
name: 스위치
en: Switch
aliases: [토글, Toggle]
looks: 동그란 손잡이가 좌우로 움직이며 켜지고 꺼지는 것
group: 입력·선택
---
## 쓸 때

- 알림 켜기처럼 누르는 즉시 적용되는 설정

## 쓰지 말 때

- 저장 버튼을 눌러야 적용되는 항목 → [체크박스](checkbox.md)
- 두 보기 방식 중 고르기 → [세그먼트](segmented-control.md)

## 움직임

- 손잡이가 `--uno-time-small`로 옮겨 가고 바탕색이 함께 바뀐다
- 적용에 실패하면 원래 자리로 되돌리고 이유를 알린다

## 접근성

- `role="switch"`와 `aria-checked`를 쓰거나 `<input type="checkbox" role="switch">`로 만든다
- 색만으로 켜짐을 알리지 않는다. 손잡이 위치가 함께 달라져야 한다

## 비슷한 것과의 차이

- 스위치는 누르는 즉시 적용되고, 체크박스는 저장하거나 제출할 때 적용된다
