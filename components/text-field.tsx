"use client";
import { useId, type InputHTMLAttributes } from "react";
import s from "./text-field.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  /** 무엇이 잘못됐고 어떻게 고치는지 적는다. 있으면 hint 대신 보인다 */
  error?: string;
};

export function TextField({ label, hint, error, className = "", ...rest }: Props) {
  const auto = useId();
  const id = rest.id ?? auto;
  const note = error || hint;
  return (
    <div className={`${s.field} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <input {...rest} id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} />
      <p id={`${id}-note`} className={error ? s.error : s.hint} aria-live="polite">{note}</p>
    </div>
  );
}
