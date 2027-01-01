import { expect, test } from "bun:test";
import { addDays, addMonths, countDays, dateProblem, firstWeekday, monthCells, parseDate, rangeProblem } from "../uno-design/components/dates";

test("여러 모양으로 쓴 날짜를 같은 날짜로 읽는다", () => {
  for (const text of ["2026-12-29", "20261229", "2026.12.29", " 2026. 12. 29. ", "2026/12/29", "2026년 12월 29일"]) expect(parseDate(text)).toBe("2026-12-29");
  expect(parseDate("2026-1-5")).toBe("2026-01-05");
});

test("없는 날짜와 날짜가 아닌 글은 읽지 않는다", () => {
  for (const text of ["2026-02-29", "2026-13-01", "2026-04-31", "0026-01-01", "2026129", "12-29", "내일", ""]) expect(parseDate(text)).toBeNull();
  expect(parseDate("2028-02-29")).toBe("2028-02-29");
});

test("달과 해를 넘길 때 없는 날은 그 달의 마지막 날이 된다", () => {
  expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
  expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
  expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
});

test("어느 달이든 6주를 그리고 시작 요일을 따른다", () => {
  const sunday = monthCells("2026-12", 0);
  expect(sunday).toHaveLength(42);
  expect(sunday.indexOf("2026-12-01")).toBe(2); // 화요일
  expect(monthCells("2026-12", 1).indexOf("2026-12-01")).toBe(1);
  expect(monthCells("2026-02", 0)).toHaveLength(42);
  expect(sunday.filter(Boolean)).toHaveLength(31);
  expect(firstWeekday("ko-KR")).toBe(0);
});

test("고를 수 없는 이유를 알려 준다. 양 끝은 고를 수 있다", () => {
  const limits = { min: "2026-12-10", max: "2026-12-20", isDisabled: (d: string) => d === "2026-12-15" };
  expect(dateProblem("2026-12-10", limits)).toBeNull();
  expect(dateProblem("2026-12-20", limits)).toBeNull();
  expect(dateProblem("2026-12-09", limits)).toContain("2026-12-10");
  expect(dateProblem("2026-12-21", limits)).toContain("2026-12-20");
  expect(dateProblem("2026-12-15", limits)).toContain("다른 날");
});

test("기간의 일수는 양 끝을 포함하고 달과 해를 넘겨도 맞다", () => {
  expect(countDays("2026-12-29", "2026-12-29")).toBe(1);
  expect(countDays("2026-12-29", "2027-01-03")).toBe(6);
  expect(countDays("2028-02-28", "2028-03-01")).toBe(3);
});

test("최대·최소 기간은 그 일수까지 된다", () => {
  const limits = { minDays: 2, maxDays: 30 };
  expect(rangeProblem("2026-12-01", "2026-12-30", limits)).toBeNull();
  expect(rangeProblem("2026-12-01", "2026-12-31", limits)).toContain("30일까지");
  expect(rangeProblem("2026-12-01", "2026-12-02", limits)).toBeNull();
  expect(rangeProblem("2026-12-01", "2026-12-01", limits)).toContain("2일 이상");
  expect(rangeProblem("2026-12-02", "2026-12-01", {})).toContain("시작일");
});

test("사이의 못 고르는 날은 막도록 정했을 때만 어느 날인지 알려 준다", () => {
  const isDisabled = (d: string) => d === "2026-12-25";
  expect(rangeProblem("2026-12-24", "2026-12-26", { isDisabled })).toBeNull();
  expect(rangeProblem("2026-12-24", "2026-12-26", { isDisabled, blockDisabledInside: true })).toContain("2026-12-25");
});
