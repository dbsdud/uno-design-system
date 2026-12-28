"use client";
import { useId, useState, type CSSProperties, type InputHTMLAttributes } from "react";
import s from "./slider.module.css";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue"> & {
  label: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  /** 보여 줄 값의 모양. 예: (v) => `${v}%` */
  format?: (value: number) => string;
};

export function Slider({ label, value, defaultValue, min = 0, max = 100, format = String, onChange, className = "", ...rest }: Props) {
  const auto = useId();
  const id = rest.id ?? auto;
  const [own, setOwn] = useState(defaultValue ?? min);
  const now = value ?? own;
  const at = max > min ? Math.min(1, Math.max(0, (now - min) / (max - min))) : 0;
  return (
    <div className={`${s.field} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{format(now)}</output>
      <input
        {...rest}
        id={id}
        type="range"
        min={min}
        max={max}
        value={now}
        aria-valuetext={format(now)}
        style={{ ...rest.style, "--at": at } as CSSProperties}
        onChange={(e) => {
          setOwn(e.target.valueAsNumber);
          onChange?.(e);
        }}
      />
    </div>
  );
}
