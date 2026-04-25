import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company management tests @Sca85247d', () => {
  const newCompanyName = config.randomDate;
  const userNumber = 0;
  const userNumberSecond = 1000001;
  const userErrorText = 'Number of Trade Users cannot be less than 1';
  const userErrorText2 = 'Number of Trade Users cannot exceed 300';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Leave empty Number of users field when Custom plan is selected on Create company form @Tcb6bd01e', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompanyWithCustomUserNumber({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail,
      plan: config.newCompanyCustomPlan,
      type: config.newCompanyType,
      usersNumber: userNumber,
    });
    const errorEl = page.locator(config.locators?.companyPlanMaxNumberUsersError);
    await errorEl.waitFor({ timeout: 5000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toContain(config.errorNumberOfUser);
  });

  test('Enter 100001 to the Number of users field when Custom plan is selected on Create company form @Tcc11064f', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompanyWithCustomUserNumber({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail,
      plan: config.newCompanyCustomPlan,
      type: config.newCompanyType,
      usersNumber: userNumberSecond,
    });
    const errorEl = page.locator(config.locators?.companyPlanMaxNumberUsersError);
    await errorEl.waitFor({ timeout: 5000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toContain('Number of users exceeds the maximum user count in the plan (100000)');
  });

  test('Create Trades company — validation for empty Number of Trade Users @T74debb81', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      style: config.companyStyle.trades,
      tradeUsers: ' ',
    });
    const errorEl = page.locator(config.locators?.companyTradesUsersLimitError);
    await errorEl.waitFor({ timeout: 5000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toContain(config.requiredField);
  });

  test('Create Trades company — validation for empty Number of Trade Users Copy @T1a08efbb', async ({ createCompanyPage: createCompany, page }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      style: config.companyStyle.trades,
      tradeUsers: 0,
    });
    const errorEl = page.locator(config.locators?.companyTradesUsersLimitError);
    await errorEl.waitFor({ timeout: 5000 });
    const errorText = await errorEl.textContent();
    expect(errorText).toContain(userErrorText);
    await createCompany.fillCreateCompany({ tradeUsers: 301 });
    const errorEl2 = page.locator(config.locators?.companyTradesUsersLimitError);
    await errorEl2.waitFor({ timeout: 5000 });
    const errorText2 = await errorEl2.textContent();
    expect(errorText2).toContain(userErrorText2);
  });
});
