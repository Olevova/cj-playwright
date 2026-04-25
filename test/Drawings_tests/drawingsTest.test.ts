import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Drawings Tab @Secb579b5', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage, drawingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await drawingsPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await drawingsPage.goToDrawingsTab();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Super Admin (SA) can Add, Edit, Delete, Download and Select files/links in Drawings tab @T5358101d @regression', async ({ drawingsPage }) => {
    await drawingsPage.addDrawing({ link: config.linkForDrawingAdd, linkname: config.drawingName, save: true });
    await drawingsPage.notificationCheck();
    await drawingsPage.checkAddFileOrLink(config.drawingName);
    await drawingsPage.addDrawing({ file: config.attachmentFilePhoto, save: true });
    await drawingsPage.notificationCheck();
    await drawingsPage.checkAddFileOrLink(config.attachmentFilePhoto);
    await drawingsPage.editLink(config.drawingName, config.drawingEditName, true);
    await drawingsPage.exportDrawingsViaThreeDotsMenu(config.attachmentFilePhoto);
    await drawingsPage.checkElFromArrayInList(
      [config.attachmentFilePhoto, config.drawingEditName],
      '.document-name'
    );
    await drawingsPage.clickElement('#btnDeleteSelect');
    await drawingsPage.clickElement('#btnDeleteTask');
    await drawingsPage.notificationCheck();
  });
});
