# Changelog

## 2.0.0

- Final package version prepared after successful release candidate validation (Banking #75 and Browser #53).
- GitHub Release publication is a separate manual step.

## 2.0.0-rc.1

- Original E&C logo, premium landing and responsive dashboard.
- Combined account balances and quick transaction actions.
- Transfer confirmation and cancellation.
- Individual digital receipt previews and TXT downloads.
- Demo card renewal and frozen-state styling.
- Spending categories, per-account monthly budgets and six-month reports.
- Expanded Chromium regression suite and automated screenshot generation.
- Validation: Banking tests #71 and Browser tests #49 passed for commit 6a2cb7a.
- Known limitations: legacy internal deposits may appear as income; localStorage is not a secure or atomic ledger.

## 2.0.0-beta.1

- Modern E&C Digital Banking interface and demo entry.
- Integer minor-unit transaction engine and automated tests.
- Checking and savings accounts, simulated external and internal transfers.
- Loan estimator, virtual card, statements, receipts and analytics.
- Shared daily outgoing limit, session notifications and persistent theme.
- Partial Turkish/English interface.

Known limitations: browser-only storage, no real payment or authentication, no atomic cross-account ledger, browser integration tests pending.
