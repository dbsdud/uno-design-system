"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./tabs.module.css";

type Props = { /** 무엇의 탭인지 */ label: string; tabs: { id: string; label: string; content: ReactNode }[] };

/** 같은 페이지 안에서 내용을 바꾼다. 주소가 바뀌면 탭 대신 링크와 aria-current="page"를 쓴다 */
export function Tabs({ label, tabs }: Props) {
  const base = useId();
  const [chosen, setSelected] = useState(tabs[0]?.id);
  const selected = tabs.some((t) => t.id === chosen) ? chosen : tabs[0]?.id; // 고른 탭이 없어지면 첫 탭
  const list = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tab = list.current!.querySelector<HTMLElement>("[aria-selected=true]");
    if (!tab) return;
    const follow = () => { line.current!.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`; };
    follow();
    const observer = new ResizeObserver(follow); // 글꼴이 늦게 오거나 화면 너비가 바뀌어도 맞춘다
    observer.observe(tab);
    observer.observe(list.current!);
    return () => observer.disconnect();
  }, [selected, tabs]);

  const select = (index: number) => {
    const tab = list.current!.querySelectorAll<HTMLElement>("[role=tab]")[index]!;
    line.current!.dataset.moved = ""; // 처음 자리를 잡을 때는 움직이지 않는다
    setSelected(tabs[index]!.id);
    tab.focus({ preventScroll: true });
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const now = tabs.findIndex((t) => t.id === selected);
    const next = { ArrowRight: (now + 1) % tabs.length, ArrowLeft: (now - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(next);
  };

  return (
    <div className={s.tabs}>
      <div ref={list} role="tablist" aria-label={label} className={s.list} onKeyDown={onKeyDown}>
        {tabs.map((tab, i) => (
          <button key={tab.id} type="button" role="tab" id={`${base}-${tab.id}`} aria-controls={`${base}-${tab.id}-panel`} aria-selected={tab.id === selected} tabIndex={tab.id === selected ? 0 : -1} onClick={() => select(i)}>
            {tab.label}
          </button>
        ))}
        <span ref={line} className={s.line} data-line aria-hidden="true" />
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} role="tabpanel" id={`${base}-${tab.id}-panel`} aria-labelledby={`${base}-${tab.id}`} hidden={tab.id !== selected} tabIndex={0} className={s.panel}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}
