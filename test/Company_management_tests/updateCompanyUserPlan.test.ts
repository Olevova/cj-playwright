import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company management tests @Sca85247d', () => {
  const errorForCheck = 'Number of users can not be less than actual amount of Users in Company';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Change company plan from Custom to the Team @T983b8ca5 @regression', async ({ createCompanyPage: editCompany }) => {
    await editCompany.goToCompanyList();
    await editCompany.findCompany(config.companyCheckPlane, config.companiesPage);
    await editCompany.editCompanyPlan('Team', 20);
    await editCompany.checkCompanyPlane('Team', 20);
  });

  test('Change company plan from Team to the Custom @T983b8ca5 @regression', async ({ createCompanyPage: editCompany }) => {
    await editCompany.findCompany(config.companyCheckPlane, config.companiesPage);
    await editCompany.editCompanyPlan(config.newCompanyCustomPlan, 1000);
    await editCompany.checkCompanyPlane(config.newCompanyCustomPlan, 1000);
  });

  test('Auto-Expand Projects List on the Sidebar When Selecting Company (Super Admin) @T7a87a290 @regression', async ({ createCompanyPage: company }) => {
    await company.findCompany(config.companyNameParallel, config.companiesPage);
    const res = await company.checkSidebarmenuOpen({ projects: true });
    expect(res).toBe(true);
  });

  test('Sidebar Sync Behavior Between Companies and Colorboards @T596857d8 @regression', async ({ createCompanyPage: company, colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard(config.superAdmin, config.companyCheckPlane);
    await colorBoard.goToExistColorBoard('Color Board 1');
    const res = await company.checkSidebarmenuOpen({ colorboards: true });
    expect(res).toBe(true);
    await company.clickElement(config.locators?.baselocatorDashboardCompanies);
    await company.waitListDate(config.locators?.baselocatorCompanyListCss, 1);
    await company.findCompany(config.companyNameParallel, config.companiesPage);
    const resColorboard = await company.checkSidebarmenuOpen({ colorboards: true });
    const resProject = await company.checkSidebarmenuOpen({ projects: true });
    expect(resProject).toBe(true);
    expect(resColorboard).toBe(false);
  });

  test('Verify validation for reducing the number of users in Custom plan during company edit @T2717e85b @regression', async ({ createCompanyPage: editCompany }) => {
    await editCompany.findCompany(config.companyNameParallel, config.companiesPage);
    await editCompany.editCompanyPlan(config.newCompanyCustomPlan, 1, false);
    await editCompany.expectFormError(errorForCheck);
    await editCompany.closeModal();
  });
});
