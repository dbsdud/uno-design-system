import { demos } from ".";

export function Demo({ id }: { id: string }) {
  const Content = demos[id];
  return Content ? <Content /> : <p>시연을 준비하고 있어요.</p>;
}
