# Spec: 추천 입력 (이슈 #33)

인수 기준과 결정 근거는 이슈 #33에 있다. 여기에는 부품의 계약만 적는다.

## `Chip`
- `Chip({ pressed?, removable?, children, ...button 속성 })`
- `pressed`를 주면 `aria-pressed`가 붙고 C10의 색으로 바뀐다. `removable`이면 지우기 그림이 붙고 이름이 "○○ 지우기"가 된다

## `TextField`에 더하는 것
- `below?: ReactNode`: 칸과 안내 글 사이에 놓을 것

## `SuggestedInput`
- 공통: `label, hint, error, maxLength, disabled, suggestions: { value, label }[], showSuggestions?: "always" | "focus"`
- 하나: `value: string, onChange(value: string)` / 여러 개: `multiple, value: string[], onChange(value: string[])`
- `value`는 칸에 들어가는 글, `label`은 칩에 적는 짧은 이름이다. 둘이 같아도 된다
- 값은 언제나 쓰는 쪽이 갖는다. 여러 개를 받는 칸에서 쓰다 만 글만 부품이 갖는다

| Given | When | Then |
|---|---|---|
| 하나, 직접 쓴 글이 있음 | 칩을 누름 → 같은 칩을 다시 누름 | 추천 값 → 쓰던 글 |
| 하나, 빈 칸 | 칩을 두 번 누름 | 빈 칸 |
| 여러 개 | Enter, 쉼표, 칸을 떠남 | 앞뒤 빈칸과 중복을 빼고 더함. 추천의 이름이나 값과 같으면 추천 값으로 더함 |
| 여러 개, 한글 조합 중 | Enter | 아무 일도 없음 |
| 여러 개, 쓴 글이 있음 | Enter | 양식을 제출하지 않음. 빈 칸이면 막지 않음 |
| `maxLength`보다 긴 추천 | 칩을 누름 | 값은 그대로, 이유를 보여 줌 |
| 칩을 마우스나 손가락으로 누름 | | 초점이 있던 자리에 그대로 있음 |
| 초점이 있던 칩이 지워짐 | | 초점이 칸으로 감 |

`addValues(current, text, suggestions): string[]`는 화면 없이 시험하는 순수 함수다.
