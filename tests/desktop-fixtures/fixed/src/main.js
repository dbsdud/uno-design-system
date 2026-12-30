const RATE = 1389;
const amount = document.querySelector("#amount");
const result = document.querySelector("#result");

const show = () => {
  const won = Number(amount.value.replace(/\D/g, ""));
  result.textContent = (won / RATE).toLocaleString("en-US", { style: "currency", currency: "USD" });
};

amount.addEventListener("input", show);
document.querySelectorAll("[data-add]").forEach((button) =>
  button.addEventListener("click", () => {
    amount.value = String(Number(amount.value.replace(/\D/g, "")) + Number(button.dataset.add));
    show();
  }),
);
document.querySelector("#clear").addEventListener("click", () => {
  amount.value = "";
  show();
  amount.focus();
});
