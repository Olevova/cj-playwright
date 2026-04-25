import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company management tests @Sca85247d', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const newConpanyName = 'Valid';
  const userNumber = 0;

  test.beforeEach(async ({ loginPage, page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.email, config.password, config.urlhomePageForCheck);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Enter 0 to the Number of users field when Custom plan is selected on Create company form @T988da911', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompanyWithCustomUserNumber({
      name: newConpanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.randomEmail,
      plan: config.newCompanyCustomPlan,
      type: config.newCompanyType,
      usersNumber: userNumber,
    });
    const errorEl = page.locator(config.locators?.companyPlanMaxNumberUsersError);
    await errorEl.waitFor({ timeout: 10000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toBe('Number of users should be at least 1 digits long.');
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
  });

  test('Company Plan Change with Exceeded User Limit @Ta9bf0f7e', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCompanyList();
    await createCompany.findCompany(config.companyNameParallel, config.companiesPage);
    await createCompany.editCompanyPlan('Starter', 100, false);
    const errorEl = page.locator(config.locators?.companyPlanMaxNumberUsersError);
    await errorEl.waitFor({ timeout: 10000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toContain('Number of users exceeds the maximum user count in the plan');
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
  });
});
