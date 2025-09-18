const container = document.querySelector(".container");
const registerBtn = document.querySelector("#registerBtn");
const loginBtn = document.querySelector("#loginBtn");
const panelText = document.querySelector("#panelText");

registerBtn.addEventListener("click", () => {
  container.classList.add("active");
  panelText.textContent = "Join Us!";
});

loginBtn.addEventListener("click", () => {
  container.classList.remove("active");
  panelText.textContent = "Hello, Welcome!";
});
