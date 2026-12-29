# bloghub 대응표

Svelte 5, Tailwind v4, shadcn-svelte를 쓴다. 기존 부품의 코드는 뼈대로만 쓰고 모양과 동작은 이 저장소에 맞춘다.

## 덮어쓰는 값

`tokens/uno.css`를 불러온 뒤 이 값을 덮어쓴다. 어두운 화면은 `.dark`로 켜므로 `color-scheme`도 함께 바꿔야 `light-dark()`가 따라온다.

```css
:root {
  --uno-hue: 150;
  --uno-tint: 0.012;
  --uno-bg: light-dark(oklch(1 0 0), oklch(0.17 var(--uno-tint) var(--uno-hue)));
  --uno-brand: oklch(0.725 0.201 149.546);
  --uno-on-brand: oklch(0.2 0.02 150);
  --uno-brand-text: light-dark(oklch(0.48 0.13 150), oklch(0.78 0.18 150));
  color-scheme: light;
}
.dark { color-scheme: dark; }
```

## 변수 대응

`src/app.css`의 shadcn 변수가 `--uno-*`를 가리키게 한다. 변수 이름은 부품이 쓰고 있으므로 바꾸지 않는다.

| shadcn 변수 | 가리킬 값 |
|---|---|
| `--background` | `--uno-bg` |
| `--foreground`, `--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--accent-foreground` | `--uno-text` |
| `--card`, `--popover` | `--uno-surface` |
| `--primary` | `--uno-brand` |
| `--primary-foreground` | `--uno-on-brand` |
| `--secondary`, `--muted`, `--accent` | `color-mix(in oklab, var(--uno-line) 40%, var(--uno-surface))` |
| `--muted-foreground` | `--uno-text-muted` |
| `--destructive` | `--uno-danger` |
| `--border` | `--uno-line` |
| `--input` | `--uno-control-line` |
| `--ring` | `--uno-brand-text` |
| `--sidebar` | `--uno-surface` |
| `--sidebar-foreground`, `--sidebar-accent-foreground` | `--uno-text` |
| `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-ring` | 본문의 `--primary`, `--primary-foreground`, `--ring`과 같게 |
| `--sidebar-accent` | `--accent`와 같게 |
| `--sidebar-border` | `--uno-line` |
| `--radius` | `--uno-radius-md` |

- 여기서 `--accent`는 마우스를 올렸을 때의 연한 바탕이다. jansky의 `--accent`는 강조색이라 뜻이 다르다
- 등급 색(`--grade-*`)과 차트 색(`--chart-*`)은 자료를 나타내는 색이라 이 표에서 다루지 않는다

## 맞춰야 할 점

- 초록 바탕의 흰 글자는 대비가 2.25:1이라 `rules/basics.md` B1에 못 미친다. `--uno-on-brand`로 바꾸면 8:1이다
- 흰 바탕의 초록 글자도 같은 이유로 `--uno-brand-text`를 쓴다
- `CLAUDE.md`의 "이모지 아이코닉" 지침(이모지를 섹션 아이콘으로 활용)은 `rules/choosing.md` C6과 어긋난다. 이 저장소를 따르라는 문구로 바꾼다

## 승인된 예외

- 밝은 화면의 바탕은 흰색이다. 기준대로 하면 화면 전체에 연한 초록이 깔려 눈에 띄고, 흰 바탕에서 초록 버튼이 더 잘 보인다 (2026-12-29)
