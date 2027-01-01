import { useEffect, useState } from "react";
import { Button } from "../../../uno-design/components/button";
import { Skeleton } from "../../../uno-design/components/skeleton";
import s from "./demos.module.css";
import { useWork } from "./util";

export function Spinner() {
  const { state, run, late, done } = useWork(2600);
  return (
    <div className={s.stack}>
      <Button onClick={run} aria-disabled={late}>불러오기</Button>
      <p className={s.inline} role="status">{late && <><i className={s.spinner} aria-hidden="true" />불러오는 중</>}{done && "글 12개를 불러왔어요"}</p>
      <p className={s.note}>{state === "idle" ? "0.3초 안에 끝나면 스피너를 보여 주지 않아요." : ""}</p>
    </div>
  );
}

const Dots = ({ kind }: { kind: "bounce" | "blink" }) => <span className={s.threeDots} data-kind={kind} aria-hidden="true"><i /><i /><i /></span>;

export function DotLoading() {
  const { run, late, done } = useWork(2600);
  return (
    <div className={s.stack}>
      <Button onClick={run} aria-disabled={late}>답변 만들기</Button>
      <p className={s.inline} role="status">{late && <><Dots kind="bounce" />답변을 만들고 있어요</>}{done && "답변이 준비됐어요"}</p>
    </div>
  );
}

export function Typing() {
  const [answered, setAnswered] = useState(false);
  useEffect(() => {
    if (answered) return;
    const timer = setTimeout(() => setAnswered(true), 3000);
    return () => clearTimeout(timer);
  }, [answered]);
  return (
    <div className={s.narrow}>
      <p className={s.bubble} data-mine>내일 몇 시에 볼까?</p>
      <p className={s.bubble}>{answered ? "두 시 어때?" : <Dots kind="blink" />}</p>
      <span className={s.hidden} role="status">{answered ? "" : "상대가 입력하고 있어요"}</span>
      <div className={s.row}><Button onClick={() => setAnswered(false)}>다시 보기</Button></div>
    </div>
  );
}

export function Shimmer() {
  return (
    <div className={s.narrow} aria-busy="true">
      <span className={s.hidden}>불러오는 중</span>
      <Skeleton height="8rem" radius="md" />
      <Skeleton width="60%" />
    </div>
  );
}

const Bar = ({ value, label }: { value?: number; label: string }) => (
  <div className={s.bar} role="progressbar" aria-label={label} aria-valuenow={value} data-unknown={value === undefined || undefined}>
    <span style={value === undefined ? undefined : { transform: `scaleX(${value / 100})` }} />
  </div>
);

export function ProgressBar() {
  const [done, setDone] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    if (done === 3) { setRunning(false); return; }
    const timer = setTimeout(() => setDone((n) => n + 1), 900);
    return () => clearTimeout(timer);
  }, [running, done]);
  return (
    <div className={s.narrow}>
      <Bar value={Math.round((done / 3) * 100)} label="사진 올리기" key={running || done ? "run" : "idle"} />
      <p className={s.note} role="status">{done === 3 ? "사진 3장을 모두 올렸어요" : running ? `3장 중 ${done + 1}번째 올리는 중` : "사진 3장이 기다리고 있어요"}</p>
      <div className={s.row}><Button aria-disabled={running} onClick={() => { if (running) return; setDone(0); setRunning(true); }}>{done === 3 ? "다시 올리기" : "사진 올리기"}</Button></div>
    </div>
  );
}

export function Indeterminate() {
  const { run, late, done } = useWork(3500);
  return (
    <div className={s.narrow}>
      <div className={s.barSlot}>{late && <Bar label="서버에 연결하는 중" />}</div>
      <p className={s.note} role="status">{late ? "서버에 연결하는 중" : done ? "연결했어요" : ""}</p>
      <div className={s.row}><Button aria-disabled={late} onClick={run}>연결하기</Button></div>
    </div>
  );
}

export function Circular() {
  return (
    <div className={s.row}>
      <div className={s.ring} role="progressbar" aria-label="이번 달 목표" aria-valuenow={72}>
        <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" pathLength="100" /><circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray="100" strokeDashoffset={28} /></svg>
        <strong>72%</strong>
      </div>
    </div>
  );
}
