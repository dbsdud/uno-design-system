import { copyable, demos } from ".";
import s from "./demos.module.css";

export function Demo({ id }: { id: string }) {
  const Content = demos[id]!;
  return <div className={id in copyable ? undefined : s.calm}><Content /></div>;
}
