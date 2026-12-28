import { useEffect, useState } from "react";
import { BottomSheet } from "../../../components/bottom-sheet";
import { Button } from "../../../components/button";
import { Card } from "../../../components/card";
import { EmptyState } from "../../../components/empty-state";
import { Modal } from "../../../components/modal";
import { Skeleton } from "../../../components/skeleton";
import { TextField } from "../../../components/text-field";
import s from "./demos.module.css";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function Buttons() {
  const row = (
    <>
      <Button variant="primary">저장하기</Button>
      <Button>미리 보기</Button>
      <Button variant="ghost">취소</Button>
      <Button variant="danger">삭제하기</Button>
    </>
  );
  return (
    <div className={s.stack}>
      <p className={s.note}>보통 크기</p>
      <div className={s.row}>{row}</div>
      <p className={s.note}>compact: 정보가 많은 화면</p>
      <div className={s.row} data-density="compact">{row}</div>
    </div>
  );
}

export function Loading() {
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  const save = async () => {
    setLoading(true);
    setCount((n) => n + 1);
    await wait(1500);
    setLoading(false);
  };
  return (
    <div className={s.stack}>
      <Button variant="primary" loading={loading} loadingLabel="저장하는 중" onClick={save}>저장하기</Button>
      <p className={s.note}>저장한 횟수: {count}</p>
    </div>
  );
}

export function Fields() {
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const wrong = checked && email !== "" && !email.includes("@");
  return (
    <div className={s.narrow}>
      <TextField label="이름" hint="다른 사람에게 보여요" autoComplete="off" />
      <TextField
        label="이메일" type="email" autoComplete="off" value={email}
        onChange={(e) => { setEmail(e.target.value); setChecked(false); }}
        onBlur={() => setChecked(true)}
        error={wrong ? "이메일에는 @가 들어가요. 예: uno@example.com" : undefined}
      />
    </div>
  );
}

export function Modals() {
  const [open, setOpen] = useState<"short" | "long" | null>(null);
  const close = () => setOpen(null);
  return (
    <div className={s.row}>
      <Button onClick={() => setOpen("short")}>모달 열기</Button>
      <Button onClick={() => setOpen("long")}>긴 내용 열기</Button>
      <Modal
        open={open === "short"} onClose={close} title="계정을 삭제할까요?"
        footer={<><Button variant="ghost" onClick={close}>그만두기</Button><Button variant="danger" onClick={close}>삭제하기</Button></>}
      >
        글과 사진이 모두 지워지고 되돌릴 수 없어요.
      </Modal>
      <Modal open={open === "long"} onClose={close} title="이용 안내">
        {Array.from({ length: 20 }, (_, i) => <p key={i}>{i + 1}번째 안내예요. 본문만 스크롤되고 닫기 버튼은 그대로 있어요.</p>)}
        <p>마지막 줄이에요</p>
      </Modal>
    </div>
  );
}

const sorts = ["추천순", "최신순", "인기순", "댓글 많은 순", "조회 많은 순", "저장 많은 순", "오래된 순", "가나다순", "짧은 글 먼저", "긴 글 먼저"];

export function Sheets() {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState(sorts[0]!);
  return (
    <div className={s.stack}>
      <Button variant="primary" onClick={() => setOpen(true)}>바텀 시트 열기</Button>
      <p className={s.note}>제목 줄을 잡고 천천히 끌거나, 아래로 가볍게 던져 보세요. 지금 정렬: {sort}</p>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="정렬">
        <ul className={s.list}>
          {sorts.map((name) => (
            <li key={name}><button type="button" aria-pressed={name === sort} onClick={() => { setSort(name); setOpen(false); }}>{name}{name === sort && <small>선택함</small>}</button></li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}

export function Skeletons() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [loading]);
  return (
    <div className={s.narrow}>
      <div aria-busy={loading}>
        <Card title={loading ? "불러오는 중" : "바텀 시트가 자연스러운 이유"}>
          {loading ? <Skeleton height="3em" /> : <p>손을 떼는 순간의 속도를 이어받아 움직이기 때문이에요.</p>}
        </Card>
      </div>
      <div className={s.row}><Button onClick={() => setLoading(true)}>다시 불러오기</Button></div>
    </div>
  );
}

export function Empty() {
  const [count, setCount] = useState(0);
  return count ? (
    <div className={s.stack}><p>분석한 글 {count}개</p><Button onClick={() => setCount(0)}>비우기</Button></div>
  ) : (
    <EmptyState title="아직 분석한 글이 없어요" description="글 주소를 넣으면 고칠 점을 알려 드려요." action={<Button variant="primary" onClick={() => setCount(1)}>글 분석하기</Button>} />
  );
}

export function Cards() {
  return (
    <div className={s.cards}>
      <Card title="바텀 시트" href="/dictionary/bottom-sheet/"><p>카드 전체를 누를 수 있어요.</p></Card>
      <Card title="이번 주 방문"><p>1,284명 · 누를 수 없는 카드예요.</p></Card>
    </div>
  );
}
