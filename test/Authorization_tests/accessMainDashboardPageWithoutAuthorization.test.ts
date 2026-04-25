import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Authorization tests @Se24225b7', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Access the main Dashboard page without authorization @T6a0a3e18', async ({ page }) => {
    await lambdaSetName(page, 'Access the main Dashboard page without authorization');

    try {
      await page.goto(config.urlhomePageForCheck);
      // Unauthenticated request should redirect to login page (auto-retry for up to 10s)
      await expect(page).toHaveURL(new RegExp(config.urlLoginPage.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
