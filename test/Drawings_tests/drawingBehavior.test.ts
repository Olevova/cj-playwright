import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Drawings Tab @Secb579b5', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage, drawingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.emailUserManagerSecond, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify correct save behavior when adding both a File and a Link in the Add Drawings form @T6abc9c4a', async ({ drawingsPage, page }) => {
    await drawingsPage.addDrawing({ file: config.attachmentFilePhoto, save: false });
    await drawingsPage.clickElement('.btn-document-type', 1);
    await drawingsPage.enterTextInSearchInput('link', '#documentName');
    await drawingsPage.clickElement('.btn-document-type', 0);
    await expect(page.locator('.file-item span')).toHaveCount(0);
    await drawingsPage.clickElement('.btn-document-type', 1);
    await expect(page.locator('#documentName')).toHaveValue('');
  });
});
