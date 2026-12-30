/** 내리는 중이고 막대 높이보다 더 내려왔으면 숨긴다 */
export const hides = (top: number, last: number, height: number) => top > last && top > height;

/** 고정 헤더를 내리면 숨기고 올리면 보인다. 모양과 움직임은 base.css의 .sticky가 맡는다. 돌려준 함수로 그만둔다 */
export function hideOnScroll(bar: HTMLElement, box: HTMLElement): () => void {
  const stop = new AbortController();
  let last = box.scrollTop;
  const move = () => {
    const top = Math.min(box.scrollTop, box.scrollHeight - box.clientHeight); // 아이폰에서 끝을 넘겨 튕길 때 나타나지 않게 한다
    if (top !== last) bar.toggleAttribute("data-away", hides(top, last, bar.offsetHeight));
    last = top;
  };
  (box === document.documentElement ? document : box).addEventListener("scroll", move, { passive: true, signal: stop.signal });
  // 글자를 키우면 막대가 높아지므로 잴 때마다 맞춘다. 4px은 초점 테두리의 자리다
  const size = new ResizeObserver(() => { box.style.scrollPaddingTop = `${bar.offsetHeight + 4}px`; });
  size.observe(bar);
  return () => { stop.abort(); size.disconnect(); };
}
