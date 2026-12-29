import { useState } from "react";
import { Button } from "../../../components/button";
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
