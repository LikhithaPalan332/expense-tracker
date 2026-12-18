# Code0 Development Log

This file records how I used the Code0 (CodeZero) VS Code extension while building this project.

## Setup notes (what actually happened)

- Installed Code0 on 2026-12-17. VS Code version: <fill in>. Code0 version: <fill in>.
- Code0's sidebar has Files, Git Tree, Chat, Functions, Tasks and Graph tabs. It asks you to connect a repository.
- **Issue 1:** "Add a repository" threw `Cannot read properties of undefined (reading 'split')` while the project had no Git remote. I created files with VS Code's own Explorer and pushed the repo to GitHub first.
- **Issue 2:** Chat failed with "GitHub Copilot CLI is not installed, or it is not on this machine's PATH". Code0 uses Copilot CLI as its provider. I fixed it by running `npm install -g @github/copilot`, confirming `copilot --version`, signing in with `/login`, and reloading VS Code.

---

## Entry 1: Debugging the failing in-memory MongoDB test setup

- **Date:** 2026-12-18
- **Task / prompt I gave Code0:** "Why am I getting this error: Test Suites: 1 failed... Time: 163.001 s", then "what does driver handshake error mean"
- **How it helped:** It read my test file and explained that the summary alone doesn't show the cause and I should look at the first error above it. Its handshake explanation was generic (connection setup failed; could be unreachable DB, wrong URL, TLS/auth, or incompatible versions). It did not identify the root cause.
- **What I verified myself:**
  - Ran `npm ls mongoose mongodb`: Mongoose 9.13.6 and mongodb-memory-server both use mongodb@7.9.1, so it was not a driver version mismatch.
  - Tests still failed with the in-memory server, so I switched to a separate Atlas database (`expense-tracker-test`).
  - The next failure was an Atlas "could not connect" error caused by my IP not being on the Network Access list. After adding my IP, all 12 tests passed.
- **Outcome:** Replaced `mongodb-memory-server` with a separate Atlas test database. Added a guard in the tests that refuses to run unless the database name contains `-test`, so tests can never delete real data. <add what you kept or rejected from Code0's suggestion>

---
## Entry 2: Reviewing the expense controller with Code0

- **Task / prompt I gave Code0:** "Review expenseController.js for bugs and edge cases. List concrete issues only." Then "What edge cases are missing from expenses.test.js?"
- **How it helped:** It flagged two valid issues: (1) `Date.UTC` maps years 0-99 to 1900-1999, so `?month=0099-01` filtered the wrong year; (2) amounts with more than 2 decimals pass validation but round to 0.00 in the summary. It also listed missing test cases.
- **What I verified myself:** I reproduced both in Postman before fixing them <do this first and note the results>. After the fixes, `0099-01` returns 400 and `0.004` returns 400. I added <N> tests and all pass.
- **Outcome:** Kept both fixes, but restricted months to 1900-2099 instead of special-casing low years. Limited amounts to 2 decimals instead of storing more precision. Added only the tests covering behavior I changed. Skipped others, such as ordering for same-date expenses, as low value. <note anything Code0 said that you rejected, e.g. its "rejected suggestion" was just a note that I'd already applied the returnDocument fix>

---

## Entry 3: <e.g. Building the ExpenseList React component>

- **Date:** 
- **Task / prompt I gave Code0:** 
- **How it helped:** 
- **What I verified myself:** 
- **Outcome:** 

---

## Entry 4: <e.g. Review of tests for missing edge cases>

- **Date:** 
- **Task / prompt I gave Code0:** 
- **How it helped:** 
- **What I verified myself:** 
- **Outcome:** 

