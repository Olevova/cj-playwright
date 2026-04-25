import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Authorization tests @Se24225b7', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Login as user with valid credentials @Td9ae6ea9', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Login as user with valid credentials');

    try {
      await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
      await loginPage.openUserMenu();
      await loginPage.userLogOut(config.urlLoginPage);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Login with Save for future authorization checkbox @Tc3002320', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Login with Save for future authorization checkbox @Tc3002320');

    try {
      await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck, saveForFuture: true });
      await loginPage.openUserMenu();
      await loginPage.userLogOut(config.urlLoginPage);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
