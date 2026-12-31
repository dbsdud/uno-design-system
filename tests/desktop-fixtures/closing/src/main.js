const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;
const start = document.querySelector("#start");
const bar = document.querySelector("#bar");
const status = document.querySelector("#status");

listen("progress", ({ payload: [done, total] }) => {
  bar.value = done / total;
  status.textContent = done === total ? `사진 ${total}장을 모두 바꿨어요` : `${total}장 중 ${done}장을 바꿨어요`;
  start.disabled = done !== total;
});

start.addEventListener("click", async () => {
  start.disabled = true;
  try {
    await invoke("convert_all");
    status.textContent = "사진을 바꾸고 있어요";
  } catch {
    start.disabled = false;
    status.textContent = "「변환할 사진」 폴더를 열지 못했어요. 폴더가 있는지 확인해 주세요.";
  }
});
