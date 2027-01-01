import { useRef, useState } from "react";
import { Button } from "../../../uno-design/components/button";
import { Chip } from "../../../uno-design/components/chip";
import { DatePicker } from "../../../uno-design/components/date-picker";
import { DateRangePicker } from "../../../uno-design/components/date-range-picker";
import { weekday } from "../../../uno-design/components/dates";
import { Modal } from "../../../uno-design/components/modal";
import { Select as SelectField } from "../../../uno-design/components/select";
import { SuggestedInput } from "../../../uno-design/components/suggested-input";
import { Slider as SliderField } from "../../../uno-design/components/slider";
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
        {kinds.map((name) => <Chip key={name} pressed={on.includes(name)} onClick={() => toggle(name)}>{name}</Chip>)}
      </div>
      <p className={s.note}>고른 조건. 누르면 지워져요</p>
      <div className={s.row} ref={picked} style={{ minHeight: "var(--uno-touch)" }}>
        {on.map((name) => <Chip key={name} removable onClick={() => toggle(name)}>{name}</Chip>)}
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
  return <div className={s.narrow}><SliderField label="소리 크기" defaultValue={60} /></div>;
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

const requests = [{ value: "문 앞에 놓아 주세요", label: "문 앞" }, { value: "경비실에 맡겨 주세요", label: "경비실" }, { value: "도착하기 10분 전에 전화하고, 안 받으면 문 앞에 놓아 주세요", label: "자세히" }];
const labels = ["여행", "맛집", "기록"].map((name) => ({ value: name, label: name }));
const places = ["집", "회사", "쉬는 날"].map((name) => ({ value: name, label: name }));
export function Suggested() {
  const [request, setRequest] = useState("");
  const [picked, setPicked] = useState(["맛집"]);
  const [days, setDays] = useState<Record<string, string>>({ 월요일: "", 화요일: "" });
  return (
    <div className={s.narrow}>
      <SuggestedInput label="배달 요청" value={request} onChange={setRequest} suggestions={requests} maxLength={30} />
      <SuggestedInput multiple label="라벨" hint="직접 쓰고 Enter나 쉼표를 누르면 더해져요" value={picked} onChange={setPicked} suggestions={labels} />
      <p className={s.note}>같은 칸이 되풀이되면 초점이 있는 칸에만 추천을 보여요</p>
      {Object.keys(days).map((day) => (
        <SuggestedInput key={day} label={day} showSuggestions="focus" value={days[day]!} onChange={(v) => setDays({ ...days, [day]: v })} suggestions={places} />
      ))}
    </div>
  );
}

const weekend = (date: string) => [0, 6].includes(weekday(date));
export function Dates() {
  const [booking, setBooking] = useState("2026-12-29");
  const [visit, setVisit] = useState("");
  const [due, setDue] = useState("");
  const [open, setOpen] = useState(false);
  return (
    <div className={s.narrow}>
      <DatePicker label="예약일" value={booking} onChange={setBooking} />
      <DatePicker label="방문일" hint="2027년까지, 평일에만 갈 수 있어요" value={visit} onChange={setVisit} min="2026-12-01" max="2027-12-31" isDisabled={weekend} />
      <Button onClick={() => setOpen(true)}>창에서 고르기</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="마감일 정하기" footer={<Button variant="primary" onClick={() => setOpen(false)}>정하기</Button>}>
        <DatePicker label="마감일" value={due} onChange={setDue} />
      </Modal>
    </div>
  );
}

const quick = [{ label: "최근 7일", from: "2026-12-23", to: "2026-12-29" }, { label: "이번 달", from: "2026-12-01", to: "2026-12-31" }, { label: "올해", from: "2026-01-01", to: "2026-12-31" }];
const full = (date: string) => date === "2027-01-05";
export function Ranges() {
  const [search, setSearch] = useState({ from: "2026-12-01", to: "2026-12-29" });
  const [stay, setStay] = useState({ from: "", to: "" });
  return (
    <div className={s.narrow}>
      <DateRangePicker label="조회 기간" value={search} onChange={setSearch} presets={quick} maxDays={31} />
      <DateRangePicker label="숙박 기간" hint="1월 5일은 예약이 찼어요" value={stay} onChange={setStay} min="2026-12-29" isDisabled={full} blockDisabledInside minDays={2} />
    </div>
  );
}

const fruits = ["사과", "바나나", "포도", "복숭아", "수박"];
export function SearchField() {
  const [query, setQuery] = useState("");
  const box = useRef<HTMLInputElement>(null);
  const found = fruits.filter((name) => name.includes(query.trim()));
  return (
    <div className={s.narrow}>
      <div className={s.search}>
        <Icon name="search" />
        <input ref={box} type="search" aria-label="과일 검색" placeholder="예: 사과" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
        {query && <button type="button" aria-label="검색어 비우기" onClick={() => { setQuery(""); box.current!.focus(); }}><Icon name="close" /></button>}
      </div>
      <p className={s.note} role="status">{found.length ? `${found.length}개` : `「${query.trim()}」을 찾지 못했어요`}</p>
      <ul className={s.rows}>{found.map((name) => <li key={name}>{name}</li>)}</ul>
    </div>
  );
}
