"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import s from "./calendar.module.css";
import { addDays, addMonths, dateProblem, firstWeekday, formatDate, localToday, monthCells, weekday, type DateLimits } from "./dates";

export type CalendarOptions = DateLimits & {
  /** 없으면 기기의 날짜 */
  today?: string;
  locale?: string;
  /** 0은 일요일. 없으면 locale을 따른다 */
  weekStartsOn?: number;
};
type Props = CalendarOptions & {
  /** 고른 날. 기간이면 처음 보여 줄 날 */
  value: string;
  range?: { from: string; to: string };
  /** 나란히 보여 줄 달의 수 */
  months?: 1 | 2;
  onPick: (date: string) => void;
};

const icons = { "이전 해": "M12 6l-6 6 6 6M18 6l-6 6 6 6", "이전 달": "M15 6l-6 6 6 6", "다음 달": "M9 6l6 6-6 6", "다음 해": "M6 6l6 6-6 6M12 6l6 6-6 6" };
const monthOf = (date: string) => date.slice(0, 7);
const monthIndex = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5));
const shift = (month: string, n: number) => monthOf(addMonths(`${month}-01`, n));

/** 열릴 때만 그린다. 서버에서 그리면 오늘 날짜가 기기와 다를 수 있다 */
export function Calendar({ value, range = { from: value, to: value }, months = 1, onPick, today: given, locale = "ko-KR", weekStartsOn = firstWeekday(locale), ...limits }: Props) {
  const { min, max } = limits;
  const [today] = useState(() => given ?? localToday());
  const clamp = (date: string) => (min && date < min ? min : max && date > max ? max : date);
  const [cursor, setCursor] = useState(() => clamp(value || today)); // Tab으로 닿는 하루
  const [first, setFirst] = useState(monthOf(cursor)); // 맨 앞에 보이는 달
  const root = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const last = shift(first, months - 1);

  useEffect(() => {
    if (follow.current) root.current!.querySelector<HTMLElement>("[tabindex='0']")?.focus();
    follow.current = false;
  }, [cursor]);

  const onKeyDown = (e: KeyboardEvent) => {
    const column = (weekday(cursor) - weekStartsOn + 7) % 7;
    const page = e.shiftKey ? 12 : 1;
    const next = {
      ArrowLeft: () => addDays(cursor, -1), ArrowRight: () => addDays(cursor, 1), ArrowUp: () => addDays(cursor, -7), ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -column), End: () => addDays(cursor, 6 - column),
      PageUp: () => addMonths(cursor, -page), PageDown: () => addMonths(cursor, page),
    }[e.key];
    if (!next) return;
    e.preventDefault();
    const to = clamp(next());
    if (to === cursor) return;
    follow.current = true;
    setCursor(to);
    if (monthOf(to) < first) setFirst(monthOf(to));
    else if (monthOf(to) > last) setFirst(shift(monthOf(to), 1 - months));
  };

  const turn = (name: keyof typeof icons, n: number) => {
    // 한 해를 건너뛰어 범위를 벗어나면 고를 수 있는 끝 달까지 간다
    let to = shift(first, n);
    if (n < 0 && min && to < monthOf(min)) to = first < monthOf(min) ? first : monthOf(min);
    if (n > 0 && max && shift(to, months - 1) > monthOf(max)) to = last >= monthOf(max) ? first : shift(monthOf(max), 1 - months);
    const stuck = to === first;
    const go = () => {
      setFirst(to);
      setCursor(clamp(addMonths(cursor, monthIndex(to) - monthIndex(first))));
    };
    return (
      <button type="button" aria-label={name} aria-disabled={stuck || undefined} onClick={() => { if (!stuck) go(); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>
      </button>
    );
  };

  const pages = Array.from({ length: months }, (_, i) => shift(first, i));
  const title = (month: string) => formatDate(`${month}-01`, locale, { year: "numeric", month: "long" });
  return (
    <div ref={root} className={s.calendar} data-months={months}>
      <div className={s.header}>
        {turn("이전 해", -12)}
        {turn("이전 달", -1)}
        {pages.map((month, i) => <span key={i} aria-live="polite">{title(month)}</span>)}
        {turn("다음 달", 1)}
        {turn("다음 해", 12)}
      </div>
      <div className={s.pages} onKeyDown={onKeyDown}>
        {pages.map((month, page) => {
          const cells = monthCells(month, weekStartsOn);
          return (
            <div key={page} role="grid" aria-label={title(month)} className={s.grid}>
              <div role="row">
                {Array.from({ length: 7 }, (_, i) => {
                  const sample = addDays("2023-01-01", weekStartsOn + i); // 일요일
                  return <span key={i} role="columnheader" aria-label={formatDate(sample, locale, { weekday: "long" })}>{formatDate(sample, locale, { weekday: "short" })}</span>;
                })}
              </div>
              {[0, 1, 2, 3, 4, 5].map((week) => (
                <div key={week} role="row">
                  {cells.slice(week * 7, week * 7 + 7).map((date, i) => {
                    if (!date) return <span key={i} role="gridcell" />;
                    const blocked = dateProblem(date, limits) !== null;
                    const [starts, ends] = [date === range.from, date === range.to];
                    const inside = range.to !== "" && date >= range.from && date <= range.to;
                    return (
                      <button
                        key={i}
                        type="button"
                        role="gridcell"
                        tabIndex={date === cursor ? 0 : -1}
                        aria-label={formatDate(date, locale, { dateStyle: "full" })}
                        aria-selected={starts || ends || inside}
                        aria-current={date === today ? "date" : undefined}
                        aria-disabled={blocked || undefined}
                        data-edge={starts || ends ? "" : undefined}
                        data-band={inside && range.from !== range.to ? (starts ? "start" : ends ? "end" : "middle") : undefined}
                        onClick={() => { if (!blocked) onPick(date); }}
                      >
                        {Number(date.slice(8))}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
