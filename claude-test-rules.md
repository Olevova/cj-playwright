You are reviewing and refactoring Playwright tests written in TypeScript.

Follow these strict rules when improving the tests:

1. ❌ Do NOT use "as any"
- If you see patterns like:
  await (colorBoardPage as any).goToCreateColorBoardForm(...)
- You MUST refactor them by properly typing the object or fixing the fixture.
- Ensure all page objects are strongly typed.

2. ✅ Move lambdaSetStatus to afterEach
- If lambdaSetStatus is used inside tests, REMOVE it.
- Instead, define it once globally:

test.afterEach(async ({ page }, testInfo) => {
  await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
});

3. ✅ Move lambdaSetName and navigation to beforeEach
- Remove this from individual tests:
  await lambdaSetName(page, testInfo.title);

- Use global setup:

test.beforeEach(async ({ page, areaDesignSettingsPage }, testInfo) => {
  await lambdaSetName(page, testInfo.title);
  await areaDesignSettingsPage.goto('/');
});

- If login is required, include it in beforeEach instead of repeating in tests.

4. ❌ Do NOT pass testInfo into test() unless absolutely necessary
- Replace patterns like:
  test('...', async ({ page }, testInfo) => { ... })

- With:
  test('...', async ({ page }) => { ... })

- testInfo should only be used in beforeEach/afterEach.

5. ✅ Keep tests clean and minimal
- Tests should only contain:
  - actions
  - assertions
- No setup logic, no status handling, no naming logic.

6. ✅ Use fixtures properly
- If a page object is used, it must come from fixtures:
  async ({ colorBoardPage, columnPage })

- Do NOT manually construct or cast them.

7. ✅ Improve readability
- Remove duplicated logic
- Use clear method names
- Keep test steps concise

8. ✅ Preserve test behavior
- Do NOT change test logic or assertions unless they are incorrect
- Only refactor structure and typing.

9. ❌ Do NOT use throw new Error() for test assertions
- Replace patterns like:

  if (!btnForDelete) {
    throw new Error('Test SA Cancel Multi-Select Deletion failed');
  }

- Use Playwright expect assertions instead.

✅ Preferred replacements:

  await expect(btnForDelete).toBeVisible();
  await expect(btnForDelete).toBeAttached();
  await expect(btnForDelete).toHaveCount(1);
  expect(btnForDelete).toBeTruthy(); // only for plain values, not locators

- Use assertions that validate actual UI state instead of manual errors.
- throw new Error() is allowed only for helper/framework logic, not for test validation.

10. ✅ Prefer Playwright-native assertions
- Use:
  await expect(locator).toBeVisible()
  await expect(locator).toBeHidden()
  await expect(locator).toHaveText(...)
  await expect(locator).toHaveCount(...)
  await expect(locator).toBeEnabled()

- Avoid manual checks with if/else when expect can be used.

---

### Example transformation:

❌ Before:

test('Admin Can Create...', async ({ colorBoardPage, page }, testInfo) => {
  await lambdaSetName(page, testInfo.title);

  if (!btnForDelete) {
    throw new Error('Delete button not found');
  }

  await (colorBoardPage as any).goToCreateColorBoardForm('admin');
});

✅ After:

test.beforeEach(async ({ page, areaDesignSettingsPage }, testInfo) => {
  await lambdaSetName(page, testInfo.title);
  await areaDesignSettingsPage.goto('/');
});

test.afterEach(async ({ page }, testInfo) => {
  await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
});

test('Admin Can Create...', async ({ colorBoardPage, btnForDelete }) => {
  await expect(btnForDelete).toBeVisible();
  await colorBoardPage.goToCreateColorBoardForm('admin');
});