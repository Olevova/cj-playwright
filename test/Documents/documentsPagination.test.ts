import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Documents Tab @S64879c85', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage, drawingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectStatus });
    await drawingsPage.goToDocumentsTab();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Pagination Documents @T4505c359 @regression', async ({ drawingsPage }) => {
    await drawingsPage.executionOfPagination('.document-name');
    await drawingsPage.goToTab(config.view);
    await drawingsPage.goToDocumentsTab();
    await drawingsPage.executionOfArrowPagination('.document-name');
  });
});
