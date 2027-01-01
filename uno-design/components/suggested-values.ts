export type Suggestion = {
  /** 칸에 들어가는 글 */
  value: string;
  /** 칩에 적는 짧은 이름 */
  label: string;
};

/** 쉼표로 나눈 글을 목록에 더한다. 추천의 이름이나 값과 같으면 추천 값으로 더한다 */
export function addValues(current: string[], text: string, suggestions: Suggestion[]): string[] {
  const parts = text.split(",").map((part) => part.trim()).filter(Boolean);
  const values = parts.map((part) => suggestions.find((s) => s.label === part || s.value === part)?.value ?? part);
  const next = [...new Set([...current, ...values])];
  return next.length === current.length ? current : next;
}
