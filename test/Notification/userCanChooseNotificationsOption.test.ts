import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Notifications @Sc9356ad2', () => {

  test.describe('CA', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('User can choose All notifications option @T74a6c216 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'User can choose All notifications option');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationUserMenu();
        const switchersBefore = await notificationsPage.checkOnNotification();
        await notificationsPage.checkAllSwitcherOn(switchersBefore);

        await notificationsPage.notificationToggle(config.switcherAllNotification);
        let switchersAfter = await notificationsPage.checkOnNotification();
        await notificationsPage.checkNumberSwitcherOn(switchersAfter, 8);

        await notificationsPage.notificationToggle(config.switcherAllNotification);
        switchersAfter = await notificationsPage.checkOnNotification();
        await notificationsPage.checkAllSwitcherOn(switchersAfter);

        await notificationsPage.closeNotificationPopUp();
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Manager', () => {
    test.use({ storageState: 'auth-storage/pm.json' });

    test('User can choose only tasks @T987a62b9 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'User can choose only tasks');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationUserMenu();
        const switchersBefore = await notificationsPage.checkOnNotification();
        await notificationsPage.checkAllSwitcherOn(switchersBefore);

        await notificationsPage.notificationToggle(config.switcherAllNotification);
        let switchersAfter = await notificationsPage.checkOnNotification();
        await notificationsPage.checkNumberSwitcherOn(switchersAfter, 10);

        await notificationsPage.notificationToggle(config.switcherTasks);
        switchersAfter = await notificationsPage.checkOnNotification();
        await notificationsPage.checkNumberSwitcherOn(switchersAfter, 5);

        await notificationsPage.closeNotificationPopUp();
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
