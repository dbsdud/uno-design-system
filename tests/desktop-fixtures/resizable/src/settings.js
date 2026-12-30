const goal = document.querySelector("#goal");
goal.value = localStorage.getItem("goal") ?? goal.value;
document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  localStorage.setItem("goal", goal.value);
  window.__TAURI__.window.getCurrentWindow().close();
});
