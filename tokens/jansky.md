# jansky 대응표

`web/`은 Next.js와 React이고 일반 CSS를 쓴다. `api/admin.html`은 별도 HTML이라 첫 판에서 다루지 않는다.

## 덮어쓰는 값

`tokens/uno.css`를 불러온 뒤 이 값을 덮어쓴다. 어두운 화면만 있으므로 `color-scheme`을 고정한다.

```css
:root {
  --uno-hue: 262;
  --uno-tint: 0.03;
  --uno-brand: oklch(0.8 0.1 250);
  --uno-on-brand: oklch(0.2 0.03 262);
  --uno-brand-text: light-dark(oklch(0.5 0.13 250), oklch(0.8 0.1 250));
  color-scheme: dark;
}
```

## 변수 대응

`web/app/globals.css`의 변수를 다음 값으로 옮긴다.

| jansky 변수 | 옮길 값 |
|---|---|
| `--ground` | `--uno-bg` |
| `--panel` | `--uno-surface` |
| `--line` | `--uno-line` |
| `--ink` | `--uno-text` |
| `--muted` | `--uno-text-muted` |
| `--accent` | 글자와 테두리는 `--uno-brand-text`, 채운 바탕은 `--uno-brand` |
| `--breaking` | `--uno-danger` |

- 여기서 `--accent`는 강조색이다. bloghub의 `--accent`는 연한 바탕이라 뜻이 다르다
- 상승·하락 색(`--up`, `--down`, `--flat`)과 띠의 반투명 바탕(`--*-bg`)은 자료와 지도 위 표시를 위한 색이라 유지한다. 단 `rules/basics.md` B1과 B5는 지켜야 한다

## 영역별 크기

| 영역 | 크기 |
|---|---|
| 하단 바, 속보 띠, 증시 띠 | compact: `data-density="compact"` |
| 지역 창, 라이브 창 | 보통 |

하단 바의 `min-height: 40px`와 `44px`, 직접 적은 여백은 `--uno-control-*`로 바꾼다. 띠의 높이(`--band-h`)는 그대로 둔다.

너비 639px 이하에서는 다음을 따른다.

- 터치 화면의 기준을 적용한다. S10의 `(pointer: coarse)` 조건에 `(max-width: 639px)`를 더하고, 하단 바의 `--uno-control-height`도 36px로 정한다
- 360px에서 버튼 6개가 로고 옆 한 줄에 들어가야 하므로 좌우 여백은 4px, 글자는 `--uno-size-xs`를 유지한다
- 하단 바의 줄 사이는 `--uno-space-2`로 띄운다

## 맞춰야 할 점

- 글자 크기가 10px, 11px인 곳은 `rules/basics.md` B7에 따라 `--uno-size-xs` 이상으로 올린다
- 글꼴이 `system-ui`로 시작한다. `--uno-font`로 바꾼다
- 모서리가 3px부터 12px까지 여러 값이다. `--uno-radius-*` 가운데 하나로 맞춘다

## 승인된 예외

- 속보 띠와 속보 펄스는 함께 움직여도 된다(`rules/motion.md` M8). 같은 속보를 가리키기 때문이다. 속보가 떠 있는 동안 관계선 화살촉 흐름과 라이브 점 깜빡임은 멈춘다 (사용자 결정, 2026-12-28)
