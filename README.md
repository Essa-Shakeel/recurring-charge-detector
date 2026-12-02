# Recurring Charge Detector

Upload your transactions and it finds the subscriptions you forgot about.

**Live demo: [essa-shakeel.github.io/recurring-charge-detector/](https://essa-shakeel.github.io/recurring-charge-detector/)**

[![Recurring Charge Detector screenshot](assets/preview.png)](https://essa-shakeel.github.io/recurring-charge-detector/)

[![tests](https://github.com/Essa-Shakeel/recurring-charge-detector/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/recurring-charge-detector/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #7 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Budgeting & Cash Flow.

## Features

- Reads a card or bank CSV from a file upload or pasted text
- Cleans merchant names so store numbers and card ids do not split one subscription
- Detects weekly, every-two-weeks, monthly and yearly charges
- Flags a merchant only when its amounts stay within 10% of the typical price
- Lists yearly cost, last charge and next expected date for each subscription
- Runs in the browser, nothing is uploaded

## How it works

Merchants are grouped by a cleaned name. A group is recurring when it has 3+ charges, the median gap sits within tolerance of 7, 14, 30 or 365 days, and every amount is within 10% of the median. Yearly cost is `typical amount x charges per year`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/recurring-charge-detector.git
cd recurring-charge-detector
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
