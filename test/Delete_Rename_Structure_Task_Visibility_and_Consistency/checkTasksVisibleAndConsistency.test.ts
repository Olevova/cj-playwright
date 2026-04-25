import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Delete & Rename Structure – Task Visibility and Consistency @Sade13814 ', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const userStatus = config.superAdmin;
  const newProjectName = config.generateProjectKey();
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(3);
  const newUnitName = config.randomDateFunc();
  const newRoomName = config.randomDateFunc();
  const newAreaName = config.randomDateFunc();
  const area = config.areaGenerator(0);
  const changeRoomName = config.randomDateFunc();
  const taskTitle = config.randomDateFunc();
  const taskTitle2 = config.randomDateFunc();
  const taskTitle3 = config.randomDateFunc();
  const taskTitle4 = config.randomDateFunc();
  const floorTitle = config.randomDateFunc();
  const editUnitName = config.randomDateFunc();
  let id: string;
  let id2: string;
  let id3: string;
  let id4: string;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create a project with a unit, a room, a template @Tc01bf041 @regression', async ({ loginPage, createProjectPage, createUnitPage, createRoomPage, inviteUserPage, createFloorPage, page }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.cleanupOrphanTestProjects();
    await createProjectPage.createFullProject({
      user: userStatus,
      projectName: newProjectName,
      projectKey: newProjectkey,
      projectNumber: newProjectNumber,
      projectStartDate: null,
      projectEndDate: null,
      unitName: newUnitName,
      roomName: newRoomName,
      areaCount: 1,
      floorName: floorTitle,
    });
    await inviteUserPage.goToTab(config.users);
    await inviteUserPage.addExistingUser(
      config.userUserManagerName,
      config.projectRoleManager
    );
  });

  test('Rename Area → Area Task Path is Updated @Tdbc0690a @regression', async ({ loginPage, createAreaPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.goToCreateTasksForm(newProjectName, config.companyUser);
    await createTaskPage.fillCreateTask({
      name: taskTitle,
      user: config.userUserManagerName,
      type: config.areaTask,
      floor: config.floor1,
      unit: newUnitName,
      room: newRoomName,
      area: area,
    });
    await createTaskPage.checkTaskCreation(taskTitle);
    id = await createTaskPage.getTaskId(taskTitle) as string;
    await createTaskPage.goToTab(config.view);
    await createAreaPage.openEditRoomFormViaThreeDotsInSelectUnit(newUnitName, newRoomName);
    await createAreaPage.editAreaInOpenEditRoomForm(area, newAreaName);
    await createAreaPage.notificationCheck();
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkLinkedTypePathContainText(id, newAreaName);
  });

  test('Rename Room → Task Path is Updated in the All Related Tasks @T386e7771 @regression', async ({ loginPage, createTaskPage, createRoomPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.goToCreateTasksForm(newProjectName, config.companyUser);
    await createTaskPage.fillCreateTask({
      name: taskTitle2,
      user: config.userUserManagerName,
      type: config.roomTask,
      floor: config.floor1,
      unit: newUnitName,
      room: newRoomName,
    });
    await createTaskPage.checkTaskCreation(taskTitle2);
    id2 = await createTaskPage.getTaskId(taskTitle2) as string;
    await createTaskPage.goToTab(config.view);
    await createRoomPage.openEditRoomFormViaThreeDots(newRoomName);
    await createRoomPage.changeRoomTitle(changeRoomName, true);
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkLinkedTypePathContainText(id2, changeRoomName);
  });

  test('Rename Unit → Task Path is Updated in the All Related Tasks @T0a5903b7 @regression', async ({ loginPage, createUnitPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.goToCreateTasksForm(newProjectName, config.companyUser);
    await createTaskPage.fillCreateTask({
      name: taskTitle3,
      user: config.userUserManagerName,
      type: config.unitTask,
      floor: config.floor1,
      unit: newUnitName,
    });
    await createTaskPage.checkTaskCreation(taskTitle3);
    id3 = await createTaskPage.getTaskId(taskTitle3) as string;
    await createTaskPage.goToTab(config.view);
    await createUnitPage.editUnit(newUnitName, editUnitName);
    await createUnitPage.checkCreateUnit(editUnitName);
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkLinkedTypePathContainText(id3, editUnitName);
  });

  test('Rename Floor → Task Path is Updated in the All Related Tasks @T4cf32a86 @regression', async ({ loginPage, createFloorPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.goToCreateTasksForm(newProjectName, config.companyUser);
    await createTaskPage.fillCreateTask({
      name: taskTitle4,
      user: config.userUserManagerName,
      type: config.floorTask,
      floor: floorTitle,
    });
    await createTaskPage.checkTaskCreation(taskTitle4);
    id4 = await createTaskPage.getTaskId(taskTitle4) as string;
    await createTaskPage.goToTab(config.view);
    await createFloorPage.editFloor(floorTitle, config.editFloorName);
    await createFloorPage.checkFloorCreation(config.editFloorName);
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkLinkedTypePathContainText(id4, config.editFloorName);
  });

  test('Delete Area → Linked Area Task is Removed @T8361a4bc @regression', async ({ loginPage, createRoomPage, createAreaPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createRoomPage.openProject({ projectName: newProjectName });
    await createAreaPage.openEditRoomFormViaThreeDots(changeRoomName);
    await createAreaPage.deleteArea(newAreaName, false);
    await createAreaPage.notificationCheck();
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkDeleteItem('.task-id', id);
  });

  test('Delete Room → All Related Tasks Are Removed @T7e2d8ed2 @regression', async ({ loginPage, createRoomPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createRoomPage.openProject({ projectName: newProjectName });
    await createRoomPage.deleteRoom(changeRoomName);
    await createRoomPage.checkDeleteRoom(changeRoomName);
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkDeleteItem('.task-id', id2);
  });

  test('Delete Unit → All Related Tasks Are Removed @Tf4507c1d @regression', async ({ loginPage, createUnitPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.openProject({ projectName: newProjectName });
    await createUnitPage.deleteUnit(editUnitName);
    await createUnitPage.notificationCheck();
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkDeleteItem('.task-id', id3);
  });

  test('Delete Floor → All Related Tasks Are Removed @Tfefe4c31 @regression', async ({ loginPage, createFloorPage, createTaskPage, page }) => {
    await loginPage.userLogIn(config.emailManager, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await createTaskPage.openProject({ projectName: newProjectName });
    await createFloorPage.deleteFloor(config.editFloorName);
    await createFloorPage.checkDeleteFloor(config.editFloorName);
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkDeleteItem('.task-id', id4);
  });

  test('Delete project @regression', async ({ loginPage, createProjectPage, page }) => {
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
  });
});
