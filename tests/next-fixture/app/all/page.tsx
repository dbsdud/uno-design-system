"use client";
import { useState } from "react";
import { BottomSheet } from "../../uno/components/bottom-sheet";
import { Button } from "../../uno/components/button";
import { Card } from "../../uno/components/card";
import { DatePicker } from "../../uno/components/date-picker";
import { DateRangePicker } from "../../uno/components/date-range-picker";
import { DropdownMenu } from "../../uno/components/dropdown-menu";
import { EmptyState } from "../../uno/components/empty-state";
import { Modal } from "../../uno/components/modal";
import { Select } from "../../uno/components/select";
import { Skeleton } from "../../uno/components/skeleton";
import { Slider } from "../../uno/components/slider";
import { SuggestedInput } from "../../uno/components/suggested-input";
import { Tabs } from "../../uno/components/tabs";
import { TextField } from "../../uno/components/text-field";
import { toast, Toaster } from "../../uno/components/toast";

/** 부품을 모두 불러오고, 예시 페이지에 없는 조합(시트 안의 확인 창, 줄어드는 탭)을 시험한다 */
export default function All() {
  const [sheet, setSheet] = useState(false);
  const [modal, setModal] = useState(false);
  const [tabs, setTabs] = useState([{ id: "a", label: "하나", content: "첫 내용" }, { id: "b", label: "둘", content: "둘째 내용" }]);
  return (
    <main style={{ minHeight: "200vh" }}>
      <Button onClick={() => setSheet(true)}>시트 열기</Button>
      <Button onClick={() => setTabs(tabs.slice(0, 1))}>둘 없애기</Button>
      <Button onClick={() => toast("지웠어요", { action: { label: "되돌리기", onClick: () => {} } })}>지우기</Button>
      <Tabs label="예" tabs={tabs} />
      <TextField label="이름" />
      <Select label="순서"><option>최신순</option></Select>
      <Slider label="크기" />
      <DateRangePicker label="기간" value={{ from: "", to: "" }} onChange={() => {}} />
      <DatePicker label="날짜" value="" onChange={() => {}} />
      <SuggestedInput label="요청" value="" onChange={() => {}} suggestions={[{ value: "문 앞", label: "문 앞" }]} />
      <Card title="카드">내용</Card>
      <EmptyState title="비었어요" />
      <Skeleton />
      <DropdownMenu label="메뉴" items={[{ label: "복사", onSelect: () => {} }]} />
      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="바깥 시트">
        <Button onClick={() => setModal(true)}>확인 창 열기</Button>
        <Modal open={modal} onClose={() => setModal(false)} title="안쪽 모달">내용</Modal>
      </BottomSheet>
      <Toaster />
    </main>
  );
}
