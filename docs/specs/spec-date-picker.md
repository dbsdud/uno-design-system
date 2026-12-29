# Spec: 달력과 날짜 선택 (이슈 #34)

인수 기준과 결정 근거는 이슈 #34에 있다. 여기에는 부품의 계약만 적는다.

## `dates.ts` (순수 함수)
- 날짜는 시간대가 없는 `"YYYY-MM-DD"` 글자다. 글자 순서가 날짜 순서와 같아 그대로 견준다
- `parseDate(text): string | null`, `addDays(date, n)`, `addMonths(date, n)`, `monthCells(month, weekStartsOn): (string | null)[]`(항상 42칸, 다른 달은 null)
- `dateProblem(date, limits): string | null`: 고를 수 없는 이유와 고치는 방법

## `Calendar`
- `value, onPick, min, max, isDisabled, today, locale, weekStartsOn`
- 열릴 때만 그린다. `today`가 없으면 그때의 기기 날짜를 쓰므로 서버와 브라우저의 시간대가 달라도 어긋나지 않는다

## `DatePicker`
- `label, value, onChange, hint, error, name, disabled`와 `Calendar`의 나머지 속성
- 값이 없으면 `""`이다

| Given | When | Then |
|---|---|---|
| 쓴 글이 날짜로 읽힘 | 칸을 벗어나거나 Enter | `onChange(날짜)`, 칸은 `2026-12-29` 모양 |
| 없는 날짜, 고를 수 없는 날짜 | 칸을 벗어나거나 Enter | 쓴 글과 이유가 보이고 `onChange("")`. 앞의 날짜가 모르게 저장되지 않는다 |
| 처음부터 범위 밖 | | 값과 이유가 보이고 `onChange`를 부르지 않음 |
| 빈 칸 | 칸을 벗어남 | `onChange("")`, 오류 없음 |

| 화면 | 달력이 열리는 곳 |
|---|---|
| 640px 이상 | 칸 아래 팝오버 |
| 640px 미만 | 바텀 시트 |
| 640px 미만의 창 안 | 칸 아래에 펼침(C7) |

## 정한 것
- 칸의 글은 언어와 상관없이 `2026-12-29` 모양이다. `03/04`처럼 나라마다 달리 읽히는 모양을 직접 쓰게 하지 않는다. 달력의 제목, 요일, 읽어 주는 이름은 `locale`을 따른다
- 먼 날짜는 이전 해·다음 해 버튼으로 간다
- 6주를 그리되 다른 달의 날은 비워 둔다. 흐린 날은 못 고르는 날 하나만 뜻하게 한다
