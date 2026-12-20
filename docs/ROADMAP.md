# E&C Digital Banking — modernization roadmap

This is an educational ATM simulator, not a real banking service. Never enter real banking credentials.

## Milestones

- [ ] Audit existing HTML, CSS and JavaScript and preserve legacy behavior.
- [ ] Build responsive dashboard, login and accessible navigation.
- [ ] Implement integer-minor-unit accounting, validated deposits, withdrawals and simulated transfers.
- [ ] Add loan estimates, transaction history and downloadable receipts.
- [ ] Add simulated card controls, charts, Turkish/English localization and theme switching.
- [ ] Add unit tests for invalid amounts, insufficient funds and transaction invariants.
- [ ] Configure CI and static demo deployment.
- [ ] Update README with setup, screenshots and limitations.

## Security boundaries

Demo credentials and browser storage are not secure authentication. No real payments, personal data or banking integrations. A production banking service would require server-side authentication, authorization, audited accounting and regulatory review.

## Definition of done

All core flows tested; keyboard-accessible responsive UI; no real credentials; documented setup; verified CI and demo deployment.
