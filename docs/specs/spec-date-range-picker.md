# Spec: 기간 선택 (이슈 #35)

인수 기준과 결정 근거는 이슈 #35에 있다. 달력과 날짜 칸의 계약은 `spec-date-picker.md`를 따른다.

## 나눈 것
- `date-input.tsx`: 날짜를 직접 쓰는 칸 하나. 날짜 선택과 기간 선택이 함께 쓴다
- `calendar-popup.tsx`: 달력을 팝오버, 바텀 시트, 칸 아래 중 어디에 열지 정하고 초점을 돌려준다
- `Calendar`에 `range`와 `months`를 더한다

## `DateRangePicker`
- `label, value: { from, to }, onChange, presets, minDays, maxDays, blockDisabledInside, fromLabel, toLabel, hint, error, name, disabled`와 달력의 나머지 속성
- 값이 없으면 `{ from: "", to: "" }`이다

| Given | When | Then |
|---|---|---|
| 시작일 칸에서 엶 | 두 번 누름 | 앞선 날이 시작. `onChange` 한 번, 닫힘 |
| 시작일이 있고 종료일 칸에서 엶 | 한 번 누름 | 종료일만 바뀜. 시작일보다 앞이면 이유를 알리고 그대로 둠 |
| 시작만 고름 | 닫음 | 원래 기간, `onChange` 없음 |
| 기간이 한도나 못 고르는 날에 걸림 | 달력, 직접 입력, 칩 | 이유를 알리고 `onChange` 없음. 달력에서는 시작일을 유지 |
| 한 칸만 비었거나 틀림 | 칸을 벗어남 | 화면에만 남고 `onChange` 없음 |
| 두 칸을 모두 비움 | 칸을 벗어남 | 빈 기간으로 `onChange` 한 번 |

`rangeProblem(from, to, limits): string | null`, `countDays(from, to): number`(양 끝 포함)는 순수 함수다.
