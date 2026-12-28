"use client";
import { useId, type ReactNode } from "react";
import s from "./modal.module.css";
import { useDialog } from "./use-dialog";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** 버튼 줄. 주요 행동을 맨 뒤에 둔다 */
  footer?: ReactNode;
};

export function Modal({ open, onClose, title, children, footer }: Props) {
  const id = useId();
  return (
    <dialog {...useDialog(open, onClose)} className={s.modal} aria-labelledby={id}>
      <div className={s.box}>
        <header className={s.header}>
          <h2 id={id}>{title}</h2>
          <button type="button" className={s.close} aria-label="닫기" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div className={s.body}>{children}</div>
        {footer && <footer className={s.footer}>{footer}</footer>}
      </div>
    </dialog>
  );
}
