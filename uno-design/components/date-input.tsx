"use client";
import { useState, type ReactNode } from "react";
import { dateProblem, parseDate, type DateLimits } from "./dates";
import { TextField } from "./text-field";

type Props = {
  label: string;
  /** "YYYY-MM-DD". 없으면 "" */
  value: string;
  /** 칸을 벗어나거나 Enter를 누를 때 부른다. 틀린 날짜면 ""을 준다 */
  onChange: (value: string) => void;
  limits: DateLimits;
  hint?: string;
  error?: string;
  disabled?: boolean;
  end?: ReactNode;
  below?: ReactNode;
};

/** 날짜를 직접 쓰는 칸. 틀린 글은 고치지 않고 이유와 함께 남긴다 */
export function DateInput({ value, onChange, limits, error, ...rest }: Props) {
  // 날짜가 되기 전의 글. 쓰는 쪽이 값을 바꾸면 버린다
  const [draft, setDraft] = useState<{ text: string; over: string; problem?: string } | null>(null);
  const live = draft?.over === value ? draft : null;
  const problem = live ? live.problem : value ? dateProblem(value, limits) : null;

  const commit = () => {
    if (!live || live.problem) return !live;
    const text = live.text.trim();
    const date = text && parseDate(text);
    const wrong = !text ? null : date ? dateProblem(date, limits) : "없는 날짜예요. 2026-12-29처럼 써 주세요";
    setDraft(wrong ? { text: live.text, over: "", problem: wrong } : null);
    const next = wrong ? "" : date || ""; // 틀린 글을 두고 앞의 날짜가 모르게 저장되지 않게 비운다
    if (next !== value) onChange(next);
    return !wrong;
  };

  return (
    <TextField
      {...rest}
      error={problem || error}
      inputMode="numeric"
      autoComplete="off"
      placeholder="예: 2026-12-29"
      value={live ? live.text : value}
      onChange={(e) => setDraft({ text: e.target.value, over: value })}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter" && !commit()) e.preventDefault(); }}
    />
  );
}
