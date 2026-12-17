# Playwright Automation Framework

[![tests](https://github.com/istiwiska/playwright-automation-framework/actions/workflows/tests.yml/badge.svg)](https://github.com/istiwiska/playwright-automation-framework/actions/workflows/tests.yml)

UI and API test automation with Playwright and TypeScript, run on every push with GitHub Actions.

It tests two public demo applications:

| Layer | Application | What is covered |
| --- | --- | --- |
| UI | [Sauce Demo](https://www.saucedemo.com) | Login, session protection, sorting, cart, checkout totals, required fields |
| API | [Restful Booker](https://restful-booker.herokuapp.com) | Authentication, create, read, search, update, delete, access control |

There are 27 test cases. The 15 UI cases run on Chromium, Firefox, and a mobile viewport, and the 12 API cases run once.

## Run it

You need Node.js 20 or newer.

```bash
npm install
npx playwright install chromium firefox
npm test
```

| Command | What it does |
| --- | --- |
| `npm run test:smoke` | Critical paths only |
| `npm run test:ui` | UI tests on all browsers |
| `npm run test:api` | API tests |
| `npm run report` | Opens the last HTML report |
| `npm run typecheck` and `npm run lint` | Static checks |

Set `UI_BASE_URL` or `API_BASE_URL` to run against another host.

## Structure

```
src/
  api/        Booking API client
  config/     Base URLs
  data/       Demo users, products, booking factory
  fixtures/   Ready-to-use pages, API token, and a booking with cleanup
  pages/      Page objects
tests/
  api/        API tests
  ui/         UI tests
```

## Design choices

- **Fixtures handle setup.** A test that asks for `inventoryPage` starts logged in. A test that asks for `booking` gets its own record, which is deleted afterwards.
- **Page objects act, tests assert.** Page objects hold locators and actions. Expected results stay in the test, where a reader looks for them.
- **No fixed waits.** Tests rely on Playwright's auto-waiting and retrying assertions.
- **Independent tests.** Every test creates its own state, so all of them can run in parallel and in any order.
- **Expected totals are calculated.** The checkout test works out subtotal, tax, and total itself instead of trusting the page.
- **Missing `await` fails the build.** The `no-floating-promises` lint rule catches a common cause of flaky tests.

## API quirks

Restful Booker differs from common REST practice in a few places. The tests document the current behavior, so a change will be noticed.

| Request | Actual | Usual |
| --- | --- | --- |
| `POST /auth` with a wrong password | 200 with `Bad credentials` | 401 |
| `POST /booking` with a missing field | 500 | 400 |
| `DELETE /booking/:id` | 201 | 200 or 204 |

## Notes

- All credentials in this repository are public demo accounts published by the two applications.
- Both applications are shared public services, so a run can fail when one of them is down.
- Built with help from an AI coding assistant.
