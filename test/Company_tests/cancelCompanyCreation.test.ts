import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company tests @Sca85247d', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const newCompanyName = 'Cancel';
  const formTextTradeType = 'When changing the style to \u201cTrades,\u201d a new \u201cTrades\u201d menu section will be added, along with a new user type and the ability to distribute work on projects among trades.';

  test.beforeEach(async ({ loginPage, page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.email, config.password, config.urlhomePageForCheck);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Cancel company creation @T15e94b93 @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCompanyForm({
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
    });
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
    await createCompany.checkDeleteItem(config.locators?.baselocatorCompanyListCss, newCompanyName);
  });

  test('Default behavior — Solo selected: no extra fields displayed @T80fe5dd6 @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCompanyForm({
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
      style: config.companyStyle.solo,
    });
    const res = await createCompany.checkMissingElement(config.locators?.tradeUsersNumberAllowed);
    expect(res).toBe(true);
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
    await createCompany.checkDeleteItem(config.locators?.baselocatorCompanyListCss, newCompanyName);
  });

  test('Create form — selecting Trades shows Number of Trade Users @Td47636ba @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCompanyForm({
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
    });
    const res = await createCompany.checkMissingElement(config.locators?.tradeUsersNumberAllowed);
    expect(res).toBe(false);
    const formText = await createCompany.getElementText(config.locators?.companyFormTradeText);
    expect(formText.trim()).toBe(formTextTradeType);
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
    await createCompany.checkDeleteItem(config.locators?.baselocatorCompanyListCss, newCompanyName);
  });

  test('Toggle behavior — Trades → Solo hides "Number of Trades Users" @T294de6af @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCompanyForm({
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
    });
    const res = await createCompany.checkMissingElement(config.locators?.tradeUsersNumberAllowed);
    expect(res).toBe(false);
    await createCompany.fillCompanyForm({ style: config.companyStyle.solo });
    const res2 = await createCompany.checkMissingElement(config.locators?.tradeUsersNumberAllowed);
    await createCompany.clickElement(config.locators?.baselocatorClosePoUpBtnCss);
    await createCompany.checkDeleteItem(config.locators?.baselocatorCompanyListCss, newCompanyName);
    expect(res2).toBe(true);
  });
});
