"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BottomSheet } from "./bottom-sheet";
import { Calendar, type CalendarOptions } from "./calendar";
import s from "./date-picker.module.css";
import { dateProblem, formatDate, parseDate } from "./dates";
import { closeOnMove, place } from "./place";
import { TextField } from "./text-field";

type Props = CalendarOptions & {
  label: string;
  /** "YYYY-MM-DD". 없으면 "" */
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  name?: string;
  disabled?: boolean;
};

export function DatePicker({ label, value, onChange, hint, error, name, disabled, ...options }: Props) {
  // 날짜가 되기 전의 글. 쓰는 쪽이 값을 바꾸면 버린다
  const [draft, setDraft] = useState<{ text: string; over: string; problem?: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ mode: "popover", key: 0 }); // 닫히는 동안에도 내용이 남도록 open과 나눈다
  const popup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const live = draft?.over === value ? draft : null;
  const problem = live ? live.problem : value ? dateProblem(value, options) : null;

  const commit = () => {
    if (!live || live.problem) return !live;
    const text = live.text.trim();
    const date = text && parseDate(text);
    const wrong = !text ? null : date ? dateProblem(date, options) : "없는 날짜예요. 2026-12-29처럼 써 주세요";
    setDraft(wrong ? { text: live.text, over: "", problem: wrong } : null);
    const next = wrong ? "" : date || ""; // 틀린 글을 두고 앞의 날짜가 모르게 저장되지 않게 비운다
    if (next !== value) onChange(next);
    return !wrong;
  };

  const show = () => {
    const narrow = window.matchMedia("(max-width: 639px)").matches;
    setView({ mode: !narrow ? "popover" : trigger.current!.closest("dialog") ? "inline" : "sheet", key: view.key + 1 }); // 창 위에 창을 겹치지 않는다
    trigger.current!.focus({ preventScroll: true }); // Safari는 눌러도 초점을 주지 않아 돌아올 자리를 잃는다
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    if (view.mode === "popover") popup.current!.hidePopover();
    if (view.mode !== "sheet") trigger.current!.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const popover = view.mode === "popover" ? popup.current! : null;
    if (popover && !popover.matches(":popover-open")) {
      popover.showPopover();
      place(trigger.current!.parentElement!, popover);
    }
    root.current!.querySelector<HTMLElement>("[role=gridcell][tabindex='0']")?.focus({ preventScroll: view.mode !== "inline" });
    return popover ? closeOnMove(popover) : undefined;
  }, [open, view]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !open) return;
    e.preventDefault();
    e.stopPropagation(); // 모달 안에서 열었으면 달력만 닫는다
    close();
  };

  const calendar = view.key > 0 && <Calendar key={view.key} {...options} value={value} onPick={(date) => { setDraft(null); if (date !== value) onChange(date); close(); }} />;
  return (
    <div ref={root} className={s.root} onKeyDown={onKeyDown}>
      <TextField
        label={label}
        hint={hint}
        error={problem || error}
        disabled={disabled}
        inputMode="numeric"
        autoComplete="off"
        placeholder="예: 2026-12-29"
        value={live ? live.text : value}
        onChange={(e) => setDraft({ text: e.target.value, over: value })}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter" && !commit()) e.preventDefault(); }}
        end={
          <button
            ref={trigger}
            type="button"
            className={s.trigger}
            disabled={disabled}
            aria-label={`${label} 달력 열기${value ? `, ${formatDate(value, options.locale ?? "ko-KR", { dateStyle: "full" })}` : ""}`}
            aria-haspopup="dialog"
            aria-expanded={open}
            // 누르는 순간 브라우저가 먼저 닫으므로, 열려 있었는지 기억해 다시 열지 않는다
            onPointerDown={() => { wasOpen.current = open; }}
            onClick={() => {
              if (wasOpen.current || open) close();
              else show();
              wasOpen.current = false;
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10.500h16M8 3.500V8M16 3.500V8" /></svg>
          </button>
        }
        below={view.mode === "inline" && open && <div className={s.inline}>{calendar}</div>}
      />
      {name && <input type="hidden" name={name} value={value} />}
      <div
        ref={popup}
        popover="auto"
        role="dialog"
        aria-label={`${label} 달력`}
        className={s.popup}
        onToggle={(e) => {
          if (e.newState !== "closed") return;
          setOpen(false);
          if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true }); // 바깥의 빈 곳을 눌러 닫았을 때
        }}
        onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.hidePopover(); }}
      >
        {view.mode === "popover" && calendar}
      </div>
      {view.mode === "sheet" && <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>{calendar}</BottomSheet>}
    </div>
  );
}
