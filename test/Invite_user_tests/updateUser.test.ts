import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Invite users tests @S22695f61', () => {
  test.describe('Member', () => {
    test.use({ storageState: 'auth-storage/member.json' });

    test('Update user name of Member @T3f07d02c @regression', async ({ inviteUserPage, page }) => {
      await lambdaSetName(page, 'update user name of Member');
      await page.goto(config.mainCompanyPage);
      try {
        await inviteUserPage.openUserForm();
        await inviteUserPage.updateAndCheck({ user: config.userUserMemberName });
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Company Admin', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('Update user name of the company admin @T0dc5b5cd @regression', async ({ inviteUserPage, page }) => {
      await lambdaSetName(page, 'update user name of the company admin');
      await page.goto(config.mainCompanyPage);
      try {
        await inviteUserPage.openUserForm();
        await inviteUserPage.updateAndCheck({ user: config.userAdminName });
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Update user name of the company admin for return old name @Tc86f4dfe @regression', async ({ inviteUserPage, page }) => {
      await lambdaSetName(page, 'update user name of the company admin for return old name');
      await page.goto(config.mainCompanyPage);
      try {
        await inviteUserPage.openUserForm();
        await inviteUserPage.updateAndCheck({ user: config.userAdminName });
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
