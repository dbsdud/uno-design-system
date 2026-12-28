import type { ReactNode } from "react";
import s from "./card.module.css";

type Props = {
  title: string;
  /** 있으면 카드 전체를 누를 수 있다. 안에 버튼이 여러 개면 넣지 않는다 */
  href?: string;
  children?: ReactNode;
};

export function Card({ title, href, children }: Props) {
  return (
    <article className={s.card} data-link={href ? "" : undefined}>
      <h3 className={s.title}>{href ? <a href={href}>{title}</a> : title}</h3>
      {children}
    </article>
  );
}
