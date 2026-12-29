// 첫 화면의 미리보기 그림. 160×100 칸에 같은 도형만 써서 그린다. 색은 .thumb 안의 클래스가 정한다(layouts/base.css)
const box = (x: number, y: number, w: number, h: number, c = "s", r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const bar = (x: number, y: number, w: number, c = "m", h = 6) => box(x, y, w, h, c, h / 2);
const dot = (x: number, y: number, r: number, c = "p") => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const line = (d: string, c = "l") => `<path d="${d}" class="${c}"/>`;
const text = (x: number, y: number, t: string, c = "k", size = 13) => `<text x="${x}" y="${y}" font-size="${size}" class="${c}">${t}</text>`;
const each = <T>(items: T[], draw: (item: T, i: number) => string) => items.map(draw).join("");
/** (x, y)를 왼쪽 위로 두고 24칸짜리 그림을 k배로 놓는다 */
const icon = (d: string, x: number, y: number, k: number, c: string) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}" class="${c}"/></g>`;

const HEART = "M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11Z";
const STAR = "M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8Z";
const RIBBON = "M7 4h10v16l-5-4-5 4Z";
const BELL = "M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15ZM10 20.500h4";

const check = (x: number, y: number, c = "lw") => line(`M${x - 5} ${y}l4 4 7-8`, c);
const arrow = (x: number, y: number, dx: number, dy: number) => {
  const [ux, uy] = [Math.sign(dx), Math.sign(dy)];
  const [ex, ey] = [x + dx, y + dy];
  return line(`M${x} ${y}L${ex} ${ey}M${ex - ux * 5 + uy * 5} ${ey - uy * 5 + ux * 5}L${ex} ${ey}L${ex - ux * 5 - uy * 5} ${ey - uy * 5 - ux * 5}`, "lm");
};
const phone = (inside: string) => box(50, 8, 60, 84, "s", 9) + inside;
const page = (inside: string) => box(24, 12, 112, 76) + inside;
const rows = (ys: number[], x = 60, w = 40) => each(ys, (y, i) => bar(x, y, w - (i % 2) * 10));
const ring = (x: number, y: number, r: number, share: number) => {
  const a = share * 2 * Math.PI;
  return `<circle cx="${x}" cy="${y}" r="${r}" class="track"/>` + line(`M${x} ${y - r}A${r} ${r} 0 ${share > 0.5 ? 1 : 0} 1 ${(x + r * Math.sin(a)).toFixed(1)} ${(y - r * Math.cos(a)).toFixed(1)}`, "lb");
};

export const thumbs: Record<string, string> = {
  // 입력·선택
  button: box(40, 34, 80, 32, "p", 8) + text(80, 54.500, "저장하기", "w"),
  checkbox: box(44, 24, 20, 20, "p", 5) + check(53, 34) + bar(74, 31, 44) + box(44, 56, 20, 20, "s", 5) + bar(74, 63, 34),
  chip: box(18, 38, 38, 24, "s", 12) + text(37, 54.500, "여행") + box(61, 38, 38, 24, "q", 12) + text(80, 54.500, "맛집", "b") + box(104, 38, 38, 24, "s", 12) + text(123, 54.500, "카페"),
  radio: each([24, 50, 76], (y, i) => dot(48, y, 9, i === 1 ? "p" : "s") + (i === 1 ? dot(48, y, 3.500, "w") : "") + bar(68, y - 3, 52 - i * 8)),
  rating: each([0, 1, 2, 3, 4], (i) => icon(STAR, 16 + i * 26, 38, 1, i < 4 ? "star" : "lm")),
  "segmented-control": box(26, 34, 108, 32, "m", 9) + box(64, 37, 34, 26, "s", 7) + text(45, 54.500, "일", "u") + text(81, 54.500, "주", "b") + text(116, 54.500, "월", "u"),
  select: box(28, 34, 104, 32) + text(56, 54.500, "최신순") + line("M112 48l5 5 5-5"),
  slider: bar(26, 47, 66, "p") + bar(92, 47, 42) + dot(92, 50, 11, "s") + dot(92, 50, 6),
  stepper: box(30, 35, 30, 30) + line("M40 50h10") + text(80, 55.500, "2", "k", 16) + box(100, 35, 30, 30) + line("M110 50h10M115 45v10"),
  switch: box(54, 36, 52, 28, "p", 14) + dot(92, 50, 11, "w"),
  "text-field": bar(28, 24, 28) + box(28, 38, 104, 32, "sb") + bar(38, 51, 40, "k") + line("M84 46v16", "lb"),

  "suggested-input": box(28, 20, 104, 30, "sb") + bar(38, 32, 34, "k") + box(28, 58, 32, 20, "q", 10) + bar(36, 65.500, 16, "p", 5) + box(64, 58, 32, 20, "s", 10) + bar(72, 65.500, 16, "m", 5) + box(100, 58, 32, 20, "s", 10) + bar(108, 65.500, 16, "m", 5),
  "date-picker": box(34, 8, 92, 84, "s", 8) + bar(64, 17, 32, "k") + dot(80, 60, 8, "p") + each([34, 47, 60, 73], (y) => each([48, 64, 80, 96, 112], (x) => (x === 80 && y === 60 ? dot(x, y, 2, "w") : dot(x, y, 2.500, "m")))),
  "date-range-picker": box(34, 8, 92, 84, "s", 8) + bar(64, 17, 32, "k") + box(56, 52, 48, 16, "q", 8) + dot(64, 60, 8, "p") + dot(96, 60, 8, "p") + each([34, 47, 73], (y) => each([48, 64, 80, 96, 112], (x) => dot(x, y, 2.500, "m"))) + dot(48, 60, 2.500, "m") + dot(112, 60, 2.500, "m") + dot(80, 60, 2.500, "p") + dot(64, 60, 2, "w") + dot(96, 60, 2, "w"),
  "search-field": box(24, 34, 112, 32, "sb", 8) + line("M43 55a7 7 0 1 0 0-14 7 7 0 0 0 0 14M48 53l5 5", "lm") + bar(62, 47, 38, "k") + line("M119 46l8 8M127 46l-8 8", "lm"),
  combobox: box(28, 14, 104, 26, "sb") + bar(38, 24, 24, "k") + line("M66 21v12", "lb") + box(28, 46, 104, 42, "s", 6) + box(32, 50, 96, 15, "q", 4) + bar(40, 54.500, 36, "p") + bar(40, 73, 46),
  textarea: bar(28, 14, 28) + box(28, 27, 104, 58, "sb") + bar(38, 38, 82, "k") + bar(38, 50, 72, "k") + bar(38, 62, 30, "k") + line("M118 80l9-9M124 80l3-3", "lm"),
  "file-upload": box(28, 16, 104, 68, "dash", 9) + line("M80 58V34M70 43l10-10 10 10", "lb") + bar(58, 67, 44),
  "social-login": each([0, 1, 2], (i) => box(30, 14 + i * 26, 100, 20, "s", 5) + dot(43, 24 + i * 26, 5, (["p", "a", "k"] as const)[i]) + bar(56, 21 + i * 26, 52)),

  // 반응 버튼
  "copy-button": box(20, 34, 120, 32, "s", 8) + bar(32, 47, 58) + icon("M9 9h11v11H9ZM5 15H4V4h11v1", 106, 38, 1, "l"),
  bookmark: icon(RIBBON, 20, 26, 2, "lm") + arrow(70, 50, 18, 0) + icon(RIBBON, 92, 26, 2, "k"),
  "double-tap-like": box(36, 12, 88, 76, "q", 8) + icon(HEART, 53, 21, 2.250, "d"),
  "like-button": icon(HEART, 18, 26, 2, "lm") + arrow(70, 50, 18, 0) + icon(HEART, 94, 26, 2, "d"),
  "wishlist-button": box(32, 33, 96, 34, "s", 8) + icon(HEART, 42, 39, 0.900, "d") + text(92, 54.500, "찜하기"),

  // 띄우는 창·알림
  "bottom-sheet": phone(rows([20, 32]) + line("M50 52v31a9 9 0 0 0 9 9h42a9 9 0 0 0 9-9V52a8 8 0 0 0-8-8H58a8 8 0 0 0-8 8Z", "sb") + bar(72, 49, 16, "m", 3) + bar(60, 60, 30, "k") + box(60, 74, 40, 11, "p", 4)),
  banner: page(box(32, 20, 96, 20, "warn", 5) + bar(40, 27, 42, "k") + box(100, 24, 22, 12, "s", 3) + rows([52, 64, 76], 38, 78)),
  "floating-panel": page(rows([24, 36, 48, 60, 72], 34, 56) + box(80, 38, 64, 52, "sb") + bar(88, 45, 26, "k") + box(88, 57, 48, 25, "q", 4)),
  "coach-mark": box(98, 14, 30, 22, "q", 6) + icon("M7 4h10v16l-5-4-5 4Z", 104, 16, 0.750, "l") + line("M113 41l6 7h-12Z", "l") + box(34, 47, 94, 38, "k", 7) + bar(44, 56, 60, "wt") + bar(44, 70, 34, "wt"),
  drawer: page(bar(84, 26, 40) + bar(84, 40, 30) + line("M30 12H70V88H30a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z", "sb") + each([26, 40, 54], (y, i) => bar(33, y, 28 - i * 4, i ? "m" : "k"))),
  "dropdown-menu": box(36, 12, 48, 22) + bar(44, 20, 20) + line("M70 21l4 4 4-4") + box(36, 39, 88, 50, "sb") + box(41, 44, 78, 13, "m", 4) + bar(48, 47.500, 38, "k") + bar(48, 63, 46) + bar(48, 76, 30, "d"),
  modal: page(box(24, 12, 112, 76, "shade") + box(48, 26, 64, 48, "sb") + bar(58, 36, 34, "k") + bar(58, 47, 44) + box(80, 58, 24, 10, "p", 3)),
  popover: dot(48, 72, 9, "s") + text(48, 76.500, "?", "u", 12) + box(48, 18, 82, 42, "sb") + bar(58, 28, 36, "k") + bar(58, 40, 60) + bar(58, 49, 46),
  snackbar: phone(rows([20, 32, 44])) + box(30, 64, 100, 22, "k", 7) + bar(38, 72, 36, "wt") + text(106, 79.500, "되돌리기", "wt", 10),
  toast: phone(rows([20, 32, 44])) + box(42, 64, 76, 22, "k", 11) + text(80, 79.500, "저장했어요", "wt", 11),
  tooltip: box(50, 52, 60, 28) + bar(64, 63, 32) + box(44, 16, 72, 24, "k", 5) + line("M75 39h10l-5 6Z", "k") + text(80, 32, "짧은 설명", "wt", 11),

  // 배치·이동
  card: box(36, 14, 88, 72, "sb", 9) + box(44, 22, 72, 26, "q", 5) + bar(44, 56, 46, "k") + bar(44, 69, 64),
  "empty-state": box(28, 12, 104, 76, "dash") + bar(56, 30, 48, "k") + bar(48, 43, 64) + box(60, 58, 40, 16, "p", 5),
  disclosure: bar(34, 20, 52, "k") + line("M116 25l5-5 5 5") + bar(34, 35, 88) + bar(34, 46, 70) + line("M26 60H134", "hair") + bar(34, 71, 60, "k") + line("M116 72l5 5 5-5"),
  list: each([0, 1, 2], (i) => bar(30, 16 + i * 28, 84 - i * 10, "k") + bar(30, 27 + i * 28, 40) + (i < 2 ? line(`M24 ${38 + i * 28}H136`, "hair") : "")),
  "infinite-scroll": phone(rows([18, 30, 42, 54]) + bar(60, 66, 40, "ghost") + bar(60, 78, 30, "ghost")) + arrow(126, 34, 0, 32),
  "page-indicator": box(40, 14, 80, 52, "q", 8) + each([0, 1, 2, 3], (i) => (i === 1 ? bar(68, 76, 16, "p") : dot(i ? 72 + i * 10 : 61, 79, 3, "m"))),
  "pull-to-refresh": phone(ring(80, 26, 8, 0.7) + line("M50 42H110", "hair") + rows([52, 64, 76])) + arrow(126, 20, 0, 30),
  tabs: line("M24 62H136", "hair") + text(46, 50, "홈") + text(80, 50, "찜", "u") + text(114, 50, "마이", "u") + bar(32, 59.500, 28, "p", 3),
  avatar: dot(48, 50, 21, "q") + dot(48, 44, 7, "b") + line("M36 62a13 13 0 0 1 24 0", "lb") + dot(112, 50, 21, "m") + text(112, 57, "김", "k", 18),
  link: bar(26, 32, 60) + text(112, 40, "색상표", "b", 14) + line("M92 45h40", "lb") + bar(26, 58, 106) + bar(26, 72, 70),
  pagination: line("M22 50l-5 5 5 5M138 50l5 5-5 5") + each([1, 2, 3, 4], (n) => (n === 2 ? box(57, 42, 24, 26, "q", 6) : "") + text(43 + (n - 1) * 26, 60, `${n}`, n === 2 ? "b" : "u", 14)) + each([20, 31], (y, i) => bar(34, y - 6, 92 - i * 20)),
  sidebar: page(line("M62 12V88", "hair") + box(29, 32, 28, 13, "q", 4) + each([22, 36, 52, 66], (y, i) => bar(33, y, 20, i === 1 ? "p" : "m", 5)) + bar(72, 24, 34, "k") + rows([40, 52, 64], 72, 54)),
  "bottom-tab-bar": phone(rows([20, 32, 44]) + line("M50 70H110", "hair") + each([0, 1, 2, 3], (i) => dot(59 + i * 14, 78, 3.500, i ? "m" : "b") + bar(55 + i * 14, 84, 8, i ? "m" : "b", 2.500))),
  "sticky-header": page(line("M24 34H136", "hair") + bar(32, 20, 24, "k") + dot(126, 23, 4, "u") + rows([44, 56, 68], 34, 84)) + arrow(148, 40, 0, 34),
  breadcrumb: text(30, 55, "홈", "u") + line("M45 45l5 5-5 5", "lm") + text(70, 55, "여행", "u") + line("M91 45l5 5-5 5", "lm") + text(118, 55, "제주", "k"),
  hero: page(bar(38, 26, 84, "k", 9) + bar(50, 41, 60, "k", 9) + bar(52, 57, 56) + box(62, 68, 36, 13, "p", 4)),
  carousel: box(-8, 24, 32, 52, "s", 7) + box(32, 18, 72, 64, "q", 7) + bar(42, 66, 38, "p") + box(112, 24, 60, 52, "s", 7) + line("M124 44l6 6-6 6"),
  "bento-grid": box(24, 12, 66, 48, "q", 6) + box(96, 12, 40, 21, "s", 5) + box(96, 39, 40, 21, "s", 5) + box(24, 66, 36, 22, "s", 5) + box(66, 66, 70, 22, "s", 5) + bar(34, 24, 32, "p"),
  "floating-button": phone(rows([20, 32, 44, 56, 68])) + dot(96, 76, 10, "p") + line("M96 71v10M91 76h10", "lw"),
  "bottom-action": phone(rows([20, 32, 44, 56]) + line("M50 68H110", "hair") + box(56, 73, 48, 13, "p", 4)),
  onboarding: phone(each([0, 1, 2], (i) => bar(58 + i * 15, 17, 13, i < 1 ? "p" : "m", 4)) + bar(58, 30, 36, "k") + box(58, 42, 20, 12, "q", 6) + box(82, 42, 20, 12, "s", 6) + box(58, 58, 20, 12, "s", 6) + box(58, 76, 44, 11, "p", 4)),

  // 표·차트
  table: box(24, 14, 112, 72) + line("M24 32H136M24 50H136M24 68H136", "hair") + each([0, 1, 2, 3], (i) => bar(32, 20 + i * 18, i ? 34 : 18, i ? "k" : "m") + bar(88 - (i % 2) * 6, 20 + i * 18, 12 + (i % 2) * 6) + bar(116 - (i % 3) * 4, 20 + i * 18, 12 + (i % 3) * 4)),
  "line-chart": line("M24 84H136M24 60H136M24 36H136", "hair") + line("M26 70 48 62 70 66 92 46 112 50 132 24", "lb") + dot(132, 24, 5, "b"),
  "bar-chart": line("M30 12V88", "hair") + each([92, 64, 40, 24], (w, i) => box(30, 16 + i * 18, w, 12, "b", 2)),
  "radar-chart": each([14, 27, 40], (r) => line(`M${each([0, 1, 2, 3, 4, 5], (i) => `${i ? "L" : ""}${(80 + Math.sin((i * Math.PI) / 3) * r).toFixed(1)} ${(50 - Math.cos((i * Math.PI) / 3) * r).toFixed(1)}`)}Z`, "hair")) + line("M80 18 104 36 98 60 80 84 56 64 62 40Z", "lb"),

  // 상태 표시
  dot: icon(BELL, 54, 22, 2.200, "lm") + dot(97, 33, 6, "d"),
  "live-badge": box(50, 36, 60, 28, "d", 7) + dot(63, 50, 4, "wt") + text(87, 55, "LIVE", "wt"),
  "notification-badge": icon(BELL, 48, 24, 2.200, "lm") + box(82, 18, 30, 22, "d", 11) + text(97, 34, "12", "wt"),
  "typing-indicator": line("M46 26h68a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12H60l-14 10V72a12 12 0 0 1-12-12V38a12 12 0 0 1 12-12Z", "m") + each([0, 1, 2], (i) => dot(64 + i * 16, i === 1 ? 45 : 50, 4.500, "u")),
  tag: box(28, 24, 36, 20, "d", 5) + text(46, 38.500, "속보", "wt", 11) + bar(72, 31, 56) + box(28, 56, 36, 20, "m", 5) + text(46, 70.500, "마감", "k", 11) + bar(72, 63, 44),
  ticker: line("M0 34H160M0 66H160", "hair") + bar(-10, 47, 44, "k") + dot(46, 50, 2.500, "u") + bar(58, 47, 54, "k") + dot(124, 50, 2.500, "u") + bar(136, 47, 40, "k") + arrow(96, 82, -32, 0),

  // 기다림·진행
  "button-loading": box(14, 34, 54, 32, "p", 8) + line("M41 42a8 8 0 1 1-8 8", "lw") + arrow(76, 50, 14, 0) + box(98, 34, 48, 32, "p", 8) + check(121, 50),
  "circular-progress": ring(80, 50, 30, 0.7) + text(80, 55.500, "70%", "k", 15),
  "dot-loading": each([0, 1, 2], (i) => dot(58 + i * 22, i === 1 ? 40 : 52, 7)),
  "indeterminate-progress": bar(26, 46, 108, "m", 8) + bar(64, 46, 38, "p", 8),
  "progress-bar": bar(26, 46, 108, "m", 8) + bar(26, 46, 66, "p", 8),
  "scroll-progress": page(bar(24, 12, 68, "p", 5) + bar(38, 30, 50, "k") + bar(38, 44, 84) + bar(38, 56, 74) + bar(38, 68, 80)),
  skeleton: box(28, 22, 34, 34, "m", 8) + bar(72, 26, 58, "m", 9) + bar(72, 43, 40, "m", 9) + bar(28, 66, 102, "m", 9),
  spinner: ring(80, 50, 22, 0.7),
  "step-indicator": each([0, 1, 2, 3], (i) => bar(24 + i * 29, 46, 25, i < 2 ? "p" : "m", 8)),

  // 움직임
  anticipation: dot(66, 50, 14) + dot(50, 50, 14, "ghost") + arrow(92, 50, 36, 0) + line("M44 78h-14M35 73l-5 5 5 5", "lm"),
  "check-draw": dot(80, 50, 27, "ring") + line("M68 51l9 9", "lb") + line("M77 60l16-18", "dashb"),
  confetti: each([[80, 24, "p", 20], [52, 34, "star", -30], [108, 32, "a", 40], [38, 58, "d", 15], [122, 58, "p", -20], [66, 50, "a", 60], [96, 54, "star", 10], [54, 76, "p", 45], [104, 78, "d", -45], [80, 72, "a", 0]] as const, ([x, y, c, turn]) => `<rect x="${x - 5}" y="${y - 3}" width="10" height="6" rx="1" class="${c}" transform="rotate(${turn} ${x} ${y})"/>`),
  fade: each([0.150, 0.400, 0.700, 1], (o, i) => `<g opacity="${o}">${box(18 + i * 32, 37, 26, 26, "p", 6)}</g>`),
  "list-reorder": box(34, 16, 80, 18) + bar(42, 22, 34) + box(34, 41, 80, 18, "q") + bar(42, 47, 44, "p") + box(34, 66, 80, 18) + bar(42, 72, 28) + arrow(128, 74, 0, -46),
  morph: box(12, 36, 62, 28, "p", 7) + bar(26, 47, 34, "w") + arrow(82, 50, 14, 0) + dot(124, 50, 17) + line("M124 41a9 9 0 1 1-9 9", "lw"),
  "press-feedback": box(36, 28, 88, 44, "dash", 10) + box(44, 33, 72, 34, "p", 8) + dot(80, 50, 9, "halo"),
  pulse: dot(80, 50, 32, "wave1") + dot(80, 50, 20, "wave2") + dot(80, 50, 9, "ok"),
  "rolling-number": box(52, 12, 56, 76, "s", 8) + text(80, 30, "1", "f", 22) + text(80, 58, "2", "k", 24) + text(80, 84, "3", "f", 22),
  scale: box(38, 14, 84, 72, "dash", 9) + box(56, 30, 48, 40, "ghost", 7) + box(68, 40, 24, 20, "p", 5),
  shake: box(28, 34, 90, 32, "dash") + box(42, 34, 90, 32, "dash") + box(35, 34, 90, 32, "err") + bar(46, 47, 40),
  "shared-element": box(16, 34, 34, 34, "q", 6) + arrow(58, 51, 18, 0) + box(86, 12, 58, 76) + box(86, 12, 58, 42, "q") + bar(94, 63, 34, "k") + bar(94, 75, 42),
  shimmer: box(28, 20, 104, 60, "m", 8) + line("M72 20h22L74 80H52Z", "shine"),
  slide: box(20, 28, 44, 44, "ghost", 8) + box(46, 28, 44, 44, "ghost", 8) + box(76, 28, 44, 44, "p", 8) + arrow(126, 50, 18, 0),
  spring: line("M20 78C44 78 46 22 66 22S84 58 100 50 124 48 140 48", "lb") + line("M20 48H140", "dashm"),
  stagger: each([0, 1, 2], (i) => `<g opacity="${1 - i * 0.330}">${box(34, 16 + i * 25 + i * i * 2, 92, 18, "q")}${bar(42, 22 + i * 25 + i * i * 2, 48 - i * 8, "p")}</g>`),
  "typing-effect": text(68, 56, "안녕하세", "k", 20) + line("M112 38v24", "lb"),
  "tab-indicator": line("M24 62H136", "hair") + bar(32, 36, 24) + bar(68, 36, 24) + bar(104, 36, 24, "k") + bar(30, 59, 28, "ghost", 4) + bar(102, 59, 28, "p", 4) + arrow(66, 76, 28, 0),
};
