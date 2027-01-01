import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { Button } from "../../../uno-design/components/button";
import { TextField } from "../../../uno-design/components/text-field";
import s from "./demos.module.css";
import { flip, Icon, ms, reduced, useWork } from "./util";

export function Anticipation() {
  const [sent, setSent] = useState(0);
  return (
    <div className={s.stack}>
      <Button variant="primary" onClick={() => setSent((n) => n + 1)}><span key={sent} className={sent ? s.launch : undefined}><Icon name="send" /></span>보내기</Button>
      <p className={s.note} role="status">{sent ? `${sent}번째 메시지를 보냈어요` : ""}</p>
    </div>
  );
}

export function CheckDraw() {
  const [paid, setPaid] = useState(false);
  return (
    <div className={s.stack}>
      <div className={s.result} role="status">
        {paid && <><svg className={s.check} viewBox="0 0 48 48" width="56" height="56" aria-hidden="true"><circle cx="24" cy="24" r="22" pathLength="1" /><path d="M14 24.500l7 7 13-14" pathLength="1" /></svg><strong>결제가 끝났어요</strong></>}
      </div>
      <Button variant={paid ? "secondary" : "primary"} onClick={() => setPaid(!paid)}>{paid ? "처음으로" : "결제하기"}</Button>
    </div>
  );
}

function MorphButton() {
  const { state, run } = useWork(2200);
  const text = state === "late" ? "결제하는 중" : state === "done" ? "결제했어요" : "";
  return (
    <>
      <button type="button" className={s.morph} data-state={state} aria-label="24,900원 결제하기" aria-disabled={state !== "idle" || undefined} onClick={state === "idle" ? run : undefined}>
        <span>24,900원 결제하기</span>
        <span className={s.calmText}>{text}</span>
        <i className={s.spinner} />
        <Icon name="check" />
      </button>
      <p className={s.note} role="status">{text}</p>
    </>
  );
}
export function Morph() {
  const [round, setRound] = useState(0);
  return (
    <div className={s.stackSmall}>
      <MorphButton key={round} />
      <Button variant="ghost" onClick={() => setRound(round + 1)}>처음으로</Button>
    </div>
  );
}

const colors = ["brand", "success", "warning", "danger", "info"];
export function Confetti() {
  const [round, setRound] = useState(0);
  return (
    <div className={s.stack}>
      <p className={s.big} role="status">{round ? "첫 글을 올렸어요. 축하해요!" : ""}</p>
      <Button variant="primary" onClick={() => setRound(round + 1)}>첫 글 올리기</Button>
      {round > 0 && (
        <div key={round} className={s.confetti} aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => {
            const angle = (i / 28) * Math.PI * 2;
            const far = 70 + ((i * 37) % 60);
            return <i key={i} style={{ "--x": `${Math.cos(angle) * far}px`, "--y": `${Math.sin(angle) * far * 0.7}px`, "--turn": `${(i * 83) % 360}deg`, background: `var(--uno-${colors[i % 5]})` } as CSSProperties} />;
          })}
        </div>
      )}
    </div>
  );
}

function Toggle({ kind }: { kind: "fade" | "scale" | "slide" }) {
  const [on, setOn] = useState(true);
  return (
    <div className={s.stage}>
      <Button aria-expanded={on} onClick={() => setOn(!on)}>{on ? "숨기기" : "보이기"}</Button>
      <div className={s.clip}><div className={s.box} data-kind={kind} data-on={on || undefined}>{{ fade: "제자리에서 나타나요", scale: "버튼 쪽 모서리에서 커져요", slide: "오른쪽에서 왔다가 오른쪽으로 가요" }[kind]}</div></div>
    </div>
  );
}
export const Fade = () => <Toggle kind="fade" />;
export const Scale = () => <Toggle kind="scale" />;
export const Slide = () => <Toggle kind="slide" />;

export function ListReorder() {
  const [items, setItems] = useState(["장보기", "빨래 개기", "책 반납", "운동"]);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const move = (from: number, by: number) => {
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    [next[from], next[to]] = [next[to]!, next[from]!];
    flip(list.current!, "--uno-time-panel", () => { setItems(next); setSaid(`${items[from]}, ${to + 1}번째로 옮겼어요`); });
  };
  return (
    <div className={s.narrow}>
      <ul ref={list} className={s.order}>
        {items.map((name, i) => (
          <li key={name}>
            <span>{name}</span>
            <Button variant="ghost" aria-label={`${name} 위로`} aria-disabled={i === 0} onClick={() => move(i, -1)}>↑</Button>
            <Button variant="ghost" aria-label={`${name} 아래로`} aria-disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</Button>
          </li>
        ))}
      </ul>
      <p className={s.note} role="status">{said}</p>
    </div>
  );
}

export function PressFeedback() {
  return (
    <div className={s.stack}>
      <div className={s.row}>
        <Button variant="primary">반응하는 버튼</Button>
        <button type="button" className={s.dead}>반응 없는 버튼</button>
      </div>
      <p className={s.note}>둘 다 꾹 눌러 비교해 보세요.</p>
    </div>
  );
}

function Digit({ value, up }: { value: string; up: boolean }) {
  const [[old, now], set] = useState(["", value]);
  if (now !== value) set([now, value]);
  return (
    <span className={s.digit} style={{ "--from": up ? "100%" : "-100%", "--to": up ? "-100%" : "100%" } as CSSProperties}>
      {old && <span key={`${old}${now}`} className={s.digitOut}>{old}</span>}
      <span key={now} className={old ? s.digitIn : undefined}>{now}</span>
    </span>
  );
}

export function RollingNumber() {
  const [[old, value], set] = useState([12850, 12850]);
  const change = (by: number) => set([value, value + by]);
  const text = value.toLocaleString("ko-KR");
  return (
    <div className={s.stack}>
      <p className={s.big}>
        <span aria-hidden="true" className={s.rolling}>{[...text].map((c, i) => <Digit key={text.length - i} value={c} up={value >= old} />)}</span>
        <span className={s.hidden} role="status">{text}</span>원
      </p>
      <div className={s.row}><Button onClick={() => change(-1200)}>1,200원 쓰기</Button><Button onClick={() => change(3500)}>3,500원 넣기</Button></div>
    </div>
  );
}

export function Shake() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);
  return (
    <form
      className={s.narrow} noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (code === "1234") { setError(""); return; }
        setError("숫자 네 자리가 맞지 않아요. 시연용 번호는 1234예요.");
        if (!reduced()) box.current!.animate({ transform: ["none", "translateX(-5px)", "translateX(5px)", "translateX(-4px)", "none"] }, { duration: ms("--uno-time-panel") });
      }}
    >
      <div ref={box}><TextField label="확인 번호" inputMode="numeric" autoComplete="off" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }} error={error} hint="틀린 번호를 넣고 확인을 눌러 보세요" /></div>
      <div className={s.row}><Button type="submit" variant="primary">확인</Button></div>
    </form>
  );
}

const photos = [{ name: "새벽 바다", turn: 0 }, { name: "늦은 오후", turn: 110 }, { name: "숲길", turn: 220 }];
export function SharedElement() {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const change = (next: number | null, back: number) => {
    const update = () => {
      flushSync(() => setOpen(next));
      root.current!.querySelector<HTMLElement>(next === null ? `[data-photo="${back}"]` : "h3")!.focus({ preventScroll: true });
    };
    if (reduced() || !document.startViewTransition) { update(); return; }
    document.documentElement.style.setProperty("--shared-time", `var(--uno-time-screen${next === null ? "-out" : ""})`);
    document.startViewTransition(update).finished.catch(() => {}); // 도중에 또 누르면 앞의 전환은 건너뛴다
  };
  const look = (i: number, big: boolean) => ({ "--turn": photos[i]!.turn, viewTransitionName: `photo-${i}`, height: big ? "14rem" : "6rem" }) as CSSProperties;
  return (
    <div ref={root} className={s.shared}>
      {open === null ? (
        <div className={s.photos}>{photos.map((p, i) => <button key={p.name} type="button" data-photo={i} onClick={() => change(i, i)}><span className={s.picture} style={look(i, false)} />{p.name}</button>)}</div>
      ) : (
        <div>
          <span className={s.picture} style={look(open, true)} />
          <h3 tabIndex={-1}>{photos[open]!.name}</h3>
          <Button onClick={() => change(null, open)}>목록으로</Button>
        </div>
      )}
    </div>
  );
}

export function Spring() {
  const [right, setRight] = useState(false);
  const ball = useRef<HTMLSpanElement>(null);
  const body = useRef({ x: 0, v: 0 });
  useEffect(() => {
    const target = right ? 1 : 0;
    const draw = () => { ball.current!.style.transform = `translateX(${body.current.x * 160}px)`; };
    if (reduced()) { body.current = { x: target, v: 0 }; draw(); return; }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const b = body.current;
      for (let left = Math.min(now - last, 64); left > 0; left -= 4) { // 화면 주사율이 달라도 같은 움직임이 되게 잘게 나눈다
        const dt = Math.min(left, 4) / 1000;
        b.v += (-300 * (b.x - target) - 26 * b.v) * dt; // 뻣뻣함 300, 저항 26
        b.x += b.v * dt;
      }
      last = now;
      if (Math.abs(b.v) < 0.005 && Math.abs(b.x - target) < 0.001) { body.current = { x: target, v: 0 }; draw(); return; }
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [right]);
  return (
    <div className={s.stack}>
      <div className={s.track}><span ref={ball} /></div>
      <Button onClick={() => setRight(!right)}>반대로 보내기</Button>
      <p className={s.note}>움직이는 도중에 눌러도 속도를 이어받아요.</p>
    </div>
  );
}

export function Stagger() {
  const [round, setRound] = useState(0);
  return (
    <div className={s.narrow}>
      <ul key={round} className={s.stagger}>{Array.from({ length: 8 }, (_, i) => <li key={i} style={{ "--i": Math.min(i, 5) } as CSSProperties}>{i + 1}번째 소식</li>)}</ul>
      <div className={s.row}><Button onClick={() => setRound(round + 1)}>다시 보기</Button></div>
    </div>
  );
}
