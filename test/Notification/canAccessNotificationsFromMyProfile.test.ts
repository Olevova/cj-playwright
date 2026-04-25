import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Notifications @Sc9356ad2', () => {

  test.describe('CA', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('CA can access notifications from My Profile @T287df950', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'CA can access notifications from My Profile');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationUserMenu();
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

    test('Manager can access notifications from My Profile @Te5033641 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'Manager can access notifications from My Profile');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationUserMenu();
        const switchers = await notificationsPage.checkOnNotification();
        if (switchers.length !== 10) throw new Error(`For User number of switches should be 10, got ${switchers.length}`);
        await notificationsPage.checkAllSwitcherOn(switchers);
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

    test('Member can access notifications from My Profile @T53ebf632 @regression', async ({ notificationsPage, page }) => {
      await lambdaSetName(page, 'Member can access notifications from My Profile');
      try {
        await page.goto(config.mainCompanyPage);
        await notificationsPage.goToNotificationUserMenu();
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

  test.describe('SA', () => {

    test("Super Admin doesn't have access to notification settings @T7a570b28 @regression", async ({ notificationsPage, page }) => {
      await lambdaSetName(page, "Super Admin doesn't have access to notification settings");
      try {
        await page.goto(config.urlhomePageForCheck);
        await notificationsPage.goToNotificationUserMenu(false);
        await expect(page.locator('#btnNotification')).not.toBeVisible({ timeout: 2000 });

        await notificationsPage.goToNotificationFromNotificationWindow(false);
        await expect(page.locator('.dots-notif-settings')).not.toBeVisible({ timeout: 2000 });

        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
