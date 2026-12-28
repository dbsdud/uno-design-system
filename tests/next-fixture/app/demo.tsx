"use client";
import { useState } from "react";
import { BottomSheet } from "../uno/components/bottom-sheet";
import { Button } from "../uno/components/button";
import { Modal } from "../uno/components/modal";

export function Demo() {
  const [open, setOpen] = useState<"modal" | "sheet" | null>(null);
  const close = () => setOpen(null);
  return (
    <>
      <Button onClick={() => setOpen("modal")}>모달 열기</Button>
      <Button onClick={() => setOpen("sheet")}>시트 열기</Button>
      <Modal open={open === "modal"} onClose={close} title="복사한 모달">내용</Modal>
      <BottomSheet open={open === "sheet"} onClose={close} title="복사한 시트">내용</BottomSheet>
    </>
  );
}
