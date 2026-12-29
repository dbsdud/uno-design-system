"use client";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import s from "./text-field.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  /** 무엇이 잘못됐고 어떻게 고치는지 적는다. 있으면 hint 대신 보인다 */
  error?: string;
  /** 칸과 안내 글 사이에 놓을 것 */
  below?: ReactNode;
};

export function TextField({ label, hint, error, below, className = "", ...rest }: Props) {
  const auto = useId();
  const id = rest.id ?? auto;
  const note = error || hint;
  return (
    <div className={`${s.field} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <input {...rest} id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} />
      {below}
      <p id={`${id}-note`} className={error ? s.error : s.hint} aria-live="polite">{note}</p>
    </div>
  );
}
