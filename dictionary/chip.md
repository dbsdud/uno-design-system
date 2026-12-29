---
name: 칩
en: Chip
aliases: [필터 칩]
looks: 모서리가 둥근 작은 알약 모양의 누를 수 있는 단어
group: 입력·선택
---
## 쓸 때

- 여행, 맛집, 숙소처럼 짧은 조건을 눌러 걸러 낼 때
- 고른 조건을 보여 주고 하나씩 지우게 할 때
- 자주 쓰는 답을 눌러 칸을 채울 때 → 칸과 묶은 [추천 입력](suggested-input.md)을 쓴다

## 쓰지 말 때

- 상태나 개수를 보여 주기만 할 때 → [알림 배지](notification-badge.md)나 [라이브 배지](live-badge.md)
- 화면의 주요 행동 → [버튼](button.md)

## 움직임

- 고르면 바탕색이 `--uno-time-press`로 바뀐다
- 지우면 남은 칩이 `--uno-time-small`로 빈자리를 채운다

## 접근성

- 고른 상태를 `aria-pressed`로 알린다
- 보이는 크기가 작아도 누르는 영역은 `--uno-touch` 이상으로 둔다

## 비슷한 것과의 차이

- 누를 수 있으면 칩, 보여 주기만 하면 배지다. 배지를 칩처럼 생기게 만들면 눌러 보게 된다

## 모양

- 고른 칩은 글자와 테두리를 `--uno-brand-text`, 바탕을 `--uno-selected`로 칠한다. 다른 요소도 같은 규칙을 쓴다([C10](../rules/choosing.md))
