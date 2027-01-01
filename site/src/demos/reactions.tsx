import { useEffect, useRef, useState } from "react";
import { toast, Toaster } from "../../../uno-design/components/toast";
import s from "./demos.module.css";
import { Icon } from "./util";

export function Like() {
  const [on, setOn] = useState(false);
  return (
    <div className={s.row}>
      <button type="button" className={s.reaction} aria-pressed={on} aria-label="좋아요" onClick={() => setOn(!on)}><Icon name="heart" filled={on} /></button>
      <span>{24 + +on}명</span>
    </div>
  );
}

export function DoubleTap() {
  const [on, setOn] = useState(false);
  const [mark, setMark] = useState<{ key: number; x: number; y: number }>();
  const last = useRef({ at: 0, x: 0, y: 0 });
  return (
    <div className={s.stack}>
      <div
        className={s.photo}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const tap = { at: e.timeStamp, x: e.clientX - box.x, y: e.clientY - box.y };
          const near = Math.hypot(tap.x - last.current.x, tap.y - last.current.y) < 40;
          if (tap.at - last.current.at < 300 && near) {
            setOn(true);
            setMark({ key: tap.at, x: tap.x, y: tap.y });
            last.current = { at: 0, x: 0, y: 0 };
          } else last.current = tap;
        }}
      >
        {mark && <span key={mark.key} className={s.bigHeart} style={{ left: mark.x, top: mark.y }}><Icon name="heart" filled /></span>}
        <p>사진을 두 번 두드려 보세요</p>
      </div>
      <button type="button" className={s.reaction} aria-pressed={on} aria-label="좋아요" onClick={() => setOn(!on)}><Icon name="heart" filled={on} /></button>
    </div>
  );
}

export function Bookmark() {
  const [on, setOn] = useState(false);
  const first = useRef(true);
  return (
    <div className={s.row}>
      <span>버튼 하나에 담긴 움직임</span>
      <button
        type="button" className={s.reaction} data-calm aria-pressed={on} aria-label="이 글 저장"
        onClick={() => {
          setOn(!on);
          if (!on && first.current) toast("저장한 글은 마이 > 저장함에서 볼 수 있어요");
          if (!on) first.current = false;
        }}
      ><Icon name="bookmark" filled={on} /></button>
      <Toaster />
    </div>
  );
}

export function Wishlist() {
  const [on, setOn] = useState(false);
  return (
    <div className={s.row}>
      <button type="button" className={s.wish} data-on={on || undefined} onClick={() => setOn(!on)}><Icon name="heart" filled={on} /><span>{on ? "찜함" : "찜하기"}</span></button>
    </div>
  );
}

const ADDRESS = "https://design.hwang.uno";
export function Copy() {
  const [state, setState] = useState<"" | "done" | "failed">("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setState("done");
      timer.current = setTimeout(() => setState(""), 2000);
    } catch {
      setState("failed"); // 브라우저가 막았으면 직접 복사할 때까지 안내를 남긴다
    }
  };
  return (
    <div className={s.stack}>
      <div className={s.copy}>
        <code>{ADDRESS}</code>
        <button type="button" aria-label="주소 복사" data-done={state === "done" || undefined} onClick={copy}><Icon name="copy" /><Icon name="check" /></button>
      </div>
      <p className={s.note} role="status">{state === "done" ? "복사했어요" : state === "failed" ? "복사하지 못했어요. 주소를 직접 골라 복사해 주세요." : ""}</p>
    </div>
  );
}
