const GAP = 4;
const EDGE = 8;

/** 떠 있는 요소를 버튼 옆에 둔다. 아래가 좁으면 위로, 오른쪽이 좁으면 버튼의 오른쪽 끝에 맞춘다. 보이는 상태에서 부른다 */
export function place(anchor: HTMLElement, popup: HTMLElement) {
  const a = anchor.getBoundingClientRect();
  const [w, h] = [popup.offsetWidth, popup.offsetHeight]; // 커지는 중이어도 다 커진 크기로 계산한다
  const [vw, vh] = [document.documentElement.clientWidth, window.innerHeight];
  const right = a.left + w > vw - EDGE;
  const above = a.bottom + GAP + h > vh - EDGE && a.top - GAP - h >= EDGE;
  const clamp = (value: number, max: number) => Math.max(EDGE, Math.min(value, max - EDGE));
  popup.style.left = `${clamp(right ? a.right - w : a.left, vw - w)}px`;
  popup.style.top = `${clamp(above ? a.top - GAP - h : a.bottom + GAP, vh - h)}px`;
  popup.style.transformOrigin = `${above ? "bottom" : "top"} ${right ? "right" : "left"}`;
}

/** 화면이 스크롤되거나 크기가 바뀌면 버튼에서 떨어지므로 닫는다. 떠 있는 요소 안의 스크롤은 그대로 둔다. 돌려준 함수로 그만둔다 */
export function closeOnMove(popup: HTMLElement): () => void {
  const stop = new AbortController();
  const close = (e: Event) => { if (e.type === "resize" || !popup.contains(e.target as Node)) popup.hidePopover(); };
  window.addEventListener("scroll", close, { capture: true, signal: stop.signal });
  window.addEventListener("resize", close, { signal: stop.signal });
  return () => stop.abort();
}
