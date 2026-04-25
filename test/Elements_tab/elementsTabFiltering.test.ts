import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Elements tab @Sd0af5d66', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const userStatus = config.superAdmin;
  const newProjectName = config.randomDateFunc();
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.generateNumbers(3);
  const newUnitName = config.randomDateFunc();
  const newRoomName = config.randomDateFunc();
  const newAreaName = config.randomDateFunc();
  const newFloorName = config.randomDateFunc();
  const taskTitle = config.randomDateFunc();
  const taskDescription = 'check remove full project with task and user';
  const elementTypes = [
    config.elementTabTypes.floor,
    config.elementTabTypes.unit,
    config.elementTabTypes.room,
    config.elementTabTypes.area,
  ];

  let floorID = '';
  let roomID = '';
  let unitID = '';
  let areaID = '';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create a project  with a unit, a room, a template, user and task @T42acb296', async ({ createProjectPage, createUnitPage, createRoomPage, createAreaPage, inviteUserPage, createTaskPage, createFloorPage, elementsTabPage, createRoomTemplatePage, page }) => {
    await createProjectPage.goToProjectList(config.companyUser);
    await createProjectPage.cleanupOrphanTestProjects();
    await createProjectPage.goToCreateProjectForm(config.companyUser);
    await createProjectPage.fillCreateProjectFields({
      user: userStatus,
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
    await createProjectPage.goto('/');
    await createProjectPage.openProject({ projectName: newProjectName });
    await createProjectPage.goToTab(config.view);
    await createUnitPage.createUnit(newUnitName);
    await createUnitPage.checkCreateUnit(newUnitName);
    await createRoomPage.createRoom(null, newRoomName, true);
    await createRoomPage.checkCreateNewRoom(newRoomName);
    await createAreaPage.openEditRoomFormViaThreeDots(newRoomName);
    await createAreaPage.addAreaInRoom(newAreaName);
    await createAreaPage.checkCreateArea(newRoomName, newAreaName);
    await createRoomTemplatePage.checkTemplateInList('_', newAreaName);
    await createAreaPage.openAreaPopUpInBuilderTab(newUnitName, newRoomName, newAreaName);
    areaID = await createAreaPage.getAreaIdInAreaPopUp(true);
    await createFloorPage.createFloor(newFloorName);
    await createFloorPage.notificationCheck();
    await createProjectPage.goToTab(config.users);
    await inviteUserPage.openInviteUserFormInProject();
    await inviteUserPage.fillInviteForm({
      email: config.emailUseForTest,
      systemRole: config.systemRoleUser,
      projectRole: config.projectRoleViewer,
    });
    await inviteUserPage.checkCreateNewUser(config.emailUseForTest);
    await createProjectPage.goToTab(config.tasks);
    await createTaskPage.openTaskForm();
    await createTaskPage.fillCreateTask({
      name: taskTitle,
      description: taskDescription,
      user: config.userAdminName,
      taskDueDate: config.taskDate,
    });
    await createTaskPage.checkTaskCreation(taskTitle);
  });

  test('Display correct Type icons and IDs @T82e6d008', async ({ elementsTabPage, page }) => {
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    await elementsTabPage.openPopUpByNameAndType(config.floor1, config.elementTabTypes.floor);
    floorID = await elementsTabPage.getItemIdOnPopUp();
    await elementsTabPage.closeItemPopup();
    expect(floorID).toContain(`${newProjectkey}-F`);
    await elementsTabPage.openPopUpByNameAndType(newUnitName, config.elementTabTypes.unit);
    unitID = await elementsTabPage.getItemIdOnPopUp();
    await elementsTabPage.closeItemPopup();
    expect(unitID).toContain(`${newProjectkey}-U`);
    await elementsTabPage.openPopUpByNameAndType(newRoomName, config.elementTabTypes.room);
    roomID = await elementsTabPage.getItemIdOnPopUp();
    await elementsTabPage.closeItemPopup();
    expect(roomID).toContain(`${newProjectkey}-R`);
    await elementsTabPage.openPopUpByNameAndType(newAreaName, config.elementTabTypes.area);
    await elementsTabPage.closeItemPopup();
    expect(areaID).toContain(`${newProjectkey}`);
  });

  test('Display correct path in Linked type column @T341335ac', async ({ elementsTabPage, page }) => {
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    const floorPath = await elementsTabPage.getLinkedTypePathById(floorID);
    const unitPath = await elementsTabPage.getLinkedTypePathById(unitID);
    const roomPath = await elementsTabPage.getLinkedTypePathById(roomID);
    const areaPath = await elementsTabPage.getLinkedTypePathById(areaID);
    expect(floorPath).toBe(config.floor1);
    expect(unitPath).toBe(`${config.floor1} ${newUnitName}`);
    expect(roomPath).toBe(`${config.floor1} ${newUnitName} ${newRoomName}`);
    expect(areaPath).toBe(`${config.floor1} ${newUnitName} ${newRoomName} ${newAreaName}`);
  });

  test('Click on ID or Name opens popup @Td0ba39cd', async ({ elementsTabPage, page }) => {
    const idsToCheck = [
      { id: floorID, locator: null },
      { id: unitID, locator: null },
      { id: roomID, locator: null },
      { id: areaID, locator: '.area-details-way.area-code' },
    ];
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    for (const { id, locator } of idsToCheck) {
      await elementsTabPage.openPopUpById(id);
      const actualId = locator !== null
        ? await elementsTabPage.getItemIdOnPopUp(locator)
        : await elementsTabPage.getItemIdOnPopUp();
      expect(actualId).toBe(id);
      await elementsTabPage.closeItemPopup();
    }
  });

  test('Search by ID and Name returns correct results @T7b5598ab', async ({ elementsTabPage, page }) => {
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    await elementsTabPage.searchingAreasByNameOrId(config.floor1);
    await elementsTabPage.searchingAreasByNameOrId(false, floorID);
    await elementsTabPage.searchingAreasByNameOrId(newUnitName);
    await elementsTabPage.searchingAreasByNameOrId(false, unitID);
    await elementsTabPage.searchingAreasByNameOrId(newRoomName);
    await elementsTabPage.searchingAreasByNameOrId(false, roomID);
    await elementsTabPage.searchingAreasByNameOrId(newAreaName);
    await elementsTabPage.searchingAreasByNameOrId(false, areaID);
  });

  test('Filter by Type @T51c98134', async ({ elementsTabPage, page }) => {
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    for (const type of elementTypes) {
      await elementsTabPage.filterElements({ type });
      await elementsTabPage.chekElementsFilter({ type });
      await elementsTabPage.clearFilterFormByIcon();
    }
  });

  test('Filter by Floor @T3bddcc11', async ({ elementsTabPage, page }) => {
    await elementsTabPage.openProject({ projectName: newProjectName});
    await elementsTabPage.goToElementsTab();
    await elementsTabPage.filterElements({ floor: config.floor1 });
    await elementsTabPage.chekElementsFilter({ floor: config.floor1 });
    await elementsTabPage.clearFilterFormByIcon();
  });

  test('Delete  project with unit, room, template, user and task @T915269b2', async ({ createProjectPage, inviteUserPage }) => {
    await createProjectPage.goToProjectList(config.companyUser);
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
    await inviteUserPage.goToDashboardTab(config.users);
    await inviteUserPage.findUser(config.emailUseForTest, config.mainCompanyPage);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailUseForTest, config.mainCompanyPage);
  });
});
