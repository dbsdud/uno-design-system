"use client";
import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from "react";
import s from "./bottom-sheet.module.css";
import { release, rubberband, unrubberband } from "./drag";
import { useDialog } from "./use-dialog";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };
type Drag = { id: number; startY: number; from: number; samples: { t: number; y: number }[] };

/** 제목 줄을 끌어내려 닫을 수 있다. 본문은 따로 스크롤된다 */
export function BottomSheet({ open, onClose, title, children }: Props) {
  const id = useId();
  const dialog = useDialog(open, onClose);
  const drag = useRef<Drag | null>(null);
  const sheet = () => dialog.ref.current!;
  const place = (y: number) => sheet().style.setProperty("--sheet-y", `${y}px`);

  useEffect(() => {
    if (!open) return;
    drag.current = null;
    delete sheet().dataset.dragging;
    for (const name of ["--sheet-y", "--sheet-time"]) sheet().style.removeProperty(name);
  }, [open]);

  const start = (e: PointerEvent<HTMLElement>) => {
    if (drag.current || !open || e.button !== 0 || (e.target as Element).closest("button")) return; // 두 번째 손가락은 무시한다
    const from = new DOMMatrix(getComputedStyle(sheet()).transform).m42; // 움직이는 중에 잡아도 그 자리에서 이어진다
    const size = sheet().offsetHeight;
    drag.current = { id: e.pointerId, startY: e.clientY, from: from < 0 ? -unrubberband(-from, size) : from, samples: [{ t: e.timeStamp, y: e.clientY }] };
    e.currentTarget.setPointerCapture(e.pointerId);
    place(from);
    sheet().dataset.dragging = "";
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    d.samples = [...d.samples.filter((p) => e.timeStamp - p.t < 100), { t: e.timeStamp, y: e.clientY }];
    const y = d.from + e.clientY - d.startY;
    place(y < 0 ? -rubberband(-y, sheet().offsetHeight) : y);
  };

  const end = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (d?.id !== e.pointerId) return;
    drag.current = null;
    const recent = d.samples.filter((p) => e.timeStamp - p.t < 100); // 멈췄다 놓으면 속도는 0이다
    const [first, last] = [recent[0], recent.at(-1)];
    const velocity = first && last && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0;
    const cancelled = e.type !== "pointerup";
    const { close, duration } = release({ offset: d.from + e.clientY - d.startY, velocity, height: sheet().offsetHeight });
    sheet().style.setProperty("--sheet-time", `${Math.round(duration)}ms`);
    delete sheet().dataset.dragging;
    if (close && !cancelled) onClose();
    // 닫히지 않았으면 제자리로 돌아간다. 닫히는 중이면 놓은 자리에서 내려가므로 그대로 둔다
    requestAnimationFrame(() => { if (dialog.ref.current && !("closing" in sheet().dataset) && !drag.current) place(0); });
  };

  return (
    <dialog {...dialog} className={s.sheet} aria-labelledby={id}>
      <div className={s.box}>
        <header className={s.header} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
          <h2 id={id}>{title}</h2>
          <button type="button" className={s.close} aria-label="닫기" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div className={s.body}>{children}</div>
      </div>
    </dialog>
  );
}
