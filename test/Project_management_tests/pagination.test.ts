import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project management tests @Sbae16311', () => {

  test.beforeEach(async ({ page, createCompanyPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto(config.companiesUrl);
    await createCompanyPage.goToProjectsPageViaCompany(config.companyCheckPlane);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Pagination by the number of rows per page @T199518ec @regression', async ({ createProjectPage }) => {
    await createProjectPage.table.ensurePaginationSize('100');
  });

  test('Pagination works by clicking button with page number @Tb5db969f @regression', async ({ page }) => {
    const rows = page.locator('tr.data-table__row');
    await rows.first().waitFor({ state: 'visible' });
    const firstRowText = (await rows.first().locator('td[data-testid="data-name"]').innerText()).trim();
    await page.locator('app-pagination-new .pagination-list__item:not(.hidden)').nth(1).click();
    await expect(rows.first().locator('td[data-testid="data-name"]')).not.toHaveText(firstRowText);
  });

  test('Pagination work by clicking arrow @T10299de0 @regression', async ({ page }) => {
    const rows = page.locator('tr.data-table__row');
    await rows.first().waitFor({ state: 'visible' });
    const firstRowText = (await rows.first().locator('td[data-testid="data-name"]').innerText()).trim();
    await page.locator('app-pagination-new .btn-next').click();
    await expect(rows.first().locator('td[data-testid="data-name"]')).not.toHaveText(firstRowText);
  });

});
