import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Documents Tab @S64879c85', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage, drawingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameMain });
    await drawingsPage.goToDocumentsTab();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Company Admin (CA) can Add, Edit, Delete, Download and Select files/links in Documents tab @T574dc9a5', async ({ drawingsPage }) => {
    await drawingsPage.addDrawing({ link: config.linkForDrawingAdd, linkname: config.documentName, save: true });
    await drawingsPage.notificationCheck();
    await drawingsPage.checkAddFileOrLink(config.documentName);
    await drawingsPage.addDrawing({ file: config.attachmentFilePhoto, save: true });
    await drawingsPage.notificationCheck();
    await drawingsPage.checkAddFileOrLink(config.attachmentFilePhoto);
    await drawingsPage.editLink(config.documentName, config.documentEditName, true);
    await drawingsPage.exportDrawingsViaThreeDotsMenu(config.attachmentFilePhoto);
    await drawingsPage.checkElFromArrayInList(
      [config.attachmentFilePhoto, config.documentEditName],
      '.document-name'
    );
    await drawingsPage.clickElement('#btnDeleteSelect');
    await drawingsPage.clickElement('#btnDeleteTask');
    await drawingsPage.notificationCheck();
  });
});
