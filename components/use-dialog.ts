"use client";
import { useEffect, useRef, type PointerEvent } from "react";

/** 모달과 바텀 시트가 함께 쓰는 <dialog> 처리. 초점 이동과 복귀는 showModal()이 맡는다 */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current!;
    if (open) {
      delete dialog.dataset.closing; // 닫히는 중이었으면 그 자리에서 다시 열린다
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;
    // 바로 close()하면 Safari와 Firefox에서 움직임 없이 사라진다. 닫힌 모습으로 바꾸고 전환이 끝나면 닫는다
    dialog.dataset.closing = "";
    const moves = dialog.getAnimations({ subtree: true }).filter((a) => (a.effect as KeyframeEffect).target === dialog);
    let live = true;
    Promise.allSettled(moves.map((a) => a.finished)).then(() => {
      if (!live) return;
      dialog.close();
      delete dialog.dataset.closing;
    });
    return () => { live = false; };
  }, [open]);

  const outside = (e: { target: EventTarget; currentTarget: EventTarget }) => e.target === e.currentTarget;
  return {
    ref,
    onCancel: (e: React.SyntheticEvent<HTMLDialogElement>) => {
      if (!outside(e)) return; // 안쪽 파일 선택 칸의 취소도 여기까지 올라온다
      e.preventDefault();
      if (open) onClose();
    },
    // Esc를 거듭 누르면 브라우저가 바로 닫는다. 안쪽 창이 닫힌 소식도 React를 거쳐 여기까지 올라오므로 가린다
    onClose: (e: React.SyntheticEvent<HTMLDialogElement>) => { if (outside(e) && open) onClose(); },
    // 안에서 글자를 끌다가 밖에서 놓은 것은 바깥 누르기가 아니다
    onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { pressedOutside.current = outside(e); },
    onClick: (e: React.MouseEvent<HTMLDialogElement>) => { if (outside(e) && pressedOutside.current) onClose(); },
  };
}
