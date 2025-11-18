# TinyStack

TinyStack is a lightweight full stack starter kit designed for people who want to build clean modern apps without heavy frameworks or build systems. It focuses on clarity and simplicity while still delivering useful features like server side persistence, authentication, HTML enhanced interactions, and a clean UI.

TinyStack uses small, powerful libraries that work together seamlessly. Everything is plain HTML, CSS, and JavaScript on the front end with a minimal Express and TypeORM back end.

## Features

- Zero build step. All frontend files are plain HTML, CSS, and JS.
- Server side persistence using SQLite and TypeORM.
- Cookie based login and logout using real password hashing.
- Dynamic page behavior powered by htmx, no client framework required.
- Clean styling with handcrafted vanilla CSS.
- Simple folder structure so it is easy to understand and modify.

## Libraries Used

### Express

A fast and minimal web framework for Node.js. Handles routing, sessions, static files, and form submissions.

### TypeORM

A TypeScript first ORM used here with SQLite. It lets you define entities using classes and decorators so your database stays in sync with your code.

### SQLite

A small file based database that requires no setup. Perfect for small apps, prototypes, and local development.

### htmx

A small library that lets your HTML make HTTP requests directly. Use attributes like hx-get and hx-post to load fragments, post forms, refresh UI, and more. No SPA framework required.

### crypto (Node built in)

Used for secure password hashing with pbkdf2 and per user salts.

### reflect-metadata

Required by TypeORM so decorators like Column and Entity can work correctly.

## File Structure

    public/
      index.html
      signup.html
      signin.html
      index.css
      scripts...

    src/
      entity/
        User.ts
      server.ts
      hashing logic
      routes

Everything in the public folder is served directly by Express. Everything in src runs your server, handles routes, talks to the database, and returns HTML fragments for htmx.

## How It Works

1. The user signs up or logs in. The server hashes the password using pbkdf2 and stores the hash and salt in SQLite.
2. The server sets a cookie with the user id.
3. The landing page uses htmx to call an endpoint like GET /api/user-info. The server looks at the cookie and returns a small HTML snippet showing either the user profile or a guest message.
4. Logout clears the cookie and the frontend refreshes the info panel using htmx.

Everything is simple HTML swapping. No global state on the client.

## Why TinyStack

TinyStack is for developers who want to understand every moving piece in a full stack app without diving into giant frameworks. You can add any library later, but the base is clean and easy to reason about. It is small, hackable, and perfect as a learning tool, a prototype platform, or a foundation for your own project.

## Getting Started

Install dependencies:

    npm install

Run the development server:

    npm run dev

Navigate to:

    http://localhost:3000

Explore the code and make it your own.

## License

MIT License. Do whatever you like with it.
