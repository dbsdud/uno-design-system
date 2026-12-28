import { Button } from "../uno/components/button";
import { Demo } from "./demo";

// 서버 컴포넌트에서 바로 불러온다. 부품에 "use client"가 빠지면 빌드가 실패한다
export default function Page() {
  return (
    <main>
      <Button>서버에서 그린 버튼</Button>
      <Demo />
    </main>
  );
}
