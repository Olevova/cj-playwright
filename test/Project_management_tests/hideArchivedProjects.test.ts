import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project management tests @Sbae16311', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const newProjectName = config.randomDateFunc();
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(4);

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto(config.baseUrl);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify project archiving from "…" menu @T9d79cdc6 @regression', async ({ createProjectPage }) => {
    await createProjectPage.goToCreateProjectForm(config.companyUser);
    await createProjectPage.fillCreateProjectFields({
      name: newProjectName,
      projectCode: newProjectkey,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
    });
    await createProjectPage.goToProjectList();
    await createProjectPage.archiveProjectByThreeDotsMenu(newProjectName);
    const archivedProjectsArray = await createProjectPage.checkProjectsListHaveArchivedProjects();
    expect(archivedProjectsArray).toContain(newProjectName);
  });

  test('Verify hiding/showing archived projects @T96919983 @regression', async ({ createProjectPage }) => {
    await createProjectPage.goToProjectList();
    const isHidden = await createProjectPage.isArchivedProjectsHidden();

    if (isHidden) {
      await createProjectPage.verifyShowArchivedProjects();
      await createProjectPage.verifyHideArchivedProjects();
    } else {
      await createProjectPage.verifyHideArchivedProjects();
      await createProjectPage.verifyShowArchivedProjects();
    }
  });

  test('Verify export after using "Hide Archived Projects" option @Td0e8ce7c @regression', async ({ createProjectPage }) => {
    await createProjectPage.goToProjectList();
    await createProjectPage.selectNumberOfItemsPerPagination();
    const isHidden = await createProjectPage.isArchivedProjectsHidden();
    if (!isHidden) {
      await createProjectPage.verifyHideArchivedProjects();
    }
    await createProjectPage.exportAndVerifyProjectsTable();
  });

  test('Verify unarchiving project from "…" menu @T38f17c88 @regression', async ({ createProjectPage }) => {
    await createProjectPage.goToProjectList();
    const isHidden = await createProjectPage.isArchivedProjectsHidden();
    if (isHidden) {
      await createProjectPage.toggleHideArchivedButton();
    }
    await createProjectPage.archiveProjectByThreeDotsMenu(newProjectName, false);
    const archivedProjectsArray = await createProjectPage.checkProjectsListHaveArchivedProjects();
    expect(archivedProjectsArray).not.toContain(newProjectName);
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
  });

});
