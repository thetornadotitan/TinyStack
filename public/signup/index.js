const form = document.getElementById("signupForm");
const message = document.getElementById("message");

message.textContent = "";

form.addEventListener("submit", function (e) {
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPass = document.getElementById("confirmPassword").value;

  // if something is wrong, stop POST
  if (!firstName || !lastName || !email || !password || !confirmPass) {
    e.preventDefault();
    message.textContent = "Please fill in all fields.";
    message.style.color = "crimson";
    return;
  }

  if (password !== confirmPass) {
    e.preventDefault();
    message.textContent = "Passwords do not match.";
    message.style.color = "crimson";
    return;
  }

  // else: allow browser to POST naturally to /signup
});
