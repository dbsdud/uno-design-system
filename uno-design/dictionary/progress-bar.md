---
name: 진행 바
en: Progress Bar
aliases: [프로그레스 바]
looks: 왼쪽부터 채워지는 가로줄
group: 기다림·진행
---
## 쓸 때

- 올리기나 내려받기처럼 끝난 정도를 알 수 있을 때
- 10초 넘게 걸리는 일

## 쓰지 말 때

- 정도를 모를 때 → [무한 진행](indeterminate-progress.md). 가짜 숫자로 채우지 않는다
- 몇 단계인지가 중요할 때 → [단계 표시](step-indicator.md)

## 움직임

- 값이 바뀔 때 `--uno-time-panel`로 이어서 채운다. 뒤로 줄어들지 않게 한다

## 접근성

- `<progress>`나 `role="progressbar"`에 현재 값을 넣는다
- "3개 중 2개 올리는 중"처럼 글도 적는다

## 비슷한 것과의 차이

- 정도를 알면 진행 바, 모르면 무한 진행이다
