import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Authorization tests @Se24225b7', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('Forgot password - enter valid email @T6825b92c @regression', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Forgot password - enter valid email');

    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.submitForgotPasswordRequest(config.emailCA);
      await expect(page).toHaveURL(/forgot-password/);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Forgot password - invalid format email @Tf732cd02 @regression', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Forgot password - invalid format email @Tf732cd02');

    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.submitForgotPasswordRequest(config.wrongEmailFormat);
      await loginPage.expectForgotPasswordFormError(config.userEmailValidation);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test("Forgot password - don't change, but login with old password @T309ab760 @regression", async ({ loginPage, page }) => {
    await lambdaSetName(page, "Forgot password - don't change, but login with old password @T309ab760");

    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.cancelForgotPassword();
      await loginPage.userLogIn(config.email, config.password);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Forgot password - cancel @T7a675d87 @regression', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Forgot password - cancel @T7a675d87');

    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.cancelForgotPassword();
      await expect(page).toHaveURL(/\/login/);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
