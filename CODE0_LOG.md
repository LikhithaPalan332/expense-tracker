# Code0 Development Log

This file records how I used the Code0 (CodeZero) VS Code extension while building this project. Code0's chat uses GitHub Copilot CLI as its provider. I treated its answers as drafts: I applied nothing I could not explain, and I verified each change myself.

## Setup notes

- **Issue 1:** "Add a repository" threw `Cannot read properties of undefined (reading 'split')` while the project had no Git remote. I created files with VS Code's own Explorer and pushed the repo to GitHub first.
- **Issue 2:** Chat failed with "GitHub Copilot CLI is not installed, or it is not on this machine's PATH". I fixed it by running `npm install -g @github/copilot`, confirming `copilot --version`, signing in with `/login`, and reloading VS Code.

---

## Entry 1: Mongoose `new` option deprecation warning

- **Date:** 2026-12-17
- **Prompt:** "In `updateExpense`, Mongoose warns that the `new` option is deprecated. What should I use instead?"
- **How it helped:** It explained that `new: true` is deprecated and that `returnDocument: 'after'` returns the updated document (`'before'` returns the old one). It showed a `findOneAndUpdate` example.
- **What I verified myself:**
  - My code uses `findByIdAndUpdate`, not `findOneAndUpdate` as in Code0's example. I confirmed the same option applies.
  - After changing `{ new: true, ... }` to `{ returnDocument: 'after', ... }`, I restarted the server and sent a PUT in Postman. The warning no longer appeared and the response contained the updated amount. **CONFIRM**
- **Outcome:** Applied the one-line change. Later, Code0's controller review noted `updateExpense` already used `returnDocument: 'after'`, which confirmed the change was in place.

---

## Entry 2: Debugging the failing test suite

- **Date:** 2026-12-18
- **Prompt:** "Why am I getting this error: Test Suites: 1 failed, 12 failed... Time: 163.001 s", then "What does driver handshake error mean".
- **How it helped:** It read my test file and explained that the Jest summary does not show the cause, and that I should look at the first error above it. Its handshake explanation was generic (connection setup failed; possible causes include an unreachable database, wrong URL, TLS/auth mismatch, or incompatible versions). It did not identify the root cause.
- **What I verified myself:**
  - The first error was `Missing required sub-document 'driver' in the client metadata document`, thrown from `mongoose.connect` against `mongodb-memory-server`.
  - `npm ls mongoose mongodb` showed Mongoose 9.13.6 and mongodb-memory-server both use mongodb@7.9.1, so it was not a version mismatch.
  - I switched the tests to a separate Atlas database (`expense-tracker-test`). The next failure was `Could not connect to any servers`, caused by my current IP missing from Atlas Network Access. After allowing it, all 12 tests passed.
- **Outcome:** Replaced `mongodb-memory-server` with a separate Atlas test database. The tests refuse to run unless the database name contains `-test`, so they can never delete real data. I never found the root cause of the in-memory handshake error, and I did not spend more time on it. Code0's explanation was too general to act on, so the debugging was mine.

---

## Entry 3: Reviewing the controller and the tests for edge cases

- **Date:** 2026-12-18
- **Prompt:** "Review `expenseController.js` for bugs and edge cases. List concrete issues only." Then "What edge cases are missing from `expenses.test.js`?"
- **How it helped:** It found two valid issues:
  1. `Date.UTC` treats years 0-99 as 1900-1999, so `?month=0099-01` filtered January 1999.
  2. Amounts with more than 2 decimals were accepted, but the summary rounds to 2 decimals, so `0.004` counted as 0.00.

  It also listed missing tests (amount precision, month boundaries, filtered and empty summaries, invalid updates, create defaults). Its "rejected suggestion" was only a note that `returnDocument: 'after'` was already applied, so it was not a real change.
- **What I verified myself:**
  - I reproduced issue 2 in Postman before fixing it: `{"amount": 0.004}` returned 201. **CONFIRM**
  - After the fix, `0.004` and `0099-01` both return 400. **CONFIRM**
  - I added tests for amount precision, zero amount, the month year range, an invalid update leaving the stored expense unchanged, an empty summary, and month boundaries. `npm test` passes with <N> tests. **CONFIRM and fill in N**
- **Outcome:** Kept both findings but chose my own fixes: months are restricted to 1900-2099 instead of special-casing low years, and amounts are limited to 2 decimals in the validator (and in the form) instead of storing more precision. I added only the tests covering behavior I changed and skipped lower-value ones, such as ordering of same-date expenses.

---

## Entry 4: Stale responses and a React lint error in `App.jsx`

- **Date:** 2026-12-18
- **Prompt:** "Is there any race condition in App.jsx where fast filter changes could show stale results?" Later: "What is this error and how do I fix it?" with the `react-hooks/set-state-in-effect` lint output.
- **How it helped:**
  - It identified a real race: each filter change starts a new request, and a slower earlier response can arrive last and overwrite newer results (errors can be overwritten too). It suggested an `AbortController` or a request ID.
  - For the lint error, it explained that `loadExpenses()` calls state setters synchronously inside `useEffect`, so the rule flags it. It suggested moving the fetch into the effect, updating state in the promise callbacks, and using a `reloadCount` to refetch after saving or deleting.
- **What I verified myself:**
  - I understood why the error occurs: `setError('')` ran synchronously before the first `await` inside the effect.
  - I implemented the fetch inside the effect with an `ignore` flag set in the cleanup function. This achieves the same goal as a request ID without changing the API layer, since an `AbortController` would have needed a `signal` passed through `getExpenses`.
  - `npm run lint` reports no errors. **CONFIRM**
  - Add, edit, delete and filter changes still update both the list and the summary. **CONFIRM**
  - With Chrome DevTools throttled to Slow 4G, switching filters quickly always ended on results matching the last filter selected. **CONFIRM (only if you did it, otherwise delete this line)**
- **Outcome:** Replaced the `loadExpenses` helper with the in-effect fetch. I chose the `ignore` flag over `AbortController`. The stale request still completes on the server; the flag only stops its result reaching the screen.
