import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Drawings Tab @Secb579b5', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page, loginPage, drawingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectStatus });
    await drawingsPage.goToDrawingsTab();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Pagination Drawings @Td613e7bf', async ({ drawingsPage }) => {
    await drawingsPage.executionOfPagination('.document-name');
    await drawingsPage.goToTab(config.view);
    await drawingsPage.goToDrawingsTab();
    await drawingsPage.executionOfArrowPagination('.document-name');
  });
});

