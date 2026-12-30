import { expect, test } from "bun:test";
import { hides } from "./hide-on-scroll";

test("막대 높이보다 더 내리면 숨는다", () => expect(hides(120, 60, 50)).toBe(true));
test("막대 높이만큼도 내리지 않았으면 그대로 둔다", () => expect(hides(50, 0, 50)).toBe(false));
test("1px이라도 올리면 나타난다", () => expect(hides(499, 500, 50)).toBe(false));
