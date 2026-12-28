"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import s from "./toast.module.css";

type Action = { label: string; onClick: () => void };
type Item = { id: number; message: string; action?: Action };

let current: Item | null = null;
let count = 0;
let dismissed = 0; // 다시 붙은 Toaster가 이미 사라진 것을 또 띄우지 않게 한다
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** 하나만 보여 준다. 새로 띄우면 앞의 것을 바꾼다. 되돌리기 같은 행동(action)이 있으면 더 오래 머문다 */
export function toast(message: string, { action }: { action?: Action } = {}) {
  current = { id: ++count, message, action };
  listeners.forEach((notify) => notify());
}

/** 앱에 한 번만 둔다. ponytail: 모달이 열려 있으면 그 뒤에 뜬다. 창 안의 결과는 창 안에 적는다 */
export function Toaster() {
  const item = useSyncExternalStore(subscribe, () => current, () => null);
  const [closed, setClosed] = useState(dismissed);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const before = useRef<HTMLElement | null>(null);
  const region = useRef<HTMLDivElement>(null);
  const open = item !== null && item.id !== closed;

  const close = () => {
    if (region.current!.contains(document.activeElement)) before.current?.focus({ preventScroll: true });
    setHover(false);
    setFocus(false);
    if (item) setClosed((dismissed = item.id));
  };

  // 초점이 있던 버튼이 새 토스트로 바뀌며 사라지면 원래 있던 곳으로 돌려보낸다
  useEffect(() => {
    if (!focus || region.current!.contains(document.activeElement)) return;
    setFocus(false);
    if (document.activeElement === document.body) before.current?.focus({ preventScroll: true });
  }, [item, focus]);

  useEffect(() => {
    if (!open || hover || focus) return;
    const timer = setTimeout(close, item.action ? 6000 : 3000);
    return () => clearTimeout(timer);
  }, [item, open, hover, focus]);

  return (
    <div
      ref={region}
      role="status"
      className={s.region}
      onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        if (!region.current!.contains(e.relatedTarget)) before.current = e.relatedTarget as HTMLElement | null;
        setFocus(true);
      }}
      onBlur={() => setFocus(false)}
      onKeyDown={(e) => { if (e.key === "Escape") close(); }}
    >
      {item && (
        <div key={item.id} className={s.toast} data-closed={!open || undefined}>
          <span>{item.message}</span>
          {item.action && <button type="button" onClick={() => { item.action!.onClick(); close(); }}>{item.action.label}</button>}
        </div>
      )}
    </div>
  );
}
