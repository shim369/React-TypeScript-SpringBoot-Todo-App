# React × Spring Boot Todo App

**English** | [日本語](README.ja.md)

![Screenshot](docs/screenshot.png)

A Todo app with a React (TypeScript) frontend and a Spring Boot REST API.
The frontend and backend live together in this repository under `frontend/` and `backend/`.

| | Stack |
|---|---|
| frontend | React 19 / React Router 8 / TypeScript 7 / Vite 8 / lottie-web |
| backend | Spring Boot 4.2 / Java 21 / Spring Data JPA / Spring Security / MySQL |

## API (backend)

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create an account (JSON) |
| POST | `/auth/login` | Log in (form fields `username`, `password`) |
| POST | `/auth/logout` | Log out |
| GET | `/auth/me` | Current user, or 204 when logged out |
| GET | `/task/getAll` | List tasks |
| GET | `/task/get/{id}` | Get a task |
| POST | `/task/add` | Create a task |
| PUT | `/task/update/{id}` | Update a task |
| DELETE | `/task/delete/{id}` | Delete a task |

`title` and `url` are required, up to 255 characters each, and `url` must be http(s).
Invalid input returns 400 and an unknown id returns 404.

`/task/**` needs a login (401 otherwise) and only returns your own tasks.
Every POST, PUT and DELETE must send the `XSRF-TOKEN` cookie back as an `X-XSRF-TOKEN` header.

## Getting started

You need Java 21+, Node.js 22.22.2+ (or 24.15+) and MySQL.

Create a database and a user that can only reach that database:

```sql
CREATE DATABASE springboot_react;
CREATE USER 'todo'@'localhost' IDENTIFIED BY '<password>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON springboot_react.* TO 'todo'@'localhost';
```

```bash
# backend (http://localhost:8080)
cd backend
cp .env.example .env   # then set DB_PASSWORD in .env
./mvnw spring-boot:run

# frontend (http://localhost:3000)
cd frontend
npm install
npm start
```

The Vite dev server forwards `/task/` and `/auth/` to the backend.
In production, serve the frontend and the API from the same origin, and return `index.html` for unknown paths.

Open http://localhost:3000 and create an account. The **first** account takes over any tasks saved before login was added.

The backend reads these from `backend/.env` or from environment variables, which take priority.
`.env` is ignored by git.

| Variable | Used by | Default |
|---|---|---|
| `DB_URL` | backend | `jdbc:mysql://localhost/springboot_react` |
| `DB_USERNAME`, `DB_PASSWORD` | backend | none (required) |
| `SERVER_ADDRESS` | backend | `127.0.0.1` |
| `CORS_ALLOWED_ORIGINS` | backend | `http://localhost:3000` (comma-separated) |
| `COOKIE_SECURE` | backend | `false` (set to `true` when using HTTPS) |

### Tests

```bash
cd backend && ./mvnw verify   # uses in-memory H2, no MySQL needed
cd frontend && npm test
```

## Security

- Login uses a server-side session in an HttpOnly, SameSite=Strict cookie, with CSRF protection. Passwords are stored as bcrypt hashes.
- 10 wrong passwords in a row lock the account for 15 minutes.
- The API only listens on `127.0.0.1` by default. Before exposing it, use HTTPS and set `COOKIE_SECURE=true`. Anyone who can reach the app can register.
- CORS allows only the configured frontend origin.
- Input is validated on the server. Only http(s) URLs are stored or rendered as links, which blocks `javascript:` links.
- Responses carry security headers, and the built page has a Content-Security-Policy.

## History

This project started as separate `-Frontend` / `-Backend` repositories tied together with git submodules.
They were merged with `git subtree`, so the commit history from that period is preserved here.
