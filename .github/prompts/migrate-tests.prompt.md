---
description: "Migrate Selenium test folders to @playwright/test. Usage: /migrate-tests <folder1> [folder2 ...]"
agent: "agent"
argument-hint: "Folder names to migrate, e.g. Authorization_tests Dashboard_tests"
---

# Migrate Selenium tests → @playwright/test

## Folders to migrate

Migrate **only the folders listed in the user's message** (the argument after `/migrate-tests`).

- **Source (READ-ONLY):** `c:/git/selenium-cj/test/<folder>/` or `c:/git/selenium-cj/test_parallel/<folder>/`
- **Target:** `c:/git/playwright-colorjob/test/<folder>/` or `c:/git/playwright-colorjob/test_parallel/<folder>/`

Read the CLAUDE.md at `c:/git/playwright-colorjob/CLAUDE.md` before starting.

---

## Project context

- **Test runner:** `@playwright/test` — NOT Mocha. Never use `describe()` / `it()`.
- **Fixtures:** All page objects are available as fixture params from `fixtures/test.fixture.ts`.
- **Auth:** Handled via `storageState` set in `playwright.config.ts` (SA by default). No `before()` browser setup.
- **Screenshots / video:** Handled by `playwright.config.ts`. Never call `makeScreenshot()`.

---

## File output rules

- Output directory mirrors source: `test/<folder>/` → `test/<folder>/`
- File name: keep original base name, change extension to `.test.ts`
  - `logInLogOut.test.js` → `logInLogOut.test.ts`
- Never modify files in `c:/git/selenium-cj/` — it is a READ-ONLY reference.

---

## Mandatory import block (every migrated test file)

```typescript
import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
```

Adjust the relative path depth based on folder nesting.

**Remove completely:**
- `require('selenium-webdriver')`
- `require('chai')` / `const { expect } = require('chai')`
- `require('../../src/utils/webdriver')` / `createWebdriverChrome`
- `require('../../src/utils/makeScreenShot')` / `makeScreenshot`
- `require('../../src/utils/lambdaAddParameters')` / `lambdaParameters`
- Any `require('../../src/utils/auth-helper')`
- `const { describe } = require('mocha')` or similar Mocha imports
- All `console.log(Date()...)` lines

**Page object imports** — change path only, keep the import:
```typescript
// Before (CommonJS, Selenium path)
const LoginPage = require('../../src/classes/auth/login');

// After (ES module, Playwright path)
import { LoginPage } from '../../pages/auth/login.page';
```

Mapping: `src/classes/` → `pages/`, convert folder names to kebab-case, add `.page` suffix.

---

## Describe / it → test.describe / test

```typescript
// Before
describe('Authorization tests @Se24225b7', async () => {
  it('Login as user with valid credentials @Td9ae6ea9', async () => { ... });
});

// After
test.describe('Authorization tests @Se24225b7', () => {
  test('Login as user with valid credentials @Td9ae6ea9', async ({ loginPage, page }) => { ... });
});
```

Rules:
- `describe()` → `test.describe()` — keep name and `@Sxxxxxxxx` tag exactly as-is
- `it()` → `test()` — keep name and `@Txxxxxxxx` tag exactly as-is
- `test.describe()` callback is synchronous (no `async`)
- `test()` callback is async and destructures the needed page objects from fixture

---

## Auth / storage state — role mapping

The default storage state is `sa` (Super Admin), set in `playwright.config.ts`.

If the test suite uses a **different role**, add ONE line at the top of the file (outside any describe):

```typescript
// Company Admin
test.use({ storageState: 'auth-storage/ca.json' });

// Project Manager
test.use({ storageState: 'auth-storage/pm.json' });

// Member
test.use({ storageState: 'auth-storage/member.json' });

// Viewer
test.use({ storageState: 'auth-storage/viewer.json' });
```

**Do NOT add any `before()` / `after()` for browser setup.** The Playwright runner handles browser creation, context, and storage state automatically.

---

## Before / after hooks — what to do with each

| Original hook | What to do |
|---|---|
| `before()` that calls `createWebdriverChrome()` | **Delete entirely** |
| `after()` that calls `browser.quit()` or `closeBrowser()` | **Delete entirely** |
| `beforeEach()` that creates browser | **Delete entirely** |
| `afterEach()` that closes browser | **Delete entirely** |
| `before()` / `beforeAll()` that sets up **test data via API** | Keep as `test.beforeAll(async () => { ... })` |
| `after()` / `afterAll()` that **cleans up test data via API** | Keep as `test.afterAll(async () => { ... })` |

---

## Page objects — from fixture params, not manual instantiation

Page objects are injected by the fixture — **never construct them manually** inside test hooks.

```typescript
// Before
let loginPage;
before(async () => {
  driverChrome = await createWebdriverChrome();
  loginPage = new LoginPage(driverChrome);
  await driverChrome.get(config.urlhomePageForCheck);
});
test('Login', async () => {
  await loginPage.userLogIn(config.email, config.password);
});

// After — no before(), page objects come from fixture params
test('Login', async ({ loginPage }) => {
  await loginPage.userLogIn(config.email, config.password);
});
```

If the same page object is used across multiple tests in a describe block, destructure it in each `test()` — there is no need to declare it at describe scope.

---

## LambdaTest status reporting

```typescript
// Before
await lambdaParameters('Login test name', driverChrome);
await lambdaParameters('passed', driverChrome);
await lambdaParameters('failed', driverChrome);

// After
await lambdaSetName(page, 'Login test name');
await lambdaSetStatus(page, 'passed');
await lambdaSetStatus(page, 'failed');
```

`page` comes from the fixture: `async ({ page }) =>` or alongside other page objects: `async ({ loginPage, page }) =>`.

The `try/catch` block for lambda status reporting must be preserved:

```typescript
test('test name @Txxxxxxxx', async ({ loginPage, page }) => {
  await lambdaSetName(page, 'test name');
  try {
    // ... test body unchanged ...
    await lambdaSetStatus(page, 'passed');
  } catch (error) {
    await lambdaSetStatus(page, 'failed');
    throw error;
  }
});
```

---

## Assertions — Playwright expect only

```typescript
// WRONG — Chai
expect(text).to.equal('Dashboard');
expect(count).to.be.above(0);
expect(arr).to.include('item');

// CORRECT — Playwright expect (already imported from fixture)
await expect(locator).toHaveText('Dashboard');
await expect(locator).toHaveCount(1);
await expect(locator).toBeVisible();
await expect(page).toHaveURL(/dashboard/);
```

---

## Complete before/after example

```typescript
// Source (Selenium/Mocha):
describe('Company tests @Se1a2b3c4', async () => {
  let driverChrome, loginPage, createCompanyPage;

  before(async () => {
    driverChrome = await createWebdriverChrome();
    loginPage = new LoginPage(driverChrome);
    createCompanyPage = new CreateCompanyPage(driverChrome);
    await driverChrome.get(config.urlhomePageForCheck);
  });

  after(async () => {
    await driverChrome.quit();
  });

  it('Create a company @Td1e2f3a4', async () => {
    await lambdaParameters('Create a company', driverChrome);
    try {
      await createCompanyPage.createCompany('Test Co');
      await lambdaParameters('passed', driverChrome);
    } catch (error) {
      makeScreenshot(driverChrome, 'create_company');
      await lambdaParameters('failed', driverChrome);
      throw error;
    }
  });
});

// Target (@playwright/test):
import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company tests @Se1a2b3c4', () => {
  test('Create a company @Td1e2f3a4', async ({ createCompanyPage, page }) => {
    await lambdaSetName(page, 'Create a company');
    try {
      await createCompanyPage.createCompany('Test Co');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
```

---

## Parallel tests (`test_parallel/`)

Parallel tests in the source use `beforeEach`/`afterEach` to create a **fresh browser per test** — because they run concurrently. In `@playwright/test` this is automatic: each `test()` gets its own browser context.

The only difference: for parallel tests that originally logged in via UI (no stored state), add:

```typescript
// At file level — no stored cookies, start fresh
test.use({ storageState: { cookies: [], origins: [] } });

// Log in before each test via the loginPage fixture
test.beforeEach(async ({ loginPage }) => {
  await loginPage.userLogIn(config.email, config.password, config.urlhomePageForCheck);
});
```

If the parallel test used a stored session, use `test.use({ storageState: 'auth-storage/sa.json' })` instead — no `beforeEach` needed.

---

## What to verify after migration

After writing all files for the specified folders, run:

```bash
npx playwright test --project=sequential test/<folder>/
```

If any TypeScript errors appear, fix them. Do not leave `@ts-ignore` comments.
