# Playwright QA Portfolio

[![Tests](https://github.com/FalconQA/playwright-qa-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/FalconQA/playwright-qa-portfolio/actions/workflows/tests.yml)

A small test suite in Playwright and TypeScript. It covers the main user flows of a demo web shop and the life cycle of a booking in a demo REST API.

| Area | Application | Tests |
|---|---|---|
| UI | [Swag Labs](https://www.saucedemo.com) | 7 |
| API | [Restful Booker](https://restful-booker.herokuapp.com) | 5 |

## What is covered

**UI**
- Login: successful login, locked out user, direct access without login
- Shopping: sorting by price, cart badge, complete order with a check of the total, required postal code

**API**
- Create and read back a booking
- Partial update changes only the sent fields
- Delete without a token is refused
- A deleted booking can no longer be read
- Missing required field (known bug, see below)

## Run it

You need Node.js 22 or newer.

```bash
npm ci
npx playwright install chromium
npm test
```

| Command | What it does |
|---|---|
| `npm run test:ui` | UI tests only |
| `npm run test:api` | API tests only |
| `npm run test:headed` | UI tests in a visible browser |
| `npm run report` | Opens the last HTML report |

Set `UI_URL` or `API_URL` to run the same tests against another environment.

## Structure

```
data/       test data and a booking builder
fixtures/   logged-in user and page objects for the tests
pages/      page objects with locators and actions
tests/ui    UI tests
tests/api   API tests
```

## Decisions

- **Independent tests.** Each test creates its own data, so tests can run in parallel and in any order.
- **Stable locators.** The tests use the `data-test` attributes and button names, not CSS paths.
- **No fixed waits.** Playwright assertions wait for the expected state.
- **Assertions stay in the tests.** Page objects only describe the page and its actions.
- **Retries only in CI.** The demo sites are public and can be slow. Locally, a flaky test should be visible.

## Known bug in the API

`POST /booking` without `firstname` answers `500 Internal Server Error`. A missing required field is a client error, so the expected answer is `400 Bad Request`.

The test keeps the correct expectation and is marked with `test.fail()`. When the bug is fixed, the test reports it and the mark can be removed.

## Use of AI

This project was written with the help of Claude (Anthropic).

## Author

Dragan Bojkovski, QA Engineer and former QA Manager, Kumanovo, North Macedonia
[LinkedIn](https://www.linkedin.com/in/draganbojkovski)
