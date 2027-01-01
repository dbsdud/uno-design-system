import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "../../../uno-design/components/bottom-sheet";
import { Button } from "../../../uno-design/components/button";
import { closeOnMove, place } from "../../../uno-design/components/place";
import { toast, Toaster } from "../../../uno-design/components/toast";
import { useDialog } from "../../../uno-design/components/use-dialog";
import s from "./demos.module.css";
import { Icon, type IconName } from "./util";

export function Drawer() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className={s.row}>
      <Button aria-expanded={open} onClick={() => setOpen(true)}>메뉴 열기</Button>
      <dialog {...useDialog(open, close)} className={s.drawer} aria-label="메뉴">
        <div className={s.setting}><strong>메뉴</strong><Button variant="ghost" aria-label="닫기" onClick={close}><Icon name="close" /></Button></div>
        <ul className={s.list}>{["홈", "내 글", "통계", "설정"].map((name) => <li key={name}><button type="button" onClick={close}>{name}</button></li>)}</ul>
      </dialog>
    </div>
  );
}

export function Popover() {
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => (open ? closeOnMove(popup.current!) : undefined), [open]);
  return (
    <div className={s.row}>
      <span>이번 주 점수 82</span>
      <button ref={button} type="button" className={s.help} popoverTarget="score-help" aria-label="점수 설명 보기">?</button>
      <div ref={popup} id="score-help" popover="auto" className={s.popover} role="dialog" aria-label="점수 설명" onToggle={(e) => { setOpen(e.newState === "open"); if (e.newState === "open") place(button.current!, e.currentTarget); }}>
        <strong>점수는 이렇게 매겨요</strong>
        <p>읽은 시간 60%, 댓글 40%를 더해 100점으로 바꿔요. 매주 월요일에 새로 계산해요.</p>
      </div>
    </div>
  );
}

export function Snackbar() {
  const [count, setCount] = useState(3);
  const remove = () => {
    if (!count) return;
    setCount((n) => n - 1);
    toast("글을 휴지통으로 옮겼어요", { action: { label: "되돌리기", onClick: () => setCount((n) => n + 1) } });
  };
  return (
    <div className={s.stack}>
      <p className={s.big}>글 {count}개</p>
      <Button onClick={remove} aria-disabled={!count}>글 지우기</Button>
      <p className={s.note}>놓쳐도 휴지통에서 되돌릴 수 있어요.</p>
      <Toaster />
    </div>
  );
}

const tools: { name: string; icon: IconName }[] = [{ name: "고치기", icon: "edit" }, { name: "복사하기", icon: "copy" }, { name: "지우기", icon: "trash" }];
export function Tooltips() {
  const [tip, setTip] = useState<{ name: string; quick: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastClosed = useRef(-Infinity);
  const show = (name: string, now: boolean) => {
    clearTimeout(timer.current);
    const quick = tip !== null || performance.now() - lastClosed.current < 300; // 옆 아이콘으로 옮긴 경우
    if (now || quick) setTip({ name, quick });
    else timer.current = setTimeout(() => setTip({ name, quick: false }), 300);
  };
  const hide = () => {
    clearTimeout(timer.current);
    if (tip) lastClosed.current = performance.now();
    setTip(null);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!tip) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setTip(null); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [tip]);
  return (
    <div className={s.stack}>
      <div className={s.row}>
        {tools.map(({ name, icon }) => (
          <span key={name} className={s.tipAnchor} onPointerEnter={(e) => { if (e.pointerType === "mouse") show(name, false); }} onPointerLeave={hide}>
            <Button aria-label={name} onFocus={(e) => { if (e.target.matches(":focus-visible")) show(name, true); }} onBlur={hide}><Icon name={icon} /></Button>
            {tip?.name === name && <span role="tooltip" className={s.tip} data-quick={tip.quick || undefined}>{name}</span>}
          </span>
        ))}
      </div>
      <p className={s.note}>마우스를 올리거나 Tab으로 옮겨 보세요.</p>
    </div>
  );
}

export function FloatingPanel() {
  const [sheet, setSheet] = useState(false);
  const opener = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const show = (button: HTMLElement) => {
    opener.current = button;
    if (window.matchMedia("(max-width: 639px)").matches) return setSheet(true);
    if (!panel.current!.matches(":popover-open")) panel.current!.showPopover();
    panel.current!.focus();
  };
  const close = () => {
    panel.current!.hidePopover();
    opener.current!.focus();
  };
  const video = <div className={s.photo}><p>새벽 기차 여행</p></div>;
  return (
    <div className={s.stack}>
      <Button onClick={(e) => show(e.currentTarget)}>방송 보기</Button>
      <p className={s.note}>창을 열어 둔 채 이 페이지를 밀거나 눌러 보세요.</p>
      <div ref={panel} popover="manual" role="dialog" aria-label="생방송" tabIndex={-1} className={`${s.popover} ${s.floating}`} onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
        <div className={s.setting}><strong>생방송</strong><Button variant="ghost" aria-label="닫기" onClick={close}><Icon name="close" /></Button></div>
        {video}
      </div>
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="생방송">{video}</BottomSheet>
    </div>
  );
}

export function Banner() {
  const [state, setState] = useState<"failed" | "loading" | "ok">("failed");
  const news = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const retry = () => {
    if (state === "loading") return;
    setState("loading");
    timer.current = setTimeout(() => {
      news.current!.focus(); // 버튼이 사라지기 전에 초점을 옮긴다
      setState("ok");
    }, 800);
  };
  return (
    <div className={s.narrow}>
      <div className={state === "ok" ? undefined : s.banner}>
        <p role="status">{state === "ok" ? "" : <><Icon name="alert" />{state === "failed" ? "새 소식을 불러오지 못했어요" : "다시 불러오는 중"}</>}</p>
        {state !== "ok" && <Button aria-disabled={state === "loading"} onClick={retry}>다시 시도</Button>}
      </div>
      <section ref={news} tabIndex={-1} aria-label="최근 소식">
        <ul className={s.rows}>{[state === "ok" && "방금 들어온 소식", "아침에 받은 소식", "어제 받은 소식"].filter(Boolean).map((t) => <li key={String(t)}>{t}</li>)}</ul>
      </section>
      {state === "ok" && <Button onClick={() => setState("failed")}>실패한 모습 보기</Button>}
    </div>
  );
}
