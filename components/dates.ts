/** 날짜는 시간대가 없는 "YYYY-MM-DD" 글자다. 글자 순서가 날짜 순서와 같아 그대로 견준다 */
export type DateLimits = {
  min?: string;
  max?: string;
  /** 휴일처럼 못 고르는 날 */
  isDisabled?: (date: string) => boolean;
};

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const iso = (date: Date) => date.toISOString().slice(0, 10);

/** 직접 쓴 글을 날짜로 읽는다. 없는 날짜면 null */
export function parseDate(text: string): string | null {
  const m = /^(\d{4})(\d\d)(\d\d)$/.exec(text.trim()) ?? /^(\d{4})[-./년\s]+(\d{1,2})[-./월\s]+(\d{1,2})[.일\s]*$/.exec(text.trim());
  if (!m || m[1]! < "1000") return null;
  const date = `${m[1]}-${m[2]!.padStart(2, "0")}-${m[3]!.padStart(2, "0")}`;
  const read = utc(date);
  return !Number.isNaN(read.getTime()) && iso(read) === date ? date : null; // 2월 30일은 3월로 넘어가거나 읽히지 않는다
}

export function addDays(date: string, days: number): string {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
}

/** 옮긴 달에 없는 날이면 그 달의 마지막 날이 된다 */
export function addMonths(date: string, months: number): string {
  const d = utc(`${date.slice(0, 7)}-01`);
  d.setUTCMonth(d.getUTCMonth() + months + 1, 0);
  return `${iso(d).slice(0, 8)}${String(Math.min(d.getUTCDate(), Number(date.slice(8)))).padStart(2, "0")}`;
}

/** 0은 일요일 */
export const weekday = (date: string) => utc(date).getUTCDay();

/** 언제나 6주 42칸. 다른 달의 칸은 null */
export function monthCells(month: string, weekStartsOn: number): (string | null)[] {
  const first = `${month}-01`;
  const lead = (weekday(first) - weekStartsOn + 7) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const date = addDays(first, i - lead);
    return date.startsWith(month) ? date : null;
  });
}

/** 그 언어를 쓰는 곳의 한 주가 시작하는 요일. 알 수 없으면 일요일 */
export function firstWeekday(locale: string): number {
  const info = new Intl.Locale(locale).maximize() as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  return ((info.getWeekInfo?.() ?? info.weekInfo)?.firstDay ?? 0) % 7;
}

export const formatDate = (date: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utc(date));

/** 지금 기기의 날짜 */
export function localToday(): string {
  const now = new Date();
  return iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/** 고를 수 없는 이유와 고치는 방법. 고를 수 있으면 null */
export function dateProblem(date: string, { min, max, isDisabled }: DateLimits): string | null {
  if (min && date < min) return `${min}부터 고를 수 있어요`;
  if (max && date > max) return `${max}까지 고를 수 있어요`;
  return isDisabled?.(date) ? "고를 수 없는 날이에요. 다른 날을 골라 주세요" : null;
}
