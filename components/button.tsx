"use client";
import type { ButtonHTMLAttributes } from "react";
import s from "./button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** primary는 한 영역에 하나만 쓴다 */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** 처리 중에는 크기를 그대로 두고 다시 눌러도 실행하지 않는다 */
  loading?: boolean;
  loadingLabel?: string;
};

export function Button({ variant = "secondary", loading = false, loadingLabel = "처리하는 중", type = "button", className = "", children, onClick, ...rest }: Props) {
  return (
    <button
      {...rest}
      type={type}
      className={`${s.button} ${s[variant]} ${className}`}
      aria-disabled={loading || rest["aria-disabled"]}
      data-loading={loading || undefined}
      aria-label={loading ? loadingLabel : rest["aria-label"]}
      onClick={(e) => {
        if (loading) return e.preventDefault(); // 양식 전송도 막는다
        // Safari는 마우스로 누른 버튼에 초점을 주지 않아, 여기서 연 창을 닫으면 돌아갈 자리가 없다
        if (!e.currentTarget.contains(document.activeElement)) e.currentTarget.focus({ preventScroll: true });
        onClick?.(e);
      }}
    >
      <span className={s.label} data-hidden={loading || undefined}>{children}</span>
      {loading && <span className={s.spinner} aria-hidden="true" />}
    </button>
  );
}
