import { expect, test } from "bun:test";
import { project, release, rubberband, unrubberband } from "../uno-design/components/drag";

const height = 400;

test("천천히 조금 끌면 되돌아간다", () => expect(release({ offset: 60, velocity: 0, height }).close).toBe(false));
test("천천히 절반 넘게 끌면 닫는다", () => expect(release({ offset: 240, velocity: 0, height }).close).toBe(true));
test("조금만 끌어도 아래로 빠르게 던지면 닫는다", () => expect(release({ offset: 40, velocity: 1, height }).close).toBe(true));
test("많이 끌었어도 위로 던지면 되돌아간다", () => expect(release({ offset: 300, velocity: -1, height }).close).toBe(false));

test("놓은 뒤의 첫 속도가 손가락 속도와 같다", () => {
  // --uno-ease-out의 처음 기울기는 4: 거리 ÷ 시간 × 4 = 속도
  const { duration } = release({ offset: 240, velocity: 4, height });
  expect((4 * (height - 240)) / duration).toBeCloseTo(4);
});
test("아주 빠르거나 멈춘 채 놓아도 시간은 120~240ms", () => {
  for (const velocity of [-50, -0.01, 0, 0.01, 50]) {
    const { duration } = release({ offset: 200, velocity, height });
    expect(duration).toBeGreaterThanOrEqual(120);
    expect(duration).toBeLessThanOrEqual(240);
  }
});

test("끝을 넘으면 점점 뻑뻑해지고 크기를 넘지 않는다", () => {
  const [a, b, c] = [rubberband(50, height), rubberband(100, height), rubberband(100000, height)];
  expect(a).toBeLessThan(50);
  expect(b).toBeGreaterThan(a);
  expect(b - a).toBeLessThan(a);
  expect(c).toBeLessThan(height);
});
test("예측 거리는 속도의 방향을 따른다", () => {
  expect(project(1)).toBeGreaterThan(0);
  expect(project(-1)).toBe(-project(1));
});

test("줄인 거리를 원래 거리로 되돌린다", () => {
  for (const over of [0, 10, 150, 900]) expect(unrubberband(rubberband(over, 600), 600)).toBeCloseTo(over, 5);
});
