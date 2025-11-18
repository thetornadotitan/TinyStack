const form = document.getElementById("loginForm");
const message = document.getElementById("message");

form.addEventListener("submit", function (e) {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // Demo placeholder — replace with real logic
  if (email && password) {
    message.textContent = "Login successful!";
  } else {
    e.preventDefault();
    message.textContent = "Login Failed!";
    message.style.color = "crimson";
  }
});
