# Project: Colorjob Playwright Migration

## Locations
- **New project (write here):** `c:/git/playwright-colorjob/`
- **Source Selenium project (READ-ONLY reference):** `c:/git/selenium-cj/`

## Stack
- Test runner: **Mocha ^10.2.0** — do NOT switch to `@playwright/test` runner
- Assertions: **`@playwright/test` expect** — do NOT use Chai
- Browser automation: **Playwright** — no Selenium, no Puppeteer
- Language: **TypeScript only** — every file must be `.ts`, no `.js` allowed
- Runtime: **ts-node** (no build step, ts-node compiles on the fly)

## Locator pattern — REQUIRED: defined in constructor as readonly fields

```typescript
import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

export class LoginPage extends BasePage {
  // Locators declared at top as private readonly fields
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitBtn: Locator;

  constructor(page: Page) {
    super(page);
    // Locators assigned in constructor — defined once, reused everywhere
    this.emailInput    = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.submitBtn     = page.getByRole('button', { name: /sign in/i });
  }

  async userLogIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitBtn.click();
  }
}
```

**DO NOT use getter methods for locators.** All locators are `readonly` fields assigned in `constructor()`.

## Locator priority order
1. `page.getByRole('button', { name: 'Save' })` — semantic role (preferred)
2. `page.getByTestId('menu-btn')` — data-testid
3. `page.getByPlaceholder('Search...')` — placeholder
4. `page.getByLabel('Email')` — label
5. `page.locator('.selector')` — CSS (fallback)
6. `page.locator('xpath=//...')` — XPath (last resort)

## Auto-wait rules — do NOT add unnecessary waits
Playwright auto-waits on: `.click()`, `.fill()`, `.check()`, `.hover()`, `.selectOption()`
Only add explicit waits when:
- Waiting for navigation: `page.waitForURL(...)`
- Waiting for element state change: `locator.waitFor({ state: 'detached' })`
- Waiting for a notification to appear AND disappear: `waitForSuccess()`

## Assertions — Playwright expect only
```typescript
// WRONG — Chai, no retry
expect(text).to.equal('Dashboard');

// WRONG — manual throw
if (count === 0) throw new Error('No rows');

// CORRECT — Playwright expect with auto-retry
await expect(locator).toHaveText('Dashboard');
await expect(locator).toHaveCount(1);
await expect(locator).toBeVisible();
await expect(page).toHaveURL(/dashboard/);
```

## Credentials — only from process.env
Never hardcode emails, passwords, API keys. All must come from `.env` via `config.ts`.

## File naming conventions
| Source (Selenium) | Target (Playwright) |
|---|---|
| `src/classes/auth/login.js` | `pages/auth/login.page.ts` |
| `src/classes/base.js` | `pages/base.page.ts` |
| `src/classes/components/tableComponent.js` | `pages/components/table.component.ts` |
| `src/utils/webdriver.js` | `fixtures/browser.fixture.ts` |
| `src/utils/auth-helper.js` | `fixtures/auth.fixture.ts` |
| `src/utils/lambdaAddParameters.js` | `utils/lambda.ts` |
| `src/utils/makeScreenShot.js` | replaced by `hooks/root.hooks.ts` |
| `src/utils/locators/*.js` | DELETED — locators live in page constructor |
