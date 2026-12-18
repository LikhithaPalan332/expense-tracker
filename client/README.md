# Expense Tracker

A full-stack MERN application for recording personal expenses, filtering them by category and month, and seeing where the money goes.

**Problem it solves:** people lose track of small everyday spending. This app gives a fast way to record expenses and a summary of totals per category.

## Features

- Add, edit, delete and list expenses (title, amount, category, date, optional note)
- Filter by category and by month
- Summary: total spent, count, and per-category totals and share (MongoDB aggregation), which follows the active filters
- Validation on both sides: express-validator and the Mongoose schema on the server, plus instant checks in the form. Server errors are shown under the matching field.
- Amounts limited to 2 decimal places; months limited to years 1900-2099
- Consistent JSON errors (400 validation, 404 not found, 500 without leaking internals)
- Loading, empty and error states in the UI

## Technologies

- **MongoDB Atlas** with **Mongoose**
- **Express.js** and **Node.js** (helmet, cors, morgan, express-validator)
- **React** (Vite) with axios
- **Testing:** Jest and Supertest
- **Tooling:** ESLint, nodemon, Postman, Code0 (VS Code extension)

## Architecture

```
expense-tracker/
├── server/
│   ├── src/
│   │   ├── config/db.js              # MongoDB connection
│   │   ├── models/Expense.js         # Mongoose schema and categories
│   │   ├── controllers/              # Request handlers and aggregation
│   │   ├── routes/expenseRoutes.js   # Route definitions
│   │   ├── middleware/               # Validation rules and error handling
│   │   ├── app.js                    # Express app (no listen, so tests can import it)
│   │   └── server.js                 # Connects to DB, then starts listening
│   └── tests/expenses.test.js
├── client/
│   └── src/
│       ├── api/expenses.js           # The only place that talks to the API
│       ├── components/               # ExpenseForm, ExpenseList, Filters, Summary
│       └── App.jsx                   # Owns state; fetches list and summary together
├── docs/screenshots/
├── CODE0_LOG.md
└── README.md
```

Request flow: React → axios (`client/src/api`) → Express route → validation middleware → controller → Mongoose model → MongoDB. Errors from any layer reach one central error handler.

Design choices:
- `app.js` and `server.js` are separate so Supertest can test the app without opening a port.
- Components are presentational; `App` owns the data. The form is reused for add and edit.
- The list and summary are fetched together so they cannot disagree, and an `ignore` flag in the effect discards stale responses when filters change quickly.
- Request bodies are picked field by field in the controller, which prevents injecting unexpected fields.

### API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/expenses?category=&month=YYYY-MM` | List expenses (newest first), optional filters |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense (all required fields must be sent) |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/expenses/summary?category=&month=YYYY-MM` | Total, count and per-category totals |

## Setup and installation

**Prerequisites:** Node.js (LTS), Git, and a MongoDB Atlas cluster (the free M0 tier works).

```bash
git clone https://github.com/LikhithaPalan332/expense-tracker.git
cd expense-tracker

cd server
npm install
cd ../client
npm install
```

Create `server/.env` (see `server/.env.example`):

```
PORT=5000
MONGO_URI=mongodb+srv://likithapalan_db_user:ExpenseTrack2026@cluster0.co2nhmo.mongodb.net/expense-tracker
MONGO_URI_TEST=mongodb+srv://likithapalan_db_user:ExpenseTrack2026@cluster0.co2nhmo.mongodb.net/expense-tracker-test
CLIENT_URL=http://localhost:5173
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

In MongoDB Atlas, create a database user and add your current IP under **Network Access**.

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: React app on http://localhost:5173
cd client
npm run dev
```

## Running the tests and lint

```bash
cd server
npm test

cd ../client
npm run lint
```

The tests run against a separate database (`expense-tracker-test`) and refuse to run unless `MONGO_URI_TEST` contains `-test`, so real data is never deleted. They cover create, validation failures (including amount precision), malformed JSON, filtering and month boundaries, update (including a rejected update leaving data unchanged), delete, 404 and invalid-id handling, the summary aggregation, and unknown routes. Each test checks both the HTTP response and the database state.

I also tested the full workflows manually in Postman and in the browser (add, edit, cancel, delete, filters, error states, server stopped).

## Screenshots

<!-- Replace with your real file names from docs/screenshots -->
![Main view](docs/screenshots/main_page.png)
![Summary table](docs/screenshots/summary.png)
![Mongodb](docs/screenshots/mongodb_db.png)
![Filter](docs/screenshots/filter.png)
![Server run from Backend](docs/screenshots/server_run.png)
![Client run from Backend](docs/screenshots/client_run.png)
![API test in Postman](docs/screenshots/postman.png)

Demo link: <optional>

## AI development experience (Code0)

I used the Code0 VS Code extension as a reviewer and debugging aid. Its chat runs on GitHub Copilot CLI, which I had to install and sign in to first. I asked it to explain warnings and errors, review my controller and tests, and diagnose a React lint problem. I read each answer critically, applied only what I could explain, and verified changes by running the app, Postman, `npm test` and `npm run lint`. Full details are in [CODE0_LOG.md](CODE0_LOG.md).

Specific tasks where I used Code0:

1. **Mongoose deprecation warning:** it explained that `new: true` is replaced by `returnDocument: 'after'`. I applied it to `findByIdAndUpdate` (its example used `findOneAndUpdate`) and confirmed in Postman that the warning disappeared and the updated document was returned.
2. **Failing test suite:** it told me to look for the first error rather than the Jest summary, but its explanation of the `driver` handshake error was generic. I found the real problems myself (checked driver versions, then an Atlas IP restriction) and moved the tests to a separate guarded Atlas test database.
3. **Controller and test review:** it found two valid bugs, years 0-99 in `Date.UTC` and amounts with more than 2 decimals that round to zero in the summary. I reproduced the second one, fixed both my own way, and added tests for the changed behavior.
4. **Stale responses and lint error in `App.jsx`:** it identified a race condition and explained the `set-state-in-effect` rule. I moved the fetch into the effect with an `ignore` flag and a `reloadCount`, then confirmed lint passes and the app still updates correctly.

## Known limitations

- No authentication: all expenses share one collection.
- `PUT` is a full update, so all required fields must be sent.
- No pagination on the expense list.
- Amounts are stored as floating-point numbers (limited to 2 decimals, totals rounded to 2 decimals).
- An expense added while a filter is active may not appear in the list if it does not match the filter (it is still saved).
- The form's default date uses UTC, so very early in the morning in UTC+5:30 it can show the previous day.
- Category lists are duplicated in the client and server and must be kept in sync.
- Tests need network access to MongoDB Atlas (your IP must be allowed in Network Access). I first tried `mongodb-memory-server`, but its connection failed with `Missing required sub-document 'driver'`, and I did not find the cause.
- `npm audit` reports moderate vulnerabilities in dev-only dependencies; I did not force-fix them.
- A stale request still completes on the server; the `ignore` flag only prevents its result from being displayed.
- Code0's chat requires GitHub Copilot CLI to be installed and signed in.