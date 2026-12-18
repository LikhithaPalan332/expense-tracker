# Expense Tracker

A full-stack MERN application for recording personal expenses, filtering them by category and month, and seeing where the money goes.

## Features

- Add, edit, delete and list expenses (title, amount, category, date, note)
- Filter by category and by month
- Summary view: total spent and breakdown per category (MongoDB aggregation)
- Validation on the server (express-validator and Mongoose schema) and in the UI, with field-level error messages
- Consistent JSON error responses (400 validation, 404 not found, 500 without leaking internals)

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
│   └── src/                          # React app (api/, components/, pages/)
├── CODE0_LOG.md
└── README.md
```

Request flow: React → axios (`client/src/api`) → Express route → validation middleware → controller → Mongoose model → MongoDB. Errors from any layer go to a central error handler.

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

**Prerequisites:** Node.js (LTS), Git, and a MongoDB Atlas cluster (free M0 tier works).

```bash
git clone https://github.com/LikhithaPalan332/expense-tracker.git
cd expense-tracker

# Backend
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# edit .env and fill in your values

# Frontend
cd ../client
npm install
```

Create `server/.env`:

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

## Running the tests

```bash
cd server
npm test
```

The tests run against a separate database (`expense-tracker-test`) and refuse to run if `MONGO_URI_TEST` does not contain `-test`, so real data is never deleted. They cover create, validation failures, malformed JSON, filtering, update, delete, 404 and invalid-id handling, the summary aggregation, and unknown routes. Each test checks both the HTTP response and the database state.

## Screenshots

<!-- Add after the frontend is built -->
![Expense list](docs/screenshots/expense-list.png)
![Validation errors](docs/screenshots/validation-error.png)
![Summary](docs/screenshots/summary.png)
![API test in Postman](docs/screenshots/postman-create-201.png)

Demo link: <optional>

## AI development experience (Code0)

I used the Code0 VS Code extension for <describe in 2-3 sentences how you used it overall>. I treated its output as a draft: I read the code, ran it, and tested it before keeping anything. The full log is in [CODE0_LOG.md](CODE0_LOG.md).

Specific tasks where I used Code0:

1. **<Task 1>:** <what it helped with, what I verified, outcome>
2. **<Task 2>:** 
3. **<Task 3>:** 
<!-- Add up to 5. Copy these from your best CODE0_LOG.md entries. -->

## Known limitations

- No authentication: all expenses are shared in one collection.
- `PUT` requires all required fields (it is a full update, not a patch).
- No pagination on the expense list.
- Amounts are stored as floating-point numbers; totals are rounded to 2 decimals.
- Tests need network access to MongoDB Atlas (your IP must be allowed in Network Access).
- `npm audit` reports moderate vulnerabilities in dev-only dependencies; I did not force-fix them.
- Code0's chat requires GitHub Copilot CLI to be installed and signed in.