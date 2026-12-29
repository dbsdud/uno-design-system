"use client";
import { Calendar, type CalendarOptions } from "./calendar";
import { useCalendarPopup } from "./calendar-popup";
import { DateInput } from "./date-input";
import { formatDate } from "./dates";

type Props = CalendarOptions & {
  label: string;
  /** "YYYY-MM-DD". 없으면 "" */
  value: string;
  /** 틀린 날짜를 직접 쓰면 ""을 준다 */
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  name?: string;
  disabled?: boolean;
};

export function DatePicker({ label, value, onChange, hint, error, name, disabled, ...options }: Props) {
  const popup = useCalendarPopup(label);
  const calendar = <Calendar key={popup.key} {...options} value={value} onPick={(date) => { if (date !== value) onChange(date); popup.close(); }} />;
  const spoken = value && `, ${formatDate(value, options.locale ?? "ko-KR", { dateStyle: "full" })}`;
  return (
    <div {...popup.root}>
      <DateInput label={label} value={value} onChange={onChange} limits={options} hint={hint} error={error} disabled={disabled} end={popup.button(`${label} 달력 열기${spoken}`, disabled)} below={popup.inline(calendar)} />
      {name && <input type="hidden" name={name} value={value} />}
      {popup.layer(calendar)}
    </div>
  );
}
