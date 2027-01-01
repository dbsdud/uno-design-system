import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../../../uno-design/components/button";
import s from "./demos.module.css";
import { Icon } from "./util";

const places = ["강릉", "거제", "경주", "고양", "광주", "구미", "군산", "김해", "대구", "대전", "목포", "부산", "부천", "서울", "성남", "세종", "속초", "수원", "여수", "울산", "인천", "전주", "제주", "창원", "청주", "춘천", "통영", "평창", "포항"];
export function Combobox() {
  const id = useId();
  const [value, setValue] = useState("서울");
  const [text, setText] = useState(value);
  const [typed, setTyped] = useState(false);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const list = useRef<HTMLUListElement>(null);
  const found = typed ? places.filter((name) => name.includes(text.trim())) : places; // 열기만 했을 때는 모두 보여 준다
  const show = () => { if (!open) { setOpen(true); setAt(places.indexOf(value)); } };
  const finish = (next: string) => { setValue(next); setText(next); setTyped(false); setOpen(false); setAt(-1); };
  useEffect(() => { if (open && at >= 0) list.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [open, at]);
  return (
    <div className={s.combo}>
      <label htmlFor={id}>사는 곳</label>
      <div>
        <input
          id={id} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={open && found[at] ? `${id}-${found[at]}` : undefined} autoComplete="off" value={text}
          onClick={show} onBlur={() => finish(value)}
          onChange={(e) => { setText(e.target.value); setTyped(true); setOpen(true); setAt(-1); }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return; // 한글을 조합하는 중의 Enter는 글자를 끝내는 것이다
            const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
            if (step) { e.preventDefault(); if (open) setAt((n) => (found.length ? (Math.max(n, step > 0 ? -1 : 0) + step + found.length) % found.length : -1)); else show(); }
            else if (e.key === "Enter" && open) { e.preventDefault(); if (found[at]) finish(found[at]); }
            else if (e.key === "Escape" && open) { e.preventDefault(); finish(value); }
          }}
        />
        <Icon name="down" />
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label="사는 곳" hidden={!open || !found.length}>
          {found.map((name, i) => <li key={name} id={`${id}-${name}`} role="option" aria-selected={name === value} data-at={i === at || undefined} onPointerDown={(e) => e.preventDefault()} onClick={() => finish(name)}>{name}{name === value && <Icon name="check" />}</li>)}
        </ul>
      </div>
      <p className={s.note} role="status">{open && typed ? (found.length ? `${found.length}곳` : `「${text.trim()}」에 맞는 곳을 찾지 못했어요`) : ""}</p>
    </div>
  );
}

const LIMIT = 100;
export function TextArea() {
  const id = useId();
  const [text, setText] = useState("");
  const over = text.length - LIMIT;
  return (
    <div className={s.area}>
      <label htmlFor={id}>자기소개</label>
      <textarea id={id} rows={3} value={text} aria-invalid={over > 0 || undefined} aria-describedby={`${id}-count ${id}-note`} onChange={(e) => setText(e.target.value)} />
      <div><p id={`${id}-note`} aria-live="polite">{over > 0 ? `${over}자를 줄여 주세요` : ""}</p><span id={`${id}-count`}>{text.length} / {LIMIT}자</span></div>
    </div>
  );
}

type Upload = { id: number; name: string; done: number; problem?: string; retry?: boolean };
const MAX = 10; // MB
export function FileUpload() {
  const [files, setFiles] = useState<Upload[]>([{ id: 1, name: "여행.png", done: 100 }, { id: 2, name: "바다.jpg", done: 40, problem: "연결이 끊겼어요", retry: true }]);
  const [over, setOver] = useState(false);
  const [news, setNews] = useState("");
  const nextId = useRef(3);
  const list = useRef<HTMLUListElement>(null);
  const timers = useRef(new Set<ReturnType<typeof setInterval>>());
  useEffect(() => () => timers.current.forEach(clearInterval), []);
  const send = ({ id, name }: Upload) => {
    let done = 0;
    const timer = setInterval(() => {
      done += 25;
      setFiles((all) => all.map((f) => (f.id === id ? { id, name, done } : f)));
      if (done < 100) return;
      clearInterval(timer);
      timers.current.delete(timer);
      setNews(`${name} 올렸어요`);
    }, 200);
    timers.current.add(timer);
  };
  const add = (picked: FileList | null) => {
    const added = [...(picked ?? [])].map((file): Upload => ({ id: nextId.current++, name: file.name, done: 0, problem: !file.type.startsWith("image/") ? "사진만 올릴 수 있어요" : file.size > MAX * 1024 ** 2 ? `${MAX}MB보다 커요` : undefined }));
    setFiles((all) => [...all, ...added]);
    setNews(added.filter((f) => f.problem).map((f) => `${f.name}: ${f.problem}`).join(", "));
    added.filter((f) => !f.problem).forEach(send);
  };
  const retry = (file: Upload) => {
    setFiles((all) => all.map((f) => (f.id === file.id ? { id: f.id, name: f.name, done: 0 } : f)));
    list.current!.focus(); // 누른 버튼이 사라지므로 초점을 목록에 둔다
    send(file);
  };
  return (
    <div className={s.upload}>
      <label data-over={over || undefined} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}>
        <input type="file" accept="image/*" multiple className={s.hidden} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <strong>사진을 끌어 놓거나 눌러서 고르세요</strong>
        <small>PNG, JPG처럼 사진 파일만, 하나에 {MAX}MB까지</small>
      </label>
      <ul ref={list} tabIndex={-1} aria-label="고른 파일">
        {files.map((f) => (
          <li key={f.id}>
            <span>{f.name}</span>
            {f.problem ? <small data-problem>{f.problem}</small> : f.done < 100 ? <progress max={100} value={f.done} aria-label={`${f.name} 올리는 중`} /> : <small>올렸어요</small>}
            {f.retry && <Button aria-label={`${f.name} 다시 시도`} onClick={() => retry(f)}>다시 시도</Button>}
          </li>
        ))}
      </ul>
      <p className={s.hidden} role="status">{news}</p>
      <p className={s.note}>시연이라 파일을 어디에도 보내지 않아요.</p>
    </div>
  );
}

const services = ["가나", "다라", "마바"];
export function SocialLogin() {
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const enter = (name: string) => {
    if (busy) return;
    setBusy(name);
    setNote("");
    timer.current = setTimeout(() => { setBusy(""); setNote("시연이라 실제로 로그인하지 않아요."); }, 900);
  };
  return (
    <div className={s.social}>
      {services.map((name, i) => (
        <div key={name}>
          <Button loading={busy === name} loadingLabel={`${name} 계정 확인하는 중`} aria-disabled={!!busy} aria-describedby={i ? undefined : "last-used"} onClick={() => enter(name)}><i aria-hidden="true">{name[0]}</i>{name}로 계속하기</Button>
          {i === 0 && <small id="last-used">지난번에 사용</small>}
        </div>
      ))}
      <p className={s.note} role="status">{note}</p>
    </div>
  );
}
