import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project management tests @Sbae16311', () => {

  // Fixed name prevents slot accumulation across repeated runs
  const newProjectName = 'AT-AutoTest-RWU';
  const newProjectkey = 'ATRWU';
  const newProjectNumber = config.randomDateFuncWithElementNumber(5);
  const room = 'Duplicate';
  const newUnitName = config.apiUnit;
  const duplicateUnitTitle = 'first #2';
  const area = config.areaGenerator(0);
  const area1 = config.areaGenerator(1);
  const area2 = config.areaGenerator(2);

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto(config.baseUrl);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create the project and invite user to the project @T1c6d82e7', async ({
    createProjectPage, inviteUserPage, createUnitPage, createRoomPage,
    createAreaPage, weightChangePage, areaProgressPage,
  }) => {
    // Clean up leftover projects from any previous failed runs to free project slots
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.tryDeleteProject(newProjectName);
    await createProjectPage.cleanupOrphanTestProjects();

    await createProjectPage.goToCreateProjectForm(config.superAdmin, config.companyName);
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
    await createProjectPage.goToView(newProjectName);
    await createProjectPage.goToTab(config.users);
    await inviteUserPage.openInviteUserFormInProject();
    await inviteUserPage.fillInviteForm({
      email: config.emailForCheckMail,
      systemRole: config.systemRoleAdmin,
    });
    await inviteUserPage.checkCreateNewUser(config.emailForCheckMail);
    await createProjectPage.goToTab(config.view);
    await createUnitPage.createUnit(newUnitName);
    await createUnitPage.checkUnitCreated(newUnitName);
    await createRoomPage.goToTab(config.view);
    await createRoomPage.createUniqueRoomWithAreas(null, room, true, 3);
    await createRoomPage.checkRoomCreated(room);
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await weightChangePage.findeWeightAndChangeIt(config.small);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.done);
    await weightChangePage.findeWeightAndChangeIt(config.large);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.findAreaInView();
    await weightChangePage.findeWeightAndChangeIt(config.noWeight);
    await createAreaPage.closeAreaModalWindow();
  });

  test('Verify Default Status and parent Weight for New Areas After Floor Duplication @T9b286500', async ({
    createFloorPage, createAreaPage,
  }) => {
    await createFloorPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createFloorPage.goToTab(config.view);
    const newDuplicateFloor = await createFloorPage.duplicateFloor();
    await createFloorPage.openFloorInBuilderTab(newDuplicateFloor);
    const firstAreDateStatus = await createAreaPage.getAreaStatus(config.apiUnit, room, area);
    const firstAreDateWeight = await createAreaPage.getAreaWeightText(config.apiUnit, room, area);
    const secondAreDateStatus = await createAreaPage.getAreaStatus(config.apiUnit, room, area1);
    const secondAreDateWeight = await createAreaPage.getAreaWeightText(config.apiUnit, room, area1);
    const thirdAreDateStatus = await createAreaPage.getAreaStatus(config.apiUnit, room, area2);
    const thirdAreDateWeight = await createAreaPage.getAreaWeightText(config.apiUnit, room, area2);
    expect(firstAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(firstAreDateWeight?.toLowerCase()).toBe(config.small);
    expect(secondAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(secondAreDateWeight?.toLowerCase()).toBe(config.large);
    expect(thirdAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(thirdAreDateWeight?.toLowerCase()).toBe(config.noWeight);
  });

  test('Verify Default Status and parent Weight for New Areas After Unit Duplication  @Tb87d2c61', async ({
    createRoomPage, createUnitPage, createAreaPage,
  }) => {
    await createRoomPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createRoomPage.goToTab(config.view);
    await createUnitPage.duplicateUnit(config.apiUnit);
    const firstAreDateStatus = await createAreaPage.getAreaStatus(duplicateUnitTitle, room, area);
    const firstAreDateWeight = await createAreaPage.getAreaWeightText(duplicateUnitTitle, room, area);
    const secondAreDateStatus = await createAreaPage.getAreaStatus(duplicateUnitTitle, room, area1);
    const secondAreDateWeight = await createAreaPage.getAreaWeightText(duplicateUnitTitle, room, area1);
    const thirdAreDateStatus = await createAreaPage.getAreaStatus(duplicateUnitTitle, room, area2);
    const thirdAreDateWeight = await createAreaPage.getAreaWeightText(duplicateUnitTitle, room, area2);
    expect(firstAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(firstAreDateWeight?.toLowerCase()).toBe(config.small);
    expect(secondAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(secondAreDateWeight?.toLowerCase()).toBe(config.large);
    expect(thirdAreDateStatus).toBe(config.indexStatusInArea.ToDo);
    expect(thirdAreDateWeight?.toLowerCase()).toBe(config.noWeight);
  });

  test('Delete project with user @T4553e845', async ({ createProjectPage, inviteUserPage }) => {
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
    await inviteUserPage.goToTab(config.users);
    await inviteUserPage.findUser(config.emailForCheckMail);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailForCheckMail);
  });

});
