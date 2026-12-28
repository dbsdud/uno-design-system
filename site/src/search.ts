export type Searchable = { name: string; en: string; aliases: string[]; looks: string };

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, "");

/** 모든 낱말이 이름·영문·별칭·묘사에 있는지 본다. 세 글자부터는 앞 절반만 맞아도 된다("올라오는"으로 "올라와"를 찾는다) */
export function matches(query: string, { name, en, aliases, looks }: Searchable): boolean {
  const text = [name, en, ...aliases, looks].map(squash).join("|");
  return query.trim().split(/\s+/).map(squash).every((word) => text.includes(word) || (word.length > 2 && text.includes(word.slice(0, Math.ceil(word.length / 2)))));
}
