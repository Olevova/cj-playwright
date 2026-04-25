import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company management tests @Sca85247d', () => {
  const companyNameSecond = config.randomDateFunc();
  const companyNameError = 'Company with such name already exists.';
  const companyEmailError = 'Company with such email address already exists. Please use a different email.';

  /** Clean up leftover companies from a previous failed run before the suite starts. */
  // test.beforeAll(async ({ browser }) => {
  //   const ctx = await browser.newContext({ storageState: 'auth-storage/sa.json' });
  //   const page = await ctx.newPage();
  //   try {
  //     await page.goto(config.baseUrl);
  //     await page.locator('#linkCompanies').click();
  //     await page.waitForURL(/companies/, { timeout: 5000 });

  //     for (const name of [config.editCompanyName, config.newCompanyName]) {
  //       try {
  //         // Use the search input to find company by name regardless of pagination
  //         const searchInput = page.getByTestId('query-search').first();
  //         await searchInput.waitFor({ state: 'visible', timeout: 10000 });
  //         await searchInput.fill('');
  //         await searchInput.fill(name);
  //         await page.waitForTimeout(1000); // debounce

  //         const cell = page.locator('td[data-testid="data-name"]').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
  //         if (await cell.count() > 0) {
  //           // Navigate to settings page and delete from there
  //           await cell.first().click();
  //           await page.locator('#linkCompanySettings').click();
  //           await page.waitForURL(/settings/, { timeout: 5000 });
  //           await page.locator('#btnDeleteCompanyOpenModal').click();
  //           await page.locator('app-confirm-delete-modal .btn-delete').click();
  //           await page.waitForURL(/companies/, { timeout: 5000 });
  //         }
  //         // Return to companies and clear search
  //         if (!page.url().includes('companies')) {
  //           await page.locator('#linkCompanies').click();
  //           await page.waitForURL(/companies/, { timeout: 5000 });
  //         }
  //         await searchInput.fill('');
  //         await page.waitForTimeout(400);
  //       } catch { /* company not found or already deleted, that's fine */ }
  //     }
  //   } finally {
  //     await ctx.close();
  //   }
  // });

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create new company @T39b080c5', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: config.newCompanyName,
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
    await createCompany.checkCreationOfNewCompany(config.newCompanyName);
    await createCompany.findCompany(config.newCompanyName, config.companiesPage);
    await createCompany.checkCompanyPlane(config.newCompanyPlan, 10000);
  });

  test('Create Company – Verify "Company Type" Dropdown Options @Tf146aaf0', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.openDropdown(config.locators?.companyType);
    const arrayOfTypeInDropDown = await createCompany.returnArrayOfItems(config.locators?.baseDropdownOption);
    expect(arrayOfTypeInDropDown).toEqual(config.companyType);
  });

  test('Duplicate Company Name Validation During Creation @T4743eda2', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: config.newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail2,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
    });
    await createCompany.expectFormError(companyNameError);
  });

  test('Duplicate Email Validation During Company Creation @T8d4b4bb1', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: companyNameSecond,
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
    await createCompany.expectFormError(companyEmailError);
  });

  test('Create a company without required fields @Tc596aabd', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      app: false,
      state: false,
      projects: false,
      type: false,
    });
    await createCompany.expectFormError(config.requiredField);
    const errors = await createCompany.getFormErrors();
    console.log(errors, 'errors');
    await createCompany.expectFormErrorCount(9);
  });

  test('Create company form — Style selector is present and required @Td788d61e', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: config.newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.newCompanyEmail2,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      style: false,
    });
    await createCompany.expectFormError(config.requiredField);
  });

  test('Update a company @Td9fe49ea0', async ({ createCompanyPage: editCompany }) => {
    await editCompany.findCompany(config.newCompanyName, config.companiesPage);
    await editCompany.editCompany({ newName: config.editCompanyName });
  });

  test('Pagination should not be present in empty projects list', async ({ createCompanyPage: editCompany, createProjectPage: project }) => {
    await editCompany.findCompany(config.editCompanyName, config.companiesPage);
    await project.checkPaginationNotPresent();
  });

  test('Edit Company – Verify "Company Type" Options @T62760f19', async ({ createCompanyPage: editCompany }) => {
    await editCompany.findCompany(config.editCompanyName, config.companiesPage);
    await editCompany.openCompanyEditForm();
    await editCompany.openDropdown(config.locators?.companyType);
    const arrayOfTypeInDropDown = await editCompany.returnArrayOfItems(config.locators?.baseDropdownOption);
    expect(arrayOfTypeInDropDown).toEqual(config.companyType);
  });

  test('SA can delete the Company and click Cancel @Td1e889f8', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.goToCompanyList();
    await removeCompany.findCompany(config.editCompanyName, config.companiesPage);
    await removeCompany.removefindCompany(config.editCompanyName, false);
    await removeCompany.clickElement(config.locators?.baseCancelBtn);
  });

  test('SA can delete the Company and click "Close" button @T24b0c781', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.findCompany(config.editCompanyName, config.companiesPage);
    await removeCompany.removefindCompany(config.editCompanyName, false);
    await removeCompany.clickElement(config.locators?.baseBtnCloseModal);
  });

  test('Delete company @T9b9142ee', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.goToCompanyList();
    await removeCompany.findCompany(config.editCompanyName, config.companiesPage);
    await removeCompany.removefindCompany(config.editCompanyName);
  });
});
