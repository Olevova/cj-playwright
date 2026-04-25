import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company management tests @Sca85247d', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('SA Sort Companies list by special criteria(whithout user column) @T2b57328c', async ({ createCompanyPage: sortCompany }) => {
    await sortCompany.goToCompanyList();
    const resId   = await sortCompany.sortingCompanyByParameters({ id: true });
    const resName = await sortCompany.sortingCompanyByParameters({ name: true });
    const resType = await sortCompany.sortingCompanyByParameters({ type: true });
    const resPlan = await sortCompany.sortingCompanyByParameters({ plan: true });
    expect(resId).toBe(true);
    expect(resName).toBe(true);
    expect(resType).toBe(true);
    expect(resPlan).toBe(true);
  });

  test('Verify export after sorting Companies table by Name and Type @Tf3d5d369', async ({ createCompanyPage: sortCompany }) => {
    await sortCompany.goToCompanyList();
    await sortCompany.selectNumberOfItemsPerPagination();
    const originalNameColumn = await sortCompany.returnArrayOfItems(config.locators?.baseTableName);
    const resName = await sortCompany.sortingCompanyByParameters({ name: true });
    if (!resName) throw new Error('Sorting by Name failed');
    const sortedNameColumn = await sortCompany.returnArrayOfItems(config.locators?.baseTableName);
    expect(JSON.stringify(originalNameColumn)).not.toBe(JSON.stringify(sortedNameColumn));
    await sortCompany.exportAndVerifyCompaniesTable();
    await sortCompany.sortingCompanyByParameters({ type: true });
    await sortCompany.exportAndVerifyCompaniesTable();
  });
});
