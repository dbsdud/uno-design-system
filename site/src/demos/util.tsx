import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 토큰에 적힌 시간을 ms로 읽는다. 빌드 도구가 240ms를 .24s로 줄이기도 한다 */
export function ms(name: string): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}
export const ease = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** 바뀌기 전 자리에서 새 자리로 미끄러지게 한다. 움직이는 중에 또 바꾸면 보이던 자리에서 이어진다 */
export function flip(list: HTMLElement, time: string, update: () => void) {
  const before = new Map([...list.children].map((el) => [el, el.getBoundingClientRect()]));
  for (const el of before.keys()) el.getAnimations().forEach((a) => a.cancel());
  flushSync(update);
  if (reduced()) return;
  for (const el of list.children) {
    const [from, to] = [before.get(el), el.getBoundingClientRect()];
    if (!from || (from.x === to.x && from.y === to.y)) continue;
    el.animate({ transform: [`translate(${from.x - to.x}px, ${from.y - to.y}px)`, "none"] }, { duration: ms(time), easing: ease("--uno-ease-in-out") });
  }
}

/** 시간이 걸리는 일을 흉내 낸다. 300ms 안에 끝나면 기다림 표시를 보여 주지 않는다 */
export function useWork(time: number) {
  const [state, setState] = useState<"idle" | "started" | "late" | "done">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const run = () => {
    timers.current.forEach(clearTimeout);
    setState("started");
    timers.current = [setTimeout(() => setState("late"), 300), setTimeout(() => setState("done"), time)];
  };
  return { state, run, late: state === "late", done: state === "done" };
}

const icons = {
  home: "M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4Z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20.500a7.500 7.500 0 0 1 15 0",
  left: "M14.500 6l-6 6 6 6",
  right: "M9.500 6l6 6-6 6",
  heart: "M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.500 2.800c0 6.200-8.500 11.100-8.500 11.100Z",
  bookmark: "M6 4h12v16.500l-6-4.500-6 4.500Z",
  bell: "M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15ZM10 20.500h4",
  star: "M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8Z",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4Z",
  edit: "M4 20h4L19 9l-4-4L4 16Z",
  copy: "M9 9h11v11H9ZM5 15H4V4h11v1",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13",
  close: "M6 6l12 12M18 6 6 18",
  search: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20 20",
  alert: "M12 8v5M12 16.500v.01M12 3.500 2.500 20h19Z",
  down: "M6 9.500l6 6 6-6",
  pause: "M9 6v12M15 6v12",
  play: "M8 5.500v13l10-6.500Z",
  check: "M5 12.500l4.500 4.500L19 7.500",
};
export type IconName = keyof typeof icons;
export const Icon = ({ name, filled = false }: { name: IconName; filled?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
);
