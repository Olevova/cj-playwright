import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

let areaName = '';

test.describe.serial('Area comments tests @Sa128eb7d', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('User mention himself and gets notification @T8cdf8fdc @regression', async ({ createAreaPage, areaCommentsPage, notificationsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain });
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.addUser(config.userAdminName);
    areaName = await areaCommentsPage.goToUserList();
    await notificationsPage.goToNotificationList();
    await notificationsPage.checkLastNotification(areaName);
  });

  test('Delete yourself from the comments of the area @Taef3abf2 @regression', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain });
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.deleteUserFromComment('@Vova CA test1');
  });
});
