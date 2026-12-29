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
type Props = CalendarOptions & { value: string; onPick: (date: string) => void };

const icons = { "이전 해": "M12 6l-6 6 6 6M18 6l-6 6 6 6", "이전 달": "M15 6l-6 6 6 6", "다음 달": "M9 6l6 6-6 6", "다음 해": "M6 6l6 6-6 6M12 6l6 6-6 6" };

/** 열릴 때만 그린다. 서버에서 그리면 오늘 날짜가 기기와 다를 수 있다 */
export function Calendar({ value, onPick, today: given, locale = "ko-KR", weekStartsOn = firstWeekday(locale), ...limits }: Props) {
  const { min, max } = limits;
  const [today] = useState(() => given ?? localToday());
  const clamp = (date: string) => (min && date < min ? min : max && date > max ? max : date);
  const [cursor, setCursor] = useState(() => clamp(value || today)); // Tab으로 닿는 하루. 이 날의 달을 보여 준다
  const grid = useRef<HTMLDivElement>(null);
  const follow = useRef(false);
  const month = cursor.slice(0, 7);

  useEffect(() => {
    if (follow.current) grid.current!.querySelector<HTMLElement>("[tabindex='0']")?.focus();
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
  };

  const turn = (name: keyof typeof icons, months: number) => {
    const to = clamp(addMonths(cursor, months)); // 한 해를 건너뛰어 범위를 벗어나면 고를 수 있는 끝 달까지 간다
    const stuck = to.slice(0, 7) === month;
    return (
      <button type="button" aria-label={name} aria-disabled={stuck || undefined} onClick={() => { if (!stuck) setCursor(to); }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>
      </button>
    );
  };

  const cells = monthCells(month, weekStartsOn);
  const title = formatDate(`${month}-01`, locale, { year: "numeric", month: "long" });
  return (
    <div className={s.calendar}>
      <div className={s.header}>
        {turn("이전 해", -12)}
        {turn("이전 달", -1)}
        <span aria-live="polite">{title}</span>
        {turn("다음 달", 1)}
        {turn("다음 해", 12)}
      </div>
      <div ref={grid} role="grid" aria-label={title} className={s.grid} onKeyDown={onKeyDown}>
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
              return (
                <button
                  key={i}
                  type="button"
                  role="gridcell"
                  tabIndex={date === cursor ? 0 : -1}
                  aria-label={formatDate(date, locale, { dateStyle: "full" })}
                  aria-selected={date === value}
                  aria-current={date === today ? "date" : undefined}
                  aria-disabled={blocked || undefined}
                  onClick={() => { if (!blocked) onPick(date); }}
                >
                  {Number(date.slice(8))}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
