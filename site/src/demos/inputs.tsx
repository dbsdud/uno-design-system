import { Select as SelectField } from "../../../components/select";
import { useRef, useState } from "react";
import { Button } from "../../../components/button";
import s from "./demos.module.css";
import { flip, Icon } from "./util";

export function Checkboxes() {
  const names = ["새 댓글", "좋아요", "주간 소식"];
  const [on, setOn] = useState<string[]>(["새 댓글"]);
  const [saved, setSaved] = useState(false);
  const change = (next: string[]) => { setOn(next); setSaved(false); };
  return (
    <div className={s.narrow}>
      <div>
        <label className={s.choice}>
          <input type="checkbox" checked={on.length === names.length} ref={(el) => { if (el) el.indeterminate = on.length > 0 && on.length < names.length; }} onChange={(e) => change(e.target.checked ? names : [])} />
          모두 받기
        </label>
        {names.map((name) => (
          <label key={name} className={s.choice}>
            <input type="checkbox" checked={on.includes(name)} onChange={(e) => change(e.target.checked ? [...on, name] : on.filter((n) => n !== name))} />
            {name}
          </label>
        ))}
      </div>
      <Button onClick={() => setSaved(true)}>저장하기</Button>
      <p className={s.note} role="status">{saved ? `${on.length}개를 저장했어요` : ""}</p>
    </div>
  );
}

export function Radios() {
  const [value, setValue] = useState("문 앞");
  return (
    <fieldset className={s.group}>
      <legend>어디에 둘까요?</legend>
      {["문 앞", "경비실", "택배함"].map((name) => (
        <label key={name} className={s.choice}><input type="radio" name="place" checked={value === name} onChange={() => setValue(name)} />{name}</label>
      ))}
    </fieldset>
  );
}

const kinds = ["여행", "맛집", "숙소", "카페", "전시"];
export function Chips() {
  const [on, setOn] = useState(["맛집", "카페", "전시"]);
  const picked = useRef<HTMLDivElement>(null);
  const toggle = (name: string) => flip(picked.current!, "--uno-time-small", () => setOn(on.includes(name) ? on.filter((n) => n !== name) : [...on, name]));
  return (
    <div className={s.stack}>
      <div className={s.row}>
        {kinds.map((name) => <button key={name} type="button" className={s.chip} aria-pressed={on.includes(name)} onClick={() => toggle(name)}>{name}</button>)}
      </div>
      <p className={s.note}>고른 조건. 누르면 지워져요</p>
      <div className={s.row} ref={picked} style={{ minHeight: "var(--uno-touch)" }}>
        {on.map((name) => <button key={name} type="button" className={s.chip} aria-label={`${name} 지우기`} onClick={() => toggle(name)}>{name}<Icon name="close" /></button>)}
      </div>
    </div>
  );
}

export function Rating() {
  const [score, setScore] = useState(4);
  return (
    <div className={s.stack}>
      <fieldset className={s.stars}>
        <legend>이 책은 어땠나요?</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} data-on={n <= score || undefined}>
            <input type="radio" name="score" aria-label={`5점 중 ${n}점`} checked={score === n} onChange={() => setScore(n)} />
            <Icon name="star" filled={n <= score} />
          </label>
        ))}
      </fieldset>
      <p className={s.inline}><span className={s.gold}><Icon name="star" filled /></span>4.2 <small>(128명)</small></p>
    </div>
  );
}

export function Segmented() {
  const names = ["일", "주", "월"];
  const visits = ["오늘 128명", "이번 주 1,284명", "이번 달 5,920명"];
  const [at, setAt] = useState(1);
  return (
    <div className={s.stack}>
      <fieldset className={s.segmented}>
        <legend className={s.hidden}>기간</legend>
        <span className={s.thumb} style={{ transform: `translateX(${at * 100}%)` }} aria-hidden="true" />
        {names.map((name, i) => <label key={name}><input type="radio" name="period" checked={at === i} onChange={() => setAt(i)} />{name}</label>)}
      </fieldset>
      <p className={s.big}>{visits[at]}</p>
    </div>
  );
}

export function Select() {
  return (
    <div className={s.narrow}>
      <SelectField label="보여 줄 순서" defaultValue="최신순">
        {["추천순", "최신순", "인기순", "댓글 많은 순"].map((name) => <option key={name}>{name}</option>)}
      </SelectField>
    </div>
  );
}

export function Slider() {
  const [value, setValue] = useState(60);
  return (
    <div className={s.narrow}>
      <label className={s.field}>
        <span>소리 크기 <output>{value}</output></span>
        <input type="range" value={value} onChange={(e) => setValue(+e.target.value)} />
      </label>
    </div>
  );
}

export function Stepper() {
  const [min, max] = [1, 5];
  const [count, setCount] = useState(2);
  const step = (by: number) => setCount((n) => Math.min(max, Math.max(min, n + by)));
  return (
    <div className={s.stack}>
      <div className={s.stepper}>
        <Button aria-label="수량 줄이기" aria-disabled={count === min} onClick={() => step(-1)}>−</Button>
        <output>{count}</output>
        <Button aria-label="수량 늘리기" aria-disabled={count === max} onClick={() => step(1)}>+</Button>
      </div>
      <p className={s.note}>한 번에 {min}개부터 {max}개까지 살 수 있어요.</p>
    </div>
  );
}

export function Switches() {
  const [on, setOn] = useState(true);
  const [beta, setBeta] = useState(false);
  const [error, setError] = useState("");
  const fail = () => {
    setBeta(true);
    setError("");
    setTimeout(() => { setBeta(false); setError("인터넷이 끊겨 켜지 못했어요. 연결을 확인하고 다시 켜 주세요."); }, 700);
  };
  return (
    <div className={s.narrow}>
      <label className={s.setting}>알림 받기<input type="checkbox" role="switch" className={s.switch} checked={on} onChange={(e) => setOn(e.target.checked)} /></label>
      <label className={s.setting}>새 기능 먼저 써 보기 (실패하는 예)<input type="checkbox" role="switch" className={s.switch} checked={beta} onChange={fail} /></label>
      <p className={s.error} role="status">{error}</p>
    </div>
  );
}
