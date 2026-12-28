import type { ComponentType } from "react";
import * as parts from "./parts";

/** 사전 항목 id와 시연. 빠진 항목은 bun run check가 잡는다 */
export const demos: Record<string, ComponentType> = {
  button: parts.Buttons,
  "button-loading": parts.Loading,
  "text-field": parts.Fields,
  modal: parts.Modals,
  "bottom-sheet": parts.Sheets,
  skeleton: parts.Skeletons,
  "empty-state": parts.Empty,
  card: parts.Cards,
};
