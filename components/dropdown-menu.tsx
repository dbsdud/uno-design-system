"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "./button";
import s from "./dropdown-menu.module.css";
import { place } from "./place";

type Item = {
  label: string;
  onSelect: () => void;
  /** 삭제처럼 위험한 일. 맨 아래에 둔다 */
  danger?: boolean;
  disabled?: boolean;
};
type Props = { label: ReactNode; items: Item[]; /** 버튼에 글자가 없을 때의 이름 */ "aria-label"?: string };

export function DropdownMenu({ label, items, ...rest }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const trigger = () => button.current!.querySelector("button")!;
  const options = () => [...menu.current!.querySelectorAll<HTMLElement>("[role=menuitem]")];

  const show = (at: 0 | -1 = 0) => {
    menu.current!.showPopover();
    place(trigger(), menu.current!);
    options().at(at)?.focus({ preventScroll: true });
  };
  const hide = () => {
    menu.current!.hidePopover();
    trigger().focus({ preventScroll: true });
  };

  // 화면이 스크롤되면 버튼에서 떨어지므로 닫는다. 메뉴 안의 스크롤은 그대로 둔다
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (!menu.current!.contains(e.target as Node | null)) menu.current!.hidePopover(); };
    const resize = () => menu.current!.hidePopover();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", resize);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    const all = options();
    const now = all.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: (now + 1) % all.length, ArrowUp: (now - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      all[next]!.focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      e.stopPropagation(); // 모달 안에서 열었으면 메뉴만 닫는다
      hide();
    }
  };

  return (
    <>
      <span ref={button} className={s.anchor}>
        <Button
          {...rest}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          // 누르는 순간 브라우저가 먼저 닫으므로, 열려 있었는지 기억해 다시 열지 않는다
          onPointerDown={() => { wasOpen.current = menu.current!.matches(":popover-open"); }}
          onClick={() => {
            if (wasOpen.current) menu.current!.hidePopover();
            else show();
            wasOpen.current = false;
          }}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            show(e.key === "ArrowDown" ? 0 : -1);
          }}
        >
          {label}
        </Button>
      </span>
      <div ref={menu} id={id} popover="auto" role="menu" aria-label={rest["aria-label"] ?? (typeof label === "string" ? label : undefined)} className={s.menu} onKeyDown={onKeyDown} onToggle={(e) => setOpen(e.newState === "open")}>
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabled}
            data-danger={item.danger || undefined}
            onClick={() => {
              if (item.disabled) return;
              hide();
              item.onSelect();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
