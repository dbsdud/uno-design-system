"use client";
import { useState } from "react";
import { Calendar, type CalendarOptions } from "./calendar";
import { useCalendarPopup } from "./calendar-popup";
import { Chip } from "./chip";
import { DateInput } from "./date-input";
import s from "./date-range-picker.module.css";
import { countDays, rangeProblem, type RangeLimits } from "./dates";

/** 없으면 둘 다 "" */
export type DateRange = { from: string; to: string };
type Props = CalendarOptions & RangeLimits & {
  label: string;
  value: DateRange;
  /** 시작과 끝이 모두 정해졌거나 모두 비었을 때만 부른다 */
  onChange: (value: DateRange) => void;
  presets?: (DateRange & { label: string })[];
  fromLabel?: string;
  toLabel?: string;
  hint?: string;
  error?: string;
  /** 양식에는 `이름-from`, `이름-to`로 들어간다 */
  name?: string;
  disabled?: boolean;
};

/** 받침에 맞춰 을, 를을 붙인다 */
const object = (word: string) => word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 === 0 ? "를" : "을");
const same = (a: DateRange, b: DateRange) => a.from === b.from && a.to === b.to;

export function DateRangePicker({ label, value, onChange, presets = [], fromLabel = "시작일", toLabel = "종료일", hint, error, name, disabled, minDays, maxDays, blockDisabledInside, ...options }: Props) {
  const limits = { ...options, minDays, maxDays, blockDisabledInside };
  // 아직 기간이 되지 못한 두 칸. 쓰는 쪽이 값을 바꾸면 버린다
  const [draft, setDraft] = useState<{ range: DateRange; over: DateRange } | null>(null);
  const [picking, setPicking] = useState({ start: "", end: false, problem: "" }); // 달력에서 고르는 중. start는 먼저 고른 날, end는 종료일만 고르는지
  const [refused, setRefused] = useState(""); // 칩을 쓸 수 없는 이유
  const shown = draft && same(draft.over, value) ? draft.range : value;
  const whole = shown.from !== "" && shown.to !== "";
  const problem = whole ? rangeProblem(shown.from, shown.to, limits) : null;
  const summary = whole && !problem ? `${shown.from} ~ ${shown.to}, ${countDays(shown.from, shown.to)}일` : "";

  const popup = useCalendarPopup(label, () => setPicking({ start: "", end: false, problem: "" }));

  /** 기간이 되면 내보내고, 아니면 화면에만 둔다 */
  const propose = (range: DateRange) => {
    setRefused("");
    const ready = range.from && range.to ? !rangeProblem(range.from, range.to, limits) : !range.from && !range.to;
    setDraft(ready ? null : { range, over: value });
    if (ready && !same(range, value)) onChange(range);
  };

  const pick = (date: string) => {
    if (!picking.start) return setPicking({ ...picking, start: date, problem: "" });
    const [from, to] = !picking.end && date < picking.start ? [date, picking.start] : [picking.start, date];
    const wrong = rangeProblem(from, to, limits);
    if (wrong) return setPicking({ ...picking, problem: wrong });
    propose({ from, to });
    popup.close();
  };

  const next = !picking.start ? `${object(fromLabel)} 고르세요` : `${fromLabel} ${picking.start}. ${object(toLabel)} 고르세요`;
  const calendar = (
    <>
      <Calendar key={popup.key} {...options} months={popup.wide ? 2 : 1} value={picking.end ? shown.to || shown.from : shown.from} range={picking.start && !picking.end ? { from: picking.start, to: "" } : shown} onPick={pick} />
      <p role="status" className={s.guide} data-problem={picking.problem ? "" : undefined}>{picking.problem ? `${picking.problem}. ${next}` : next}</p>
    </>
  );
  const open = (name: string, end: boolean) =>
    popup.button(`${name} 달력 열기${summary && `, ${summary}`}`, disabled, () => setPicking({ start: end ? shown.from : "", end: end && shown.from !== "", problem: "" }));

  const note = problem || refused || error;
  return (
    <div {...popup.root}>
      <fieldset className={s.group} disabled={disabled}>
        <legend>{label}</legend>
        {presets.length > 0 && (
          <div className={s.chips} role="group" aria-label={`${label} 빠른 선택`}>
            {presets.map(({ label: text, from, to }) => (
              <Chip
                key={text}
                pressed={same(shown, { from, to })}
                onClick={() => {
                  const wrong = rangeProblem(from, to, limits);
                  if (wrong) setRefused(`${text}: ${wrong}`);
                  else propose({ from, to });
                }}
              >
                {text}
              </Chip>
            ))}
          </div>
        )}
        <div className={s.fields}>
          <DateInput label={fromLabel} value={shown.from} onChange={(from) => propose({ from, to: shown.to })} limits={options} disabled={disabled} end={open(fromLabel, false)} />
          <DateInput label={toLabel} value={shown.to} onChange={(to) => propose({ from: shown.from, to })} limits={options} disabled={disabled} end={open(toLabel, true)} />
        </div>
        {popup.inline(calendar)}
        <p role="status" className={note ? s.error : s.note}>{note || summary || hint}</p>
      </fieldset>
      {name && <><input type="hidden" name={`${name}-from`} value={value.from} /><input type="hidden" name={`${name}-to`} value={value.to} /></>}
      {popup.layer(calendar)}
    </div>
  );
}
