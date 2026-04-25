import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import { checkEmailsFromAddress } from '../../utils/mailCheck';
import config from '../../utils/config';

let areaName = '';
let timeForCheck = new Date();
const searchText = 'mentioned in';

test.describe.serial('Area comments tests @Sa128eb7d', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Mention user in the area comment @T54377cb7', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    timeForCheck = new Date();
    await areaCommentsPage.addUser(config.userAdminName);
    areaName = await areaCommentsPage.goToUserList();
  });

  test('Check notification about mentioning in the area comment @T803b9e0b', async ({ loginPage, notificationsPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA);
    await notificationsPage.goToNotificationList();
    await notificationsPage.checkLastNotification(areaName);
  });

  test('SA receives "You Were Mentioned in an Area" notification @T0e68c7da', async () => {
    const res = await checkEmailsFromAddress(
      config.emailForCheckMail,
      config.passwordForCheckMail,
      config.emailForTest,
      searchText,
      timeForCheck
    );
    if (!res) throw new Error('Dont get mail');
  });

  test('Delete mentioned user from comment @Td1d85a20', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.deleteUserFromComment('@Vova CA test1');
  });
});
