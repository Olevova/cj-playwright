import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Elements tab  @Sd0af5d66', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const expectedURL = /\/company\/\d+\/projects\/\d+\/elements$/;
  const expectedAdminBreadcrumb = `${config.projectNameMain} Elements`;
  const expectedSuperAdminBreadcrumb = `${config.companyName} ${config.projectNameMain} Elements`;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Correct breadcrumbs and URL for Admin @T5bcf133d', async ({ loginPage, elementsTabPage: areaTabPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await areaTabPage.openProject({ projectName: config.projectNameMain });
    await areaTabPage.goToElementsTab();
    expect(await areaTabPage.getCurrentUrl()).toMatch(expectedURL);
    expect(await areaTabPage.getPageBreadcrumb()).toBe(expectedAdminBreadcrumb);
  });

  test('Correct breadcrumbs and URL for Super Admin @T5bcf133d @regression', async ({ loginPage, elementsTabPage: areaTabPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await areaTabPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await areaTabPage.goToElementsTab();
    expect(await areaTabPage.getCurrentUrl()).toMatch(expectedURL);
    expect(await areaTabPage.getPageBreadcrumb()).toBe(expectedSuperAdminBreadcrumb);
  });
});
