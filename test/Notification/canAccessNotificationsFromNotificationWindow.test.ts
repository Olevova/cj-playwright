import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Notifications @Sc9356ad2', () => {

  test.describe('CA', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('CA can access notification from Notification window @Te9f3e848', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'CA can access notification from Notification window');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationFromNotificationWindow();
        const elements = await notificationsPage.checkOnNotification();
        if (elements.length !== 8) throw new Error(`For Admin number of switches should be 8, got ${elements.length}`);
        await notificationsPage.checkAllSwitcherOn(elements);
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

    test('Manager can access notification from Notification window @T568a8495 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'Manager can access notification from Notification window');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationFromNotificationWindow();
        const elements = await notificationsPage.checkOnNotification();
        if (elements.length !== 10) throw new Error(`For User number of switches should be 10, got ${elements.length}`);
        await notificationsPage.checkAllSwitcherOn(elements);
        await notificationsPage.closeNotificationPopUp();
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Member', () => {
    test.use({ storageState: 'auth-storage/member.json' });

    test('Member can access notification from Notification window @T951dd9c9 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'Member can access notification from Notification window');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationFromNotificationWindow();
        const elements = await notificationsPage.checkOnNotification();
        if (elements.length !== 10) throw new Error(`For User number of switches should be 10, got ${elements.length}`);
        await notificationsPage.checkAllSwitcherOn(elements);
        await notificationsPage.closeNotificationPopUp();
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
