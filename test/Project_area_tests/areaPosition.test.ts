import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newProjectName   = config.randomDateFunc();
const newProjectkey    = config.generateProjectKey();
const newProjectNumber = config.generateNumbers(3);
const room             = 'Areas';
const changeRoomName   = 'Change';

test.describe.serial('Area position @S4434bb5e', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify "<>" Arrows Are Inactive When Room Has Only One Area @Tc0fac7ee @regression', async ({ page, createAreaPage, areaProgressPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
    const arrowBtns = page.locator('.area-change-position-btn');
    const count = await arrowBtns.count();
    if (count > 0) throw new Error('Arrows Are active When Room Has Only One Area');
  });

  test('Create a project with a 3 unit, a 3 room @Tddd681bf @regression', async ({ createProjectPage, createUnitPage }) => {
    await createProjectPage.goto('/');
    await createProjectPage.createFullProject({
      user: config.superAdmin,
      projectName: newProjectName,
      projectKey: newProjectkey,
      projectNumber: newProjectNumber,
      unitName: config.newUnitName,
      roomName: room,
      areaCount: 5,
    });
    await createUnitPage.duplicateUnit(config.newUnitName);
    await createUnitPage.duplicateUnit(config.newUnitName);
  });

  test('Verify Arrow Behavior for First and Last Areas @Tb4d0e8a6 @regression', async ({ page, createAreaPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
    await expect(page.locator('.area-arrow-icon-wrapper-right.ng-star-inserted').first()).toBeVisible();
    await expect(page.locator('.area-arrow-icon-wrapper-left.ng-star-inserted').last()).toBeVisible();
  });

  test('Verify Area Order and Renaming Room Behavior Across Units @T0ac0f0a7 @regression', async ({ page, createAreaPage, createRoomPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
    await page.locator('.area-arrow-icon-wrapper-right.ng-star-inserted').first().click();
    await createAreaPage.waitForSuccess();
    await createAreaPage.goToTab(config.view);
    await createRoomPage.openEditRoomFormViaThreeDots(room);
    await createRoomPage.changeRoomTitle(changeRoomName, true);
    await createRoomPage.waitForSuccess();
  });

  test('Verify Area Order is Updated on Both Builder and Project Progress Table After Rearrange in Unique Room @Tcf6a529e @regression', async ({ page, createAreaPage, createRoomPage, builderPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await createRoomPage.openEditRoomFormViaThreeDots(changeRoomName);
    await builderPage.sequenceChange('.drag-icon');
    await builderPage.checkSequence('.drag-icon');
    await page.locator('#btnInvite').click();
    await createAreaPage.waitForSuccess();
  });

  test('Delete project with floor, units, rooms and template @Tf0014625 @regression', async ({ createProjectPage }) => {
    await createProjectPage.goto('/');
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.findProject(newProjectName);
    await createProjectPage.removeFoundProject(newProjectName);
  });
});
