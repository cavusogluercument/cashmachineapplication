# E&C Digital Banking

Educational ATM and personal banking simulator. No real money, payment processing or authentication.

[![Banking tests](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/ci.yml/badge.svg)](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/ci.yml)

## Features

- Checking and savings demo accounts, deposits, withdrawals and simulated external and internal transfers.
- Shared daily outgoing limit of TRY 25,000; integer minor-unit calculations.
- Loan payment estimator, virtual card freeze state, transaction search, TXT receipts and CSV statements.
- Seven-day activity chart, session notifications, persistent theme and Turkish/English interface with localized transaction feedback, history and CSV headers.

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

Browser localStorage is editable and is not a secure ledger. Transfers do not reach real recipients. Card freeze is a UI simulation. Loan estimates exclude fees and taxes. Some receipt text and previously displayed notifications remain Turkish. No real credentials or personal financial information should be entered.

## Author

Ercüment Çavuşoğlu

## Browser testing and screenshots

[![Browser tests](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/browser.yml/badge.svg)](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/browser.yml)

Chromium integration tests cover deposits, internal transfers, account switching, card state persistence and mobile overflow. Desktop and mobile screenshots are uploaded as the `banking-screenshots` artifact when generated. See the [workflow runs](https://github.com/cavusogluercument/cashmachineapplication/actions/workflows/browser.yml).

## Deployment

The application is static and can be hosted on GitHub Pages. Enable Pages in repository Settings, choose Deploy from a branch, and select main / (root). Deployment is not yet verified.

## Verified demo screenshots

[Download desktop and mobile screenshots from the successful Chromium run](https://github.com/cavusogluercument/cashmachineapplication/actions/runs/50512179141/artifacts/17319650994).

Fresh screenshots are configured to publish automatically after successful main-branch browser tests; manual runs are also supported. The workflow commits screenshots only after all browser tests pass.

## Validation baseline

- 9 unit tests passed and JavaScript syntax check passed.
- 3 Chromium tests passed, including mobile overflow and persistence.
- Verified baseline: `1bdc8953ba9616c3caccc60c097e12ffb2a832f2`.

This is a browser-only educational simulation, not a real banking service.

## Browser tests locally

```bash
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
npx playwright test
```

The suite includes a fourth test for English feedback and persisted language preference; its latest result is pending verification.
