import "reflect-metadata";
import express from "express";
import cookieParser from "cookie-parser";
import { DataSource } from "typeorm";
import { User } from "./entity/user.js"; // adjust path if needed
import * as crypto from "crypto";

// --- TypeORM DataSource setup ---
export const AppDataSource = new DataSource({
  type: "sqlite",
  database: "db.sqlite",
  entities: [User], // you can keep ["entity/*.ts"] if you prefer
  synchronize: true,
  logging: true,
});

// Initialize DB before starting server
async function connectDatabase() {
  try {
    await AppDataSource.initialize();
    console.log("Database connected successfully!");
  } catch (error) {
    console.error("Error connecting to the database:", error);
    process.exit(1);
  }
}

await connectDatabase();
const userRepo = AppDataSource.getRepository(User);

function hashPassword(password: string, salt: string): string {
  // 100k iterations is okay for a toy; bump higher in real apps
  const iterations = 100_000;
  const keylen = 64;
  const digest = "sha512";

  return crypto
    .pbkdf2Sync(password, salt, iterations, keylen, digest)
    .toString("hex");
}

function renderError(message: string) {
  return `<div class="message" style="color: crimson;">${message}</div>`;
}

function renderSuccess(message: string) {
  return `<div class="message" style="color: green;">${message}</div>`;
}

// --- Express app ---
const app = express();

// static files (your landing page, CSS, etc.) from /public
app.use(express.static("public"));

// parse form bodies and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// parse cookies
app.use(cookieParser());

/**
 * Helper: HTML fragment for "guest" user-info box
 * (htmx will inject this into the landing page)
 */
const guestInfoHtml = `
  <div>
    <p class="muted">You're not logged in.</p>
    <p class="muted">Log in or sign up to see your personalized dashboard.</p>
  </div>
`;

/**
 * GET /api/user-info
 * Called by htmx (hx-get="/api/user-info") on page load and refresh.
 * Uses cookies to figure out who the user is and returns a small HTML snippet.
 */
app.get("/api/user-info", async (req, res) => {
  const userId = req.cookies.userId;

  if (!userId) {
    return res.send(guestInfoHtml);
  }

  const user = await userRepo.findOne({
    where: { id: Number(userId) },
  });

  if (!user) {
    return res.send(guestInfoHtml);
  }

  const initial = user.firstName?.charAt(0)?.toUpperCase() || "?";

  res.send(`
    <div>
      <div class="user-row">
        <div class="avatar">${initial}</div>
        <div>
          <div class="user-name">${user.firstName} ${user.lastName}</div>
          <div class="user-email">${user.email}</div>
        </div>
      </div>
      <p class="muted">You are logged in. Enjoy your stay 👋</p>
    </div>
  `);
});

/**
 * POST /signup
 * Called by your signup form (classic form submit or htmx).
 */
app.post("/signup", async (req, res) => {
  const { firstName, lastName, email, password, confirmPassword, avatar } =
    req.body;

  if (!firstName || !lastName || !email || !password || !confirmPassword) {
    return res.send(renderError("Please fill in all fields."));
  }

  if (password !== confirmPassword) {
    return res.send(renderError("Passwords do not match."));
  }

  // very naive "user already exists" check
  const existing = await userRepo.findOne({ where: { email } });
  if (existing) {
    return res.send(renderError("User with that email already exists."));
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const hashedPassword = hashPassword(password, salt);

  const user = userRepo.create({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    salt,
    avatar: avatar ?? "",
  });
  await userRepo.save(user);

  // set a cookie so we know who this is next time
  res.cookie("userId", String(user.id), { httpOnly: true });

  // For htmx you might send a fragment; for a classic form, redirect:
  res.set("HX-Redirect", "/");
  return res.send(renderSuccess("Account created successfully. Redirecting…"));
});

/**
 * POST /login
 * Very basic "login" for the toy app: just check if a user exists with that email/password.
 */
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await userRepo.findOne({ where: { email } });

  if (!email || !password) {
    return res.send(renderError("Please fill in all fields."));
  }

  if (!user) {
    return res.send(renderError("Invalid email or password."));
  }

  const hashedPassword = hashPassword(password, user.salt);

  if (user.password !== hashedPassword) {
    return res.send(renderError("Invalid email or password."));
  }

  res.cookie("userId", String(user.id), { httpOnly: true });
  res.set("HX-Redirect", "/");
  return res.send(renderSuccess("Logged in successfully. Redirecting…"));
});

/**
 * POST /logout
 * Clear the cookie and bounce back to landing.
 */
app.post("/logout", (req, res) => {
  res.clearCookie("userId");
  res.redirect("/");
});

// --- Start server ---
app.listen(3000, () => {
  console.log("Server listening on http://localhost:3000");
});
