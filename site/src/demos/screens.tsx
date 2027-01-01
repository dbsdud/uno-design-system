import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "../../../uno-design/components/button";
import { Chip } from "../../../uno-design/components/chip";
import { hideOnScroll } from "../hide-on-scroll";
import s from "./demos.module.css";
import { Icon, type IconName } from "./util";

const Lines = ({ count, name, add = 0 }: { count: number; name: string; add?: number }) => (
  <ul className={s.rows}>{Array.from({ length: count + add }, (_, i) => <li key={count + add - i} data-last={i === count + add - 1 || undefined}>{i < add ? `새 ${name} ${add - i}` : `${i - add + 1}번째 ${name}`}</li>)}</ul>
);

const trips = ["제주의 바다", "강릉의 아침", "경주의 골목", "여수의 밤", "속초의 시장", "전주의 한옥", "부산의 언덕", "춘천의 호수"];
/** 막대 뒤로 지나갈 글과 사진 */
const Feed = () => (
  <ul className={s.feed}>{trips.map((name, i) => <li key={name}><div className={s.picture} role="img" aria-label={name} style={{ "--turn": `${i * 40}` } as CSSProperties} />{name}에서 보낸 하루를 사진과 글로 남겼어요.</li>)}</ul>
);
const Translucent = ({ on, set }: { on: boolean; set: (on: boolean) => void }) => (
  <label className={s.setting}>반투명<input type="checkbox" role="switch" className={s.switch} checked={on} onChange={(e) => set(e.target.checked)} /></label>
);

const screens: [string, IconName][] = [["홈", "home"], ["검색", "search"], ["찜", "heart"], ["내 정보", "user"]];
export function TabBar() {
  const [at, setAt] = useState("홈");
  const [translucent, setTranslucent] = useState(false);
  return (
    <div className={s.stack}>
      <div className={s.phone}>
        <div className={s.screen} tabIndex={0} role="region" aria-label={`${at} 화면`}><strong>{at}</strong><Feed /></div>
        <nav className={s.tabbar} aria-label="주요 화면" data-translucent={translucent || undefined}>
          {screens.map(([name, icon]) => <a key={name} href={`?screen=${name}`} aria-current={name === at ? "page" : undefined} onClick={(e) => { e.preventDefault(); setAt(name); }}><Icon name={icon} />{name}</a>)}
        </nav>
      </div>
      <Translucent on={translucent} set={setTranslucent} />
    </div>
  );
}

export function StickyHeader() {
  const [translucent, setTranslucent] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => hideOnScroll(bar.current!, screen.current!), []);
  return (
    <div className={s.stack}>
      <div className={s.phone}>
        <div ref={screen} className={s.screen} tabIndex={0} role="region" aria-label="글 목록 화면">
          <header ref={bar} className="sticky" data-translucent={translucent || undefined}><strong>여행 기록</strong><Button variant="ghost" aria-label="검색"><Icon name="search" /></Button></header>
          <Feed />
        </div>
      </div>
      <Translucent on={translucent} set={setTranslucent} />
    </div>
  );
}

export function FloatingButton() {
  const [added, setAdded] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  return (
    <div className={s.phone}>
      <Button variant="primary" className={s.fab} onClick={() => { setAdded(added + 1); list.current!.scrollTop = 0; }}><Icon name="edit" />글쓰기</Button>
      <div ref={list} className={s.screen} tabIndex={0} role="region" aria-label="글 목록 화면"><Lines count={12} name="글" add={added} /></div>
    </div>
  );
}

export function BottomAction() {
  const [note, setNote] = useState("");
  return (
    <div className={s.stack}>
      <div className={s.phone}>
        <div className={s.screen} tabIndex={0} role="region" aria-label="상품 화면"><strong>제주 감귤 3kg</strong><Lines count={10} name="설명" /></div>
        <div className={s.action}><span><small>모두</small><strong>18,900원</strong></span><Button variant="primary" onClick={() => setNote("시연이라 실제로 구매하지 않아요.")}>구매하기</Button></div>
      </div>
      <p className={`${s.note} ${s.inline}`} role="status">{note}</p>
    </div>
  );
}

export function CoachMark() {
  const [open, setOpen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); box.current!.querySelector<HTMLElement>("[data-target]")!.focus(); };
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  return (
    <div className={s.stack}>
      <div ref={box} className={s.coach} style={{ width: "100%" }}>
        <Button variant="ghost">내 글</Button>
        <Button data-target onClick={() => setOpen(false)}><span className={s.inline}><Icon name="bookmark" />저장한 글</span></Button>
        {open && (
          <div className={s.mark} role="dialog" aria-label="새 기능 안내">
            <p>저장한 글을 이제 여기에서 모아 볼 수 있어요.</p>
            <button type="button" onClick={close}>알겠어요</button>
          </div>
        )}
      </div>
      <Button onClick={() => setOpen(true)}>안내 다시 보기</Button>
    </div>
  );
}

const questions = [["어떤 글을 좋아하세요?", "여러 개를 골라도 돼요.", ["여행", "맛집", "전시", "책", "운동"]], ["새 글을 언제 알려 드릴까요?", "하나만 고르세요.", ["바로", "하루에 한 번", "받지 않음"]], ["어떤 글부터 볼까요?", "하나만 고르세요.", ["새로 나온 글", "많이 읽은 글"]]] as const;
export function Onboarding() {
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string[][]>([[], [], []]);
  const [end, setEnd] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) title.current!.focus(); moved.current = false; }, [at, end]);
  const go = (to: number, message = "") => { moved.current = true; setAt(to); setEnd(message); };
  if (end) {
    return (
      <div className={s.onboard}>
        <h2 ref={title} tabIndex={-1}>{end}</h2>
        <p>고른 것은 나중에 설정에서 바꿀 수 있어요.</p>
        <div><Button onClick={() => { setPicked([[], [], []]); go(0); }}>처음부터 보기</Button></div>
      </div>
    );
  }
  const [question, hint, answers] = questions[at]!;
  const pick = (answer: string) => setPicked(picked.map((p, i) => (i !== at ? p : p.includes(answer) ? p.filter((a) => a !== answer) : at ? [answer] : [...p, answer])));
  const final = at === questions.length - 1;
  return (
    <div className={s.onboard}>
      <div className={s.setting}><p>{questions.length}단계 중 {at + 1}단계</p><Button variant="ghost" onClick={() => go(0, "건너뛰었어요")}>건너뛰기</Button></div>
      <ol className={s.steps} aria-hidden="true">{questions.map((q, i) => <li key={q[0]}><span data-on={i <= at || undefined} /></li>)}</ol>
      <h2 ref={title} tabIndex={-1}>{question}</h2>
      <p>{hint}</p>
      <div className={s.answers} role={at ? "radiogroup" : "group"} aria-label={question}>{answers.map((a) => at
        ? <label key={a} className={s.choice}><input type="radio" name="answer" checked={picked[at]!.includes(a)} onChange={() => pick(a)} />{a}</label>
        : <Chip key={a} pressed={picked[at]!.includes(a)} onClick={() => pick(a)}>{a}</Chip>)}</div>
      <div className={s.setting}>
        <Button aria-disabled={at === 0} onClick={() => at && go(at - 1)}>이전</Button>
        <Button variant="primary" onClick={() => (final ? go(0, "준비가 끝났어요") : go(at + 1))}>{final ? "시작하기" : "다음"}</Button>
      </div>
    </div>
  );
}
