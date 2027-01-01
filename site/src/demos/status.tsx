import { useEffect, useRef, useState } from "react";
import { Button } from "../../../uno-design/components/button";
import s from "./demos.module.css";
import { Icon } from "./util";

export function NotificationBadge() {
  const [count, setCount] = useState(3);
  const text = count > 99 ? "99+" : `${count}`;
  return (
    <div className={s.stack}>
      <button type="button" className={s.reaction} aria-label={count ? `알림, 읽지 않은 것 ${text}개` : "알림"} onClick={() => setCount(0)}>
        <Icon name="bell" />
        {count > 0 && <span key={count} className={s.badge}>{text}</span>}
      </button>
      <div className={s.row}>
        <Button onClick={() => setCount(count + 1)}>알림 1개 받기</Button>
        <Button onClick={() => setCount(count + 100)}>100개 받기</Button>
      </div>
      <p className={s.note}>종을 누르면 모두 읽은 것으로 바뀌어요.</p>
    </div>
  );
}

export function Dot() {
  const [fresh, setFresh] = useState(true);
  return (
    <div className={s.stack}>
      <button type="button" className={s.reaction} aria-label={fresh ? "소식, 새 소식 있음" : "소식"} onClick={() => setFresh(false)}>
        <Icon name="bell" />
        {fresh && <span className={s.dot} />}
      </button>
      <Button onClick={() => setFresh(true)}>새 소식 받기</Button>
    </div>
  );
}

export function LiveBadge() {
  return (
    <div className={s.stack}>
      <p className={s.inline}><span className={s.live}><i aria-hidden="true" />LIVE</span>새벽 기차 여행 · 1,204명 보는 중</p>
      <p className={s.note}>방송하는 동안 점이 계속 움직여요</p>
    </div>
  );
}

export function Pulse() {
  const [on, setOn] = useState(true);
  return (
    <div className={s.stack}>
      <p className={s.inline}><i className={s.pulse} data-on={on || undefined} aria-hidden="true" />{on ? "위치를 공유하고 있어요" : "위치 공유를 멈췄어요"}</p>
      <Button onClick={() => setOn(!on)}>{on ? "공유 멈추기" : "공유하기"}</Button>
    </div>
  );
}

export const Tag = () => (
  <ul className={s.tagged}>
    <li><span className={s.tag} data-tone="danger">속보</span>동해안에 큰비가 내려요</li>
    <li><span className={s.tag} data-tone="accent">인터뷰</span>등대지기의 하루</li>
    <li><span className={s.tag}>마감</span>가을 산책 모임</li>
  </ul>
);

const news = [["pulse", "펄스는 켜져 있는 동안 계속 움직여요"], ["dot", "새것이 왔을 때는 닷을 써요"], ["tag", "종류를 알릴 때는 이름표를 붙여요"], ["banner", "실패는 풀릴 때까지 상태 줄로 알려요"]];
export function Ticker() {
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current!;
    const observer = new ResizeObserver(() => el.style.setProperty("--time", `${el.scrollWidth / 2 / 60}s`)); // 초당 60px
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const items = news.map(([id, title]) => <li key={id}><a href={`/dictionary/${id}/`}>{title}</a></li>);
  return (
    <div className={s.ticker}>
      <div role="region" aria-label="소식" className={s.tape} data-paused={paused || undefined} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.scrollLeft = 0; }}>
        <div ref={track}>
          <ul>{items}</ul>
          <ul aria-hidden="true" inert>{items}</ul>
        </div>
      </div>
      <Button variant="ghost" aria-label={paused ? "소식 흐르게 하기" : "소식 멈추기"} onClick={() => setPaused(!paused)}><Icon name={paused ? "play" : "pause"} /></Button>
    </div>
  );
}
