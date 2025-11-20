# Diesel Tracker

Diesel Tracker is a small full‑stack web application for logging and reviewing vehicle diesel consumption. It uses a React frontend (Create React App) in `src/`/`public/` and an Express + MySQL backend in the `backend/` folder.

This README shows how to install, run, and configure the project on Windows (PowerShell examples). It also highlights an important security note about the current database credentials in `backend/db.js`.

---

## Tech stack

- Frontend: React (Create React App)
- Backend: Node.js, Express
- Database: MySQL (mysql2)
- Other: dotenv, cors, body-parser

---

## Prerequisites

- Node.js (v16+ recommended) and npm installed
- MySQL server accessible (local or remote)
- Windows PowerShell (examples below use PowerShell)
- Basic familiarity with terminals and editing `.env` files

---

## Quick command cheatsheet (PowerShell)

From project root (example path: `D:\project\diesel`):

- Install frontend deps:
  cd D:\project\diesel; npm install

- Start frontend dev server:
  cd D:\project\diesel; npm start

- Build frontend for production:
  cd D:\project\diesel; npm run build

- Run frontend tests:
  cd D:\project\diesel; npm test

Backend (in `backend/`):

- Install backend deps:
  cd D:\project\diesel\backend; npm install

- Start backend (production / simple dev):
  cd D:\project\diesel\backend; node .\server.js

- Optional: Run backend with auto-reload (nodemon):
  cd D:\project\diesel\backend; npm install --save-dev nodemon; npx nodemon .\server.js

---

## Install

1. Clone or copy the repository and open a PowerShell terminal.
2. Install frontend dependencies from project root:

   cd D:\project\diesel; npm install

3. Install backend dependencies:

   cd D:\project\diesel\backend; npm install

---

## Run (development)

- Start the backend first (default port 5000):

  cd D:\project\diesel\backend; node .\server.js

- Start the frontend (CRA dev server, default port 3000):

  cd D:\project\diesel; npm start

Open the frontend at http://localhost:3000. The frontend communicates with the backend at http://localhost:5000 by default.

---

## Environment variables

The project currently commits DB credentials in `backend/db.js`. You should remove those credentials, rotate the password, and switch to environment variables.

Suggested `.env` file (place inside `backend/`):

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=dieseldatabase
PORT=5000

Steps to use `.env` safely:

1. Create `backend/.env` with the keys above.
2. Ensure `backend/db.js` reads values from `process.env` by adding `require('dotenv').config()` at the top and using `process.env.DB_*` values.
3. Add `backend/.env` to `.gitignore` so credentials are not committed.

Note: `dotenv` is already listed as a dependency in `backend/package.json`.

---

## File structure (important files)

- `package.json` — frontend (Create React App) scripts & deps
- `src/` — React source files (components: `App.js`, `DieselForm.jsx`, `AdminPage.jsx`, `LoginPage.jsx`, etc.)
- `public/` — static HTML & assets
- `backend/package.json` — backend deps (`express`, `mysql2`, `dotenv`, etc.)
- `backend/server.js` — Express server (endpoints: POST `/submit`, POST `/login`, GET `/entries`)
- `backend/db.js` — database connection (currently uses hardcoded credentials; move to `.env`)

---

## API (summary)

- POST /submit — submit a diesel consumption record
- POST /login — authenticate user (returns user details on success)
- GET /entries — list all consumption entries (sorted by `updated_on` desc)

(See `backend/server.js` for field names and expected payload shapes.)

---

## Testing & linting

- Frontend tests (CRA):
  cd D:\project\diesel; npm test

- Backend: no tests are provided currently. Consider adding Jest or Mocha tests for server endpoints.

- Linting: no `lint` script is present. Adding ESLint and a `npm run lint` script is recommended.

- after importing the schema please create a DB user with appropriate permissions for the app to use.
---

## Build & deployment notes

Two common approaches:

1. Separate hosting (recommended for small teams)
   - Deploy frontend (contents of `build/`) to a static host (Netlify, Vercel, S3 + CloudFront).
   - Deploy backend to a Node host (Render, Heroku, DigitalOcean App Platform, VPS).
   - Configure backend `PORT` and DB credentials in the host environment.

2. Serve frontend from backend (single deploy)
   - Run `npm run build` in the frontend, then configure `backend/server.js` to serve `build/` as static files with `express.static`.
   - Deploy the backend so a single host serves both API and frontend.

Security: use a managed DB or a properly firewalled MySQL instance and do not commit credentials.

---

## Troubleshooting

- "Database connection refused" – ensure MySQL is running and credentials in `backend/.env` are correct.
- "CORS" errors – verify the backend is running and that `cors()` is enabled (it is in `server.js`).
- Port conflicts – change `PORT` in `backend/.env` or stop other services using the same port.
- If you find real credentials in `backend/db.js`, rotate the password immediately and replace with an environment variable approach.

---

## Contribution

Contributions are welcome. Suggested workflow:

1. Fork or branch from `main`.
2. Implement changes and run tests locally.
3. Open a pull request with a clear description and small changes.

Please avoid committing any secrets. Add tests for new logic where possible.

---

## License

This repository has no license file by default. Suggested: MIT. If you want this repo to be open-source under MIT, add a `LICENSE` file with MIT text.

---

## Security note (important)

`backend/db.js` currently contains hardcoded database credentials. Do not keep real credentials in version control. Replace the values with environment variables, rotate the compromised password immediately, and add `backend/.env` to `.gitignore`.

---


