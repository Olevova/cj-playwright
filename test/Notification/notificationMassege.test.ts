import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { checkEmailsFromAddress } from '../../utils/mailCheck';

test.describe('Notifications @Sc9356ad2', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const searchText = "Here's a link to";

  test('Manager receives "Forgot Password" email @T6fe5509b @regression', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Manager receives "Forgot Password" email');
    const sentTime = new Date();
    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.submitForgotPasswordRequest(config.emailManager);

      const res = await checkEmailsFromAddress(
        config.emailForCheckMail,
        config.passwordForCheckMail,
        config.emailForTest,
        searchText,
        sentTime
      );
      if (!res) throw new Error('Dont get Link');

      await expect(page).toHaveURL(config.forgotPasswordUrl);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Member receives "Forgot Password" email @T2fb4c231', async ({ loginPage, page }) => {
    await lambdaSetName(page, 'Member receives "Forgot Password" email');
    const sentTime = new Date();
    try {
      await loginPage.openForgotPasswordPage();
      await loginPage.submitForgotPasswordRequest(config.emailMember);

      const res = await checkEmailsFromAddress(
        config.emailForCheckMail,
        config.passwordForCheckMail,
        config.emailForTest,
        searchText,
        sentTime
      );
      if (!res) throw new Error('Dont get Link');

      await expect(page).toHaveURL(config.forgotPasswordUrl);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
