---
name: 팝오버
en: Popover
aliases: [팝업 카드]
looks: 누른 것 바로 옆에 붙어 뜨는 작은 창
group: 띄우는 창·알림
---
## 쓸 때

- 누른 대상과 관련된 설정이나 짧은 정보를 그 자리에서 보여 줄 때

## 쓰지 말 때

- 이름이나 한 줄 설명만 보여 줄 때 → [툴팁](tooltip.md)
- 실행할 일의 목록 → [드롭다운 메뉴](dropdown-menu.md)
- 휴대폰에서 내용이 길 때 → [바텀 시트](bottom-sheet.md)

## 움직임

- 누른 쪽 모서리에서 `--uno-time-small`로 커지며 나타나고 `--uno-time-small-out`으로 사라진다

## 접근성

- `popover` 속성을 쓰면 바깥을 누르거나 Esc를 눌러 닫을 수 있다
- 여는 버튼에 `popovertarget`으로 연결한다

## 비슷한 것과의 차이

- 이름이나 짧은 설명만이면 툴팁, 안에 누를 것이 있으면 팝오버다
