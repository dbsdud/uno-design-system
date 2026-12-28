/** 끌기 계산. 속도는 px/ms이고 아래쪽이 양수다. 규칙: rules/motion.md M11 */

const MIN = 120;
const MAX = 240; // --uno-time-panel
const SLOPE = 4; // --uno-ease-out(0.2, 0.8, …)이 출발할 때의 기울기

/** 끝을 넘은 거리를 점점 뻑뻑하게 줄인다. size를 넘지 않는다 */
export function rubberband(over: number, size: number): number {
  return (over * size * 0.55) / (size + 0.55 * over);
}

/** 뻑뻑하게 줄인 거리를 원래 끈 거리로 되돌린다 */
export function unrubberband(shown: number, size: number): number {
  return (shown * size) / (0.55 * (size - shown));
}

/** 이 속도로 놓으면 더 미끄러져 갈 거리 */
export function project(velocity: number): number {
  return velocity * 499; // 1ms마다 0.2%씩 느려질 때의 합: 0.998 / (1 - 0.998)
}

/** 놓았을 때 닫을지, 남은 거리를 몇 ms에 갈지 정한다. 손가락 속도를 이어받아 출발한다 */
export function release({ offset, velocity, height }: { offset: number; velocity: number; height: number }): { close: boolean; duration: number } {
  const close = offset + project(velocity) > height / 2;
  const distance = close ? height - offset : Math.abs(offset);
  const speed = close === velocity > 0 ? Math.abs(velocity) : 0; // 가는 방향과 다르면 이어받을 속도가 없다
  return { close, duration: speed ? Math.min(MAX, Math.max(MIN, (SLOPE * distance) / speed)) : MAX };
}
