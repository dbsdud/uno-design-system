import { useEffect, useRef, useState } from "react";
import { Button } from "../../../uno-design/components/button";
import b from "../../../uno-design/components/button.module.css";
import s from "./demos.module.css";
import { Icon, reduced } from "./util";

const path = ["홈", "여행", "제주", "바다가 보이는 카페"];
export const Breadcrumb = () => (
  <nav className={s.crumbs} aria-label="현재 위치">
    <ol>{path.map((name, i) => <li key={name}>{i < path.length - 1 ? <a href={`?at=${name}`} onClick={(e) => e.preventDefault()}>{name}</a> : <span aria-current="page">{name}</span>}</li>)}</ol>
  </nav>
);

export const Hero = () => (
  <div className={s.hero}>
    <div>
      <div>
        <h2>이름을 몰라도 찾는 화면 사전</h2>
        <p>생김새나 움직임을 적으면 이름과 쓸 때, 쓰지 말 때를 알려 줘요.</p>
        <div className={s.row}><a className={`${b.button} ${b.primary}`} href="/">사전 찾아보기</a><a href="/basics/">기초 값 보기</a></div>
      </div>
      <svg viewBox="0 0 200 130" aria-hidden="true">
        <rect x="10" y="12" width="116" height="80" rx="12" fill="var(--uno-selected)" />
        <rect x="26" y="30" width="56" height="9" rx="4.500" fill="var(--uno-brand-text)" />
        <rect x="26" y="48" width="78" height="6" rx="3" fill="var(--uno-brand-text)" opacity="0.35" />
        <rect x="26" y="61" width="62" height="6" rx="3" fill="var(--uno-brand-text)" opacity="0.35" />
        <rect x="84" y="50" width="106" height="68" rx="12" fill="var(--uno-surface)" stroke="var(--uno-line)" />
        <circle cx="106" cy="73" r="9" fill="var(--uno-brand)" />
        <rect x="122" y="66" width="50" height="6" rx="3" fill="var(--uno-text)" />
        <rect x="122" y="78" width="36" height="6" rx="3" fill="var(--uno-control-line)" />
        <rect x="98" y="96" width="78" height="8" rx="4" fill="var(--uno-line)" />
      </svg>
    </div>
  </div>
);

const cities = ["제주", "강릉", "경주", "여수", "전주", "속초"];
export function Carousel() {
  const strip = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState<"start" | "end" | "">("start");
  const look = () => { const el = strip.current!; setEdge(el.scrollLeft < 2 ? "start" : el.scrollLeft + el.clientWidth > el.scrollWidth - 2 ? "end" : ""); };
  const go = (step: number) => {
    const el = strip.current!;
    const [first, second] = el.querySelectorAll("li");
    el.scrollBy({ left: step * (second!.offsetLeft - first!.offsetLeft), behavior: reduced() ? "auto" : "smooth" });
  };
  return (
    <div className={s.slides}>
      <div ref={strip} className={s.carousel} tabIndex={0} role="region" aria-label="가 볼 만한 곳" onScroll={look}>
        <ul>{cities.map((name, i) => <li key={name}><div className={s.picture} aria-hidden="true" style={{ "--turn": `${i * 40}` } as React.CSSProperties} />{name}에서 보낸 하루</li>)}</ul>
      </div>
      <div className={s.row}>
        <Button aria-label="이전" aria-disabled={edge === "start"} onClick={() => go(-1)}><Icon name="left" /></Button>
        <Button aria-label="다음" aria-disabled={edge === "end"} onClick={() => go(1)}><Icon name="right" /></Button>
      </div>
    </div>
  );
}

const features = [["생김새로 찾기", "이름을 몰라도 묘사만으로 찾아요"], ["시연", "항목마다 직접 눌러 볼 수 있어요"], ["밝고 어둡게", "두 화면 모두"], ["키보드", "마우스 없이도"], ["움직임 줄이기", "기기 설정을 따라 이동과 되풀이를 멈춰요"]];
export const Bento = () => (
  <div className={s.bento}><ul>{features.map(([title, body]) => <li key={title}><strong>{title}</strong><small>{body}</small></li>)}</ul></div>
);

const LINE = "이름을 몰라도 괜찮아요";
export function TypingEffect() {
  const [count, setCount] = useState(LINE.length);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const play = () => {
    clearInterval(timer.current);
    if (reduced()) return;
    setCount(0);
    timer.current = setInterval(() => setCount((n) => { if (n + 1 >= LINE.length) clearInterval(timer.current); return Math.min(n + 1, LINE.length); }), 60);
  };
  useEffect(() => { play(); return () => clearInterval(timer.current); }, []);
  return (
    <div className={s.stack}>
      <p className={s.typing} data-typing>
        <span className={s.hidden} data-full>{LINE}</span>
        <span aria-hidden="true"><span data-shown data-busy={count < LINE.length || undefined}>{LINE.slice(0, count)}</span><span data-rest>{LINE.slice(count)}</span></span>
      </p>
      <Button onClick={play}>다시 보기</Button>
    </div>
  );
}
