import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Standard User role @S7e09d7c0', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage, page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await loginPage.userLogIn(config.email, config.password, config.urlhomePageForCheck);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Filter companies by type and by state @T3573d08e', async ({ createCompanyPage: filterCompany }) => {
    await filterCompany.goToCompanyList();
    await filterCompany.waitListDate(config.locators?.companyIdItem, 2);
    await filterCompany.filterCompany(config.newCompanyType);
    await filterCompany.checkElementsText(config.locators?.baselocatorFilterCompanyType, config.newCompanyType);
    await filterCompany.filter.clearAllFilters();
    await filterCompany.waitListDate(config.locators?.companyIdItem, 2);
    await filterCompany.filterCompany(false, config.newCompanyState);
    await filterCompany.checkElementsText(config.locators?.companyStateItem, config.newCompanyState);
  });
});
