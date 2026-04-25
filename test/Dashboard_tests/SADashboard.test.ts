import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Dashboard tests @Sbfdc74b0', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Dashboard contains greeting @Tdc1576d0', async ({ loginPage, dashboardPartPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await dashboardPartPage.isGreetingsShown();
  });

  test('Total companies number is show @T57da2395', async ({ loginPage, dashboardPartPage, page }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await page.waitForTimeout(2000);
    await dashboardPartPage.isCompanyTotalNumberShown();
  });

  test('Companies list is shown @T362c70cc', async ({ loginPage, dashboardPartPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await dashboardPartPage.isCompanyListShown();
  });

  test('Click See All companies button @T38118c13', async ({ loginPage, dashboardPartPage, createCompanyPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await dashboardPartPage.clickSeeAllCompaniesLink();
    await createCompanyPage.isCompaniesListPageOpen();
  });

  test('Total project number is shown @Ta59c9329', async ({ loginPage, dashboardPartPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.isProjectTotalNumberShown();
  });

  test('Project list is shown for Admin @T854fe8bc', async ({ loginPage, dashboardPartPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.isProjectListShown();
  });

  test('Click See All projects button @T38118c13', async ({ loginPage, dashboardPartPage, page }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.clickSeeAllProjectsLink();
    await expect(page).toHaveURL(/projects/);
  });

  test('Open project by ID @Tcf4f0954', async ({ loginPage, dashboardPartPage, createProjectPage, page }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.openFirstProjectByID();
    await createProjectPage.isProjectDetailsPageOpen();
    await page.waitForTimeout(3000);
  });

  test('Open project by name @Te29628d8', async ({ loginPage, dashboardPartPage, createProjectPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.openFirstProjectByName();
    await createProjectPage.isProjectDetailsPageOpen();
  });

  test('Open company by ID @T2e93efbd', async ({ loginPage, dashboardPartPage, createCompanyPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await dashboardPartPage.openFirstCompanyByID();
    await createCompanyPage.isCompanyPageOpen();
  });

  test('Open company by name @T0d10f435', async ({ loginPage, dashboardPartPage, createCompanyPage }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await dashboardPartPage.openFirstCompanyByName();
    await createCompanyPage.isCompanyPageOpen();
  });

  test('Open task by ID @Tdaf5301f', async ({ loginPage, dashboardPartPage, createTaskPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.openFirstTaskById();
    await createTaskPage.isEditPageOpen();
  });

  test('Open task by name @Tcb899929', async ({ loginPage, dashboardPartPage, createTaskPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await dashboardPartPage.openFirstTaskByName();
    await createTaskPage.isEditPageOpen();
  });
});
