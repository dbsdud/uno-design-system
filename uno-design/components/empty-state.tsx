import type { ReactNode } from "react";
import s from "./empty-state.module.css";

type Props = {
  /** 왜 비었는지 */
  title: string;
  description?: string;
  /** 다음 행동 하나 */
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className={s.empty}>
      <p className={s.title}>{title}</p>
      {description && <p className={s.description}>{description}</p>}
      {action && <div className={s.action}>{action}</div>}
    </div>
  );
}
