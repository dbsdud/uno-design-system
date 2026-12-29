"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import { Chip } from "./chip";
import s from "./suggested-input.module.css";
import { addValues, type Suggestion } from "./suggested-values";
import { TextField } from "./text-field";

type Common = {
  label: string;
  suggestions: Suggestion[];
  hint?: string;
  error?: string;
  placeholder?: string;
  name?: string;
  /** 여러 개를 받으면 하나의 길이다 */
  maxLength?: number;
  disabled?: boolean;
  /** focus는 표처럼 같은 칸이 되풀이될 때만 쓴다. 추천이 있는지 알기 어려워진다 */
  showSuggestions?: "always" | "focus";
};
type One = Common & { multiple?: false; value: string; onChange: (value: string) => void };
type Many = Common & { multiple: true; value: string[]; onChange: (value: string[]) => void };

export function SuggestedInput(props: One | Many) {
  const { label, suggestions, hint, error, placeholder, name, maxLength, disabled, showSuggestions = "always" } = props;
  const box = useRef<HTMLDivElement>(null);
  const typed = useRef(""); // 칩을 누르기 전에 쓰던 글. 하나만 받을 때 쓴다
  const [draft, setDraft] = useState(""); // 더하기 전의 글. 여러 개를 받을 때 쓴다
  const [said, setSaid] = useState("");
  const [tooLong, setTooLong] = useState("");

  const values = props.multiple === true ? props.value : [props.value];
  const known = (value: string) => suggestions.some((item) => item.value === value);
  const nameOf = (value: string) => suggestions.find((item) => item.value === value)?.label ?? value;

  /** 여러 개: 쓴 글을 목록에 더하고 남은 글을 칸에 둔다 */
  const add = (text: string, rest = "") => {
    if (props.multiple !== true) return;
    const next = addValues(props.value, text, suggestions);
    setDraft(rest);
    if (next === props.value) return;
    props.onChange(next);
    setSaid(`${next.slice(props.value.length).map(nameOf).join(", ")} 더함`);
  };

  const write = (text: string, composing: boolean) => {
    setTooLong("");
    if (props.multiple !== true) return props.onChange(text);
    const comma = text.lastIndexOf(",");
    if (composing || comma < 0) setDraft(text); // 조합 중에 비우면 마지막 글자가 다시 들어온다
    else add(text.slice(0, comma), text.slice(comma + 1).trimStart());
  };

  const toggle = (value: string) => {
    setTooLong("");
    const on = values.includes(value);
    if (!on && maxLength !== undefined && value.length > maxLength) {
      return setTooLong(`${maxLength}자까지 쓸 수 있어요. 이 추천은 ${value.length}자예요.`);
    }
    if (props.multiple === true) { // strict가 아닌 프로젝트에서는 === 로 견주어야 타입이 나뉜다
      props.onChange(on ? props.value.filter((v) => v !== value) : [...props.value, value]);
      return setSaid(`${nameOf(value)} ${on ? "뺌" : "더함"}`);
    }
    if (!known(props.value)) typed.current = props.value;
    const next = on ? typed.current : value;
    if (on) typed.current = "";
    props.onChange(next);
    setSaid(next ? `${label}: ${next}` : `${label} 비움`);
  };

  const remove = (value: string, chip: HTMLElement) => {
    if (chip === document.activeElement) box.current!.querySelector<HTMLInputElement>("input:not([type=hidden])")!.focus(); // 칩이 없어지면 초점도 사라진다
    toggle(value);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Safari는 한글 조합을 끝낸 Enter를 조합이 끝난 뒤에 알리고 229로 표시한다
    if (!props.multiple || !draft.trim() || e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key !== "Enter" && e.key !== ",") return;
    e.preventDefault();
    add(draft);
  };

  const chips = (
    // 누르는 동안 초점을 옮기지 않아야 휴대폰 자판이 저절로 열리거나 닫히지 않는다
    <div className={s.chips} role="group" aria-label={`${label} 추천`} onMouseDown={(e) => e.preventDefault()}>
      {suggestions.map((item) => {
        const on = values.includes(item.value);
        return <Chip key={item.value} pressed={on} disabled={disabled} data-kept={(props.multiple && on) || undefined} onClick={() => toggle(item.value)}>{item.label}</Chip>;
      })}
      {props.multiple === true && props.value.filter((v) => !known(v)).map((v) => (
        <Chip key={v} removable disabled={disabled} data-kept className={s.added} onClick={(e) => remove(v, e.currentTarget)}>{v}</Chip>
      ))}
    </div>
  );

  return (
    <div ref={box} data-show={showSuggestions} className={s.box}>
      <TextField
        label={label}
        hint={hint}
        error={tooLong || error}
        placeholder={placeholder}
        name={props.multiple ? undefined : name}
        maxLength={maxLength}
        disabled={disabled}
        autoComplete="off"
        value={props.multiple === true ? draft : props.value}
        onChange={(e) => write(e.target.value, (e.nativeEvent as InputEvent).isComposing)}
        onCompositionEnd={(e) => props.multiple && write(e.currentTarget.value, false)}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        below={chips}
      />
      {props.multiple === true && name && props.value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <span role="status" className={s.said}>{said}</span>
    </div>
  );
}
