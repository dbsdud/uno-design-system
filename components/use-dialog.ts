"use client";
import { useEffect, useRef, type PointerEvent } from "react";

/** 모달과 바텀 시트가 함께 쓰는 <dialog> 처리. 초점 이동과 복귀는 showModal()이 맡는다 */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const outside = (e: { target: EventTarget; currentTarget: EventTarget }) => e.target === e.currentTarget;
  return {
    ref,
    onCancel: (e: React.SyntheticEvent<HTMLDialogElement>) => {
      if (!outside(e)) return; // 안쪽 파일 선택 칸의 취소도 여기까지 올라온다
      e.preventDefault();
      onClose();
    },
    onClose: () => { if (open) onClose(); }, // Esc를 거듭 누르면 브라우저가 바로 닫는다
    // 안에서 글자를 끌다가 밖에서 놓은 것은 바깥 누르기가 아니다
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { pressedOutside.current = outside(e); },
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => { if (outside(e) && pressedOutside.current) onClose(); },
  };
}
