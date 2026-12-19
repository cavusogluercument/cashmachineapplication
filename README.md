# E&C Digital Banking

Educational ATM and personal banking simulator. No real money, payment processing or authentication.

[![Banking tests](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/ci.yml/badge.svg)](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/ci.yml)

## Features

- Checking and savings demo accounts, deposits, withdrawals and simulated external transfers.
- Shared daily outgoing limit of TRY 25,000; integer minor-unit calculations.
- Loan payment estimator, virtual card freeze state, transaction search, TXT receipts and CSV statements.
- Seven-day activity chart, session notifications, persistent theme and partial Turkish/English interface.

## Run locally

Requires a local HTTP server because the app uses ES modules.

```bash
python -m http.server 8000
```

Open http://localhost:8000 and enter the demo account. No credentials required.

## Tests

```bash
npm test
```

Node.js 22 recommended. GitHub Actions runs core tests and syntax checks.

## Architecture

`index.html` — interface; `style.css` — responsive styling; `app.js` — browser state and UI; `bank-core.mjs` — pure financial calculations; `tests/` — unit tests.

## Limitations

Browser localStorage is editable and is not a secure ledger. Transfers do not reach real recipients. Card freeze is a UI simulation. Loan estimates exclude fees and taxes. Dynamic messages are currently Turkish. No real credentials or personal financial information should be entered.

## Author

Ercüment Çavuşoğlu
