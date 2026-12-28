"use client";
import { useId, type SelectHTMLAttributes } from "react";
import s from "./select.module.css";

type Props = SelectHTMLAttributes<HTMLSelectElement> & { label: string };

/** 답은 `<option>`으로 넣는다. 여는 화면과 키보드 동작은 브라우저 기본을 그대로 쓴다 */
export function Select({ label, className = "", children, ...rest }: Props) {
  const auto = useId();
  const id = rest.id ?? auto;
  return (
    <div className={`${s.field} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <span className={s.box}>
        <select {...rest} id={id}>{children}</select>
      </span>
    </div>
  );
}
