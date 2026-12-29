"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { BottomSheet } from "./bottom-sheet";
import s from "./calendar-popup.module.css";
import { closeOnMove, place } from "./place";

/** 달력을 여는 버튼과 달력이 놓일 자리. 넓은 화면은 팝오버, 휴대폰은 바텀 시트, 휴대폰의 창 안에서는 칸 아래다 */
export function useCalendarPopup(title: string, onClosed?: () => void) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<{ mode: "popover" | "sheet" | "inline"; key: number; by: string }>({ mode: "popover", key: 0, by: "" }); // 닫히는 동안에도 내용이 남도록 open과 나눈다
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const wasOpen = useRef(false);

  const closed = () => { setOpen(false); onClosed?.(); };
  const show = (button: HTMLButtonElement, by: string) => {
    trigger.current = button;
    const narrow = window.matchMedia("(max-width: 639px)").matches;
    setView({ mode: !narrow ? "popover" : button.closest("dialog") ? "inline" : "sheet", key: view.key + 1, by }); // 창 위에 창을 겹치지 않는다
    button.focus({ preventScroll: true }); // Safari는 눌러도 초점을 주지 않아 돌아올 자리를 잃는다
    setOpen(true);
  };
  const close = () => {
    closed();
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

  const button = (name: string, disabled?: boolean, onOpen?: () => void) => (
    <button
      type="button"
      className={s.trigger}
      disabled={disabled}
      aria-label={name}
      aria-haspopup="dialog"
      aria-expanded={open && view.by === name}
      // 누르는 순간 브라우저가 먼저 닫으므로, 이 버튼으로 열려 있었는지 기억해 다시 열지 않는다
      onPointerDown={(e) => { wasOpen.current = open && trigger.current === e.currentTarget; }}
      onClick={(e) => {
        if (wasOpen.current || (open && trigger.current === e.currentTarget)) close();
        else {
          onOpen?.();
          show(e.currentTarget, name);
        }
        wasOpen.current = false;
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10.500h16M8 3.500V8M16 3.500V8" /></svg>
    </button>
  );

  return {
    button,
    close,
    /** 열 때마다 바뀐다. 달력의 key로 써서 처음 모습으로 되돌린다 */
    key: view.key,
    wide: view.mode === "popover",
    root: {
      ref: root,
      onKeyDown: (e: KeyboardEvent) => {
        if (e.key !== "Escape" || !open) return;
        e.preventDefault();
        e.stopPropagation(); // 모달 안에서 열었으면 달력만 닫는다
        close();
      },
    },
    /** 칸 아래에 펼칠 때만 내용이 있다 */
    inline: (content: ReactNode) => view.mode === "inline" && open && <div className={s.inline}>{content}</div>,
    layer: (content: ReactNode) => (
      <>
        <div
          ref={popup}
          popover="auto"
          role="dialog"
          aria-label={`${title} 달력`}
          className={s.popup}
          onToggle={(e) => {
            if (e.newState !== "closed") return;
            closed();
            if (document.activeElement === document.body) trigger.current?.focus({ preventScroll: true }); // 바깥의 빈 곳을 눌러 닫았을 때
          }}
          onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.hidePopover(); }}
        >
          {view.mode === "popover" && view.key > 0 && content}
        </div>
        {view.mode === "sheet" && <BottomSheet open={open} onClose={closed} title={title}>{content}</BottomSheet>}
      </>
    ),
  };
}
