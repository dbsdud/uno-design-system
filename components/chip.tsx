import type { ButtonHTMLAttributes } from "react";
import s from "./chip.module.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  children: string;
  /** 고르고 푸는 칩이면 준다 */
  pressed?: boolean;
  /** 누르면 없어지는 칩. 지우기 그림이 붙는다 */
  removable?: boolean;
};

export function Chip({ children, pressed, removable = false, className = "", ...rest }: Props) {
  return (
    <button type="button" aria-label={removable ? `${children} 지우기` : undefined} {...rest} aria-pressed={pressed} className={`${s.chip} ${className}`}>
      {children}
      {removable && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>}
    </button>
  );
}
