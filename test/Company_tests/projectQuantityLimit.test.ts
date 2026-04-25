import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project quantity limit @S435a2b16', () => {
  const companyName = config.newCompanyRandom;
  const nullProjectsError = 'Number of projects should be at least 1 digit long';
  const maxProjectsError = "you've reached the limit of active projects. to restore this one, archive or delete another active project first.";
  const maxProjectsLimit = 100000;
  const validProjectsLimit = 1;
  const zeroProjects = 0;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Validate "Number of Projects" field on Create Company @Tfdb3fba9', async ({ createCompanyPage: company, page }) => {
    await company.goToCreateCompanyForm();
    await company.fillCreateCompany({
      name: companyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: config.randomEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      projects: zeroProjects,
    });
    const errorText = await company.getLocatorsTextArray(config.locators?.baselocatorSmallErrorEl);
    expect(errorText).toContain(nullProjectsError);
    await page.waitForTimeout(500);
    await company.fillCompanyForm({ projects: maxProjectsLimit });
    await company.fillCompanyForm({ projects: validProjectsLimit });
    await company.clickCreateCompanyBtn();
    await company.notificationCheck();
    await company.findCompany(companyName, config.companiesPage);
    const projectsNum = await company.checkCompanyProjects();
    expect(projectsNum).toBe(validProjectsLimit);
  });

  test('Verify unarchiving project when no slots available @T4b92bc92', async ({ createProjectPage: project }) => {
    // 1. Create 'Project Task' in the company — fills the 1-project slot
    await project.goToCreateProjectForm(undefined, companyName);
    await project.fillCreateProjectFields({ name: config.projectTask });

    // 2. Archive 'Project Task' — frees the slot (0 active, 1 archived)
    await project.goToProjectsPageViaCompany(companyName);
    await project.archiveProjectByThreeDotsMenu(config.projectTask);

    // 3. Create a filler project — fills the slot again (1 active = at limit)
    await project.goToCreateProjectForm(undefined, companyName);
    await project.fillCreateProjectFields({ name: 'FillerTask' });

    // 4. Try to unarchive 'Project Task' — expect "no slots available" error modal
    await project.goToProjectsPageViaCompany(companyName);
    await project.archiveProjectByThreeDotsMenu(config.projectTask, false, false);
    await project.waitForModalWithTime({ modalLocator: config.locators?.baseModalNarrow, expectedText: maxProjectsError });
  });

  test('Edit project limit in Company Settings @T91119dae', async ({ createCompanyPage: company }) => {
    await company.findCompany(companyName, config.companiesPage);
    await company.editCompany({ projects: validProjectsLimit + 1 });
    await company.clickElement(config.locators?.baselocatorDashboardCompanies);
    await company.waitListDate(config.locators?.baseTableName, 5);
    await company.findCompany(companyName, config.companiesPage);
    const projectsNum = await company.checkCompanyProjects();
    expect(projectsNum).toBe(validProjectsLimit + 1);
  });

  test('Verify unarchiving project when slots available @Ta279d92e', async ({ createCompanyPage: company, createProjectPage: project }) => {
    await project.goToProjectsPageViaCompany(companyName);
    await project.archiveProjectByThreeDotsMenu(config.projectTask, false, true);
    const archivedProjectsArray = await project.checkProjectsListHaveArchivedProjects();
    expect(archivedProjectsArray).not.toContain(config.projectTask);
    await company.clickElement(config.locators?.baselocatorDashboardCompanies);
    await company.removeCompanyViaThreeDotsMenu(companyName);
  });
});
