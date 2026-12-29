import { useState } from "react";
import s from "./data.module.css";
import { Icon } from "./util";

const posts: [title: string, ...values: (number | null)[]][] = [["제주 카페 다섯 곳", 1840, 3.2, 96], ["비 오는 날의 전시", 1215, 4.8, null], ["혼자 가기 좋은 식당", 960, 2.1, 41], ["겨울 등산 준비물", 730, 5.6, 58]];
const columns = ["방문", "읽은 시간(분)", "반응"];
export function Table() {
  const [sort, setSort] = useState({ by: 0, up: false });
  const rows = posts.toSorted((a, b) => {
    const [x, y] = [a[sort.by + 1] as number | null, b[sort.by + 1] as number | null];
    if (x === null || y === null) return +(x === null) - +(y === null); // 값이 없는 줄은 방향과 상관없이 맨 아래에 둔다
    return sort.up ? x - y : y - x;
  });
  return (
    <div className={s.wide} tabIndex={0} role="region" aria-label="글 성적 표">
      <table className={s.table}>
        <caption>이번 주 글 성적</caption>
        <thead>
          <tr>
            <th scope="col">글</th>
            {columns.map((name, i) => (
              <th key={name} scope="col" aria-sort={sort.by === i ? (sort.up ? "ascending" : "descending") : undefined}>
                <button type="button" data-up={sort.up || undefined} onClick={() => setSort({ by: i, up: sort.by === i && !sort.up })}><Icon name="down" />{name}</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{rows.map(([title, ...values]) => <tr key={title}><th scope="row">{title}</th>{values.map((v, i) => <td key={i}>{v === null ? "–" : i === 1 ? v.toFixed(1) : v.toLocaleString("ko")}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** 그림에만 있는 값을 누구나 읽을 수 있게 같은 값을 표로도 준다 */
const Values = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
  <details className={s.values}>
    <summary>표로 보기<Icon name="down" /></summary>
    <table className={s.table}>
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([name, ...values]) => <tr key={name}><th scope="row">{name}</th>{values.map((v, i) => <td key={i}>{v}</td>)}</tr>)}</tbody>
    </table>
  </details>
);

const days = ["월", "화", "수", "목", "금", "토", "일"];
const now = [120, 135, 128, 160, 152, 188, 210];
const before = [110, 118, 140, 131, 126, 150, 160];
const TOP = 240;
const points = (values: number[]) => values.map((v, i) => `${(i / (values.length - 1)) * 100},${100 - (v / TOP) * 100}`).join(" ");
export function LineChart() {
  const last = days.length - 1;
  const [at, setAt] = useState(last);
  return (
    <div className={s.chart}>
      <strong>날마다의 방문 수</strong>
      <p className={s.legend} data-readout><span>{days[at]}요일</span><span><i />이번 주 <b>{now[at]}명</b></span><span><i data-dash />지난주 <b>{before[at]}명</b></span></p>
      <div
        className={s.plot} role="img" aria-label={`이번 주 방문 수, 월요일 ${now[0]}명에서 일요일 ${now[last]}명으로 늘었어요. 지난주 일요일은 ${before[last]}명이에요.`}
        onPointerMove={(e) => { const { left, width } = e.currentTarget.getBoundingClientRect(); setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - left) / width) * last)))); }}
        onPointerLeave={() => setAt(last)}
      >
        {[0, 100, 200].map((v) => <span key={v} className={s.grid} style={{ bottom: `${(v / TOP) * 100}%` }}>{v}</span>)}
        <span className={s.cross} style={{ left: `${(at / last) * 100}%` }} />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={points(before)} data-dash /><polyline points={points(now)} /></svg>
        <span className={s.point} style={{ left: `${(at / last) * 100}%`, bottom: `${(now[at]! / TOP) * 100}%` }} />
      </div>
      <div className={s.days} aria-hidden="true">{days.map((d) => <span key={d}>{d}</span>)}</div>
      <Values head={["요일", "이번 주", "지난주"]} rows={days.map((d, i) => [d, now[i]!, before[i]!])} />
    </div>
  );
}

const sources: [string, number][] = [["검색", 860], ["이웃 새 글", 430], ["외부 링크", 215], ["직접 방문", 120]];
export const BarChart = () => (
  <div className={s.chart}>
    <strong>어디에서 왔나요?</strong>
    <ul className={s.bars}>
      {sources.map(([name, value]) => <li key={name}><span>{name}</span><span className={s.track}><i data-value={value} aria-hidden="true" style={{ "--share": value / sources[0]![1] } as React.CSSProperties} />{value.toLocaleString("ko")}명</span></li>)}
    </ul>
  </div>
);

const axes: [name: string, mine: number, average: number][] = [["제목", 82, 64], ["구성", 74, 60], ["사진", 38, 66], ["길이", 90, 58], ["꾸준함", 70, 52], ["소통", 56, 61]];
const at = (i: number, value: number) => {
  const turn = (i / axes.length) * 2 * Math.PI;
  return [(160 + Math.sin(turn) * value * 0.9).toFixed(1), (125 - Math.cos(turn) * value * 0.9).toFixed(1)] as const;
};
const shape = (pick: (i: number) => number) => axes.map((_, i) => at(i, pick(i)).join()).join(" ");
export const RadarChart = () => (
  <div className={s.chart}>
    <strong>글의 항목별 점수</strong>
    <p className={s.legend}><span><i />내 글</span><span><i data-dash />평균</span></p>
    <svg className={s.radar} viewBox="0 0 320 250" role="img" aria-label="내 글은 길이가 90점으로 가장 높고 사진이 38점으로 가장 낮아요. 사진과 소통은 평균보다 낮아요.">
      {[25, 50, 75, 100].map((v) => <polygon key={v} points={shape(() => v)} data-line />)}
      {axes.map(([name], i) => { const [x, y] = at(i, 100); return <line key={name} x1="160" y1="125" x2={x} y2={y} />; })}
      <polygon points={shape((i) => axes[i]![2])} data-dash />
      <polygon points={shape((i) => axes[i]![1])} data-mine />
      {axes.map(([name, mine], i) => { const [x, y] = at(i, 112); return <text key={name} x={x} y={+y + 4} textAnchor={i % 3 === 0 ? "middle" : i < 3 ? "start" : "end"}>{name} <tspan>{mine}</tspan></text>; })}
    </svg>
    <Values head={["항목", "내 글", "평균"]} rows={axes} />
  </div>
);
