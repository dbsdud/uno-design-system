import type { CSSProperties } from "react";
import s from "./skeleton.module.css";

type Props = { width?: CSSProperties["width"]; height?: CSSProperties["height"]; radius?: "sm" | "md" | "lg" | "full" };

/** 들어올 내용과 같은 크기로 둔다. 감싸는 영역에 aria-busy="true"를 붙인다 */
export function Skeleton({ width = "100%", height = "1em", radius = "sm" }: Props) {
  return <span className={s.skeleton} aria-hidden="true" style={{ width, height, borderRadius: `var(--uno-radius-${radius})` }} />;
}
