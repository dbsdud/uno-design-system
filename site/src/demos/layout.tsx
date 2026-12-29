import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "../../../components/button";
import { rubberband } from "../../../components/drag";
import s from "./demos.module.css";
import { Icon } from "./util";

const TOTAL = 30;
export function InfiniteScroll() {
  const [count, setCount] = useState(10);
  const [state, setState] = useState<"ready" | "loading" | "failed">("ready");
  const failed = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const load = () => {
    setState("loading");
    setTimeout(() => {
      if (!failed.current) { failed.current = true; setState("failed"); return; } // 첫 요청은 일부러 실패한다
      setCount((n) => n + 10);
      setState("ready");
    }, 500);
  };
  useEffect(() => {
    if (state !== "ready" || count >= TOTAL) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry!.isIntersecting) load(); }, { root: box.current, rootMargin: "120px" });
    observer.observe(end.current!);
    return () => observer.disconnect();
  }, [state, count]);
  return (
    <div ref={box} data-scroll className={s.scroll} tabIndex={0} role="region" aria-label="글 목록">
      <ul className={s.rows}>{Array.from({ length: count }, (_, i) => <li key={i}>{i + 1}번째 글</li>)}</ul>
      <div ref={end} className={s.stackSmall}>
        <p className={s.note} role="status">{count >= TOTAL ? "마지막 글이에요" : state === "failed" ? "다음 글을 불러오지 못했어요" : "불러오는 중"}</p>
        {state === "failed" && <Button onClick={load}>다시 시도</Button>}
      </div>
    </div>
  );
}

export function PullToRefresh() {
  const [y, setY] = useState(0);
  const [state, setState] = useState<"idle" | "pulling" | "loading">("idle");
  const [count, setCount] = useState(0);
  const start = useRef(0);
  const READY = 48;
  const refresh = () => {
    if (state === "loading") return;
    setState("loading");
    setY(0);
    setTimeout(() => { setState("idle"); setCount((n) => n + 1); }, 1200);
  };
  const release = (e: PointerEvent) => {
    if (state !== "pulling") return;
    if (y >= READY && e.type === "pointerup") refresh();
    else { setState("idle"); setY(0); }
  };
  return (
    <div className={s.narrow}>
      <div className={s.pull}>
        <p className={s.note} role="status">{state === "loading" ? "새로 불러오는 중" : state === "pulling" ? (y >= READY ? "놓으면 새로 불러와요" : "더 당겨 보세요") : count ? `새 글 ${count}개가 있어요` : "아래 목록을 당겨 보세요"}</p>
        <ul
          className={s.rows} data-dragging={state === "pulling" || undefined} style={{ transform: `translateY(${y}px)` }}
          onPointerDown={(e) => { if (state === "loading") return; start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); setState("pulling"); }}
          onPointerMove={(e) => { if (state === "pulling") setY(rubberband(Math.max(0, e.clientY - start.current), 160)); }}
          onPointerUp={release} onPointerCancel={release}
        >
          {Array.from({ length: 4 }, (_, i) => <li key={count - i}>{count - i > 0 ? `새 글 ${count - i}` : `지난 글 ${i - count + 1}`}</li>)}
        </ul>
      </div>
      <div className={s.row}><Button onClick={refresh}>새로고침</Button></div>
    </div>
  );
}

export function PageIndicator() {
  const total = 5;
  const [at, setAt] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const go = (to: number) => {
    const el = strip.current!;
    el.scrollTo({ left: to * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className={s.narrow}>
      <div ref={strip} className={s.strip} tabIndex={0} role="region" aria-label="사진" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: total }, (_, i) => <div key={i} style={{ "--turn": `${i * 40}` } as React.CSSProperties}>{i + 1}</div>)}
      </div>
      <div className={s.setting}>
        <Button aria-disabled={at === 0} onClick={() => go(Math.max(0, at - 1))}>이전</Button>
        <span className={s.dots}>
          {Array.from({ length: total }, (_, i) => <i key={i} data-on={i === at || undefined} aria-hidden="true" />)}
          <span className={s.hidden} role="status">{total}장 중 {at + 1}번째</span>
        </span>
        <Button aria-disabled={at === total - 1} onClick={() => go(Math.min(total - 1, at + 1))}>다음</Button>
      </div>
    </div>
  );
}

const steps = ["물건 고르기", "주소 입력", "결제 방법", "확인"];
export function StepIndicator() {
  const [at, setAt] = useState(1);
  return (
    <div className={s.narrow}>
      <p aria-live="polite">{steps.length}단계 중 {at + 1}단계, <strong>{steps[at]}</strong></p>
      <ol className={s.steps}>
        {steps.map((name, i) => <li key={name} aria-current={i === at ? "step" : undefined} aria-label={name}><span data-on={i <= at || undefined} /></li>)}
      </ol>
      <div className={s.setting}>
        <Button aria-disabled={at === 0} onClick={() => setAt(Math.max(0, at - 1))}>이전</Button>
        <Button variant="primary" aria-disabled={at === steps.length - 1} onClick={() => setAt(Math.min(steps.length - 1, at + 1))}>다음</Button>
      </div>
    </div>
  );
}

export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  return (
    <div className={s.reading}>
      <span ref={bar} className={s.readBar} aria-hidden="true" />
      <div className={s.scroll} tabIndex={0} role="region" aria-label="긴 글" onScroll={({ currentTarget: el }) => { bar.current!.style.transform = `scaleX(${el.scrollTop / (el.scrollHeight - el.clientHeight)})`; }}>
        <strong>움직임은 왜 필요할까요?</strong>
        {["화면이 갑자기 바뀌면 무엇이 달라졌는지 다시 찾아야 해요.", "짧은 움직임은 어디서 왔고 어디로 갔는지 알려 줘요.", "눌렀을 때 바로 반응하면 제대로 눌렀다는 걸 알 수 있어요.", "하지만 자주 보는 화면에서는 움직임이 일을 늦춰요.", "그래서 이유가 없는 움직임은 빼는 편이 좋아요.", "움직임을 줄이도록 설정한 사람에게는 바로 보여 줘요."].map((text) => <p key={text}>{text} {text}</p>)}
      </div>
    </div>
  );
}

const questions = [["배송은 얼마나 걸려요?", "오후 2시 전에 주문하면 다음 날 도착해요. 섬 지역은 이틀 더 걸려요."], ["주문을 바꿀 수 있어요?", "상품을 준비하기 전까지 주문 내역에서 바꿀 수 있어요."], ["영수증은 어디에서 받아요?", "주문 내역의 「영수증」을 누르면 파일로 받을 수 있어요."]];
export const Disclosure = () => (
  <div className={s.folds}>
    {questions.map(([title, body]) => (
      <details key={title}>
        <summary>{title}<Icon name="down" /></summary>
        <p>{body}</p>
      </details>
    ))}
  </div>
);

const entries = [["card", "사진과 제목을 한 덩어리로 묶을 때는 카드", "배치·이동"], ["tabs", "같은 자리에서 내용을 바꿔 볼 때는 탭", "배치·이동"], ["empty-state", "보여 줄 항목이 없을 때는 빈 화면", "배치·이동"]];
export const List = () => (
  <ul className={s.links}>
    {entries.map(([id, title, group]) => <li key={id}><a href={`/dictionary/${id}/`}>{title}<small>{group}</small></a></li>)}
  </ul>
);
