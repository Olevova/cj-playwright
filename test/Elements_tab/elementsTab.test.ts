import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('List of Elements @S58970502', () => {
  test.beforeEach(async ({ page, loginPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    // Виконуємо логін для доступу до Projects
    await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
    await page.goto('/');
  
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify updates to area details in the "Builder" tab reflect correctly in the "Elements" tab @T920c7a88 @regression', async ({ createFloorPage, createUnitPage, createAreaPage, elementsTabPage: areaTabPage }) => {
    await createFloorPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createFloorPage.editFloor(config.floor2, config.newFloorName);
    await createFloorPage.checkFloorCreation(config.newFloorName);
    await createUnitPage.editUnitByDoubleClick(config.apiUnit2, config.newUnitName);
    await createUnitPage.checkCreateUnit(config.newUnitName);
    await createAreaPage.openEditRoomFormViaThreeDotsInSelectUnit(config.newUnitName, config.apiRoom);
    await createAreaPage.editAreaInOpenEditRoomForm(config.apiRoom, config.editArea);
    await createAreaPage.notificationCheck();
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, config.apiRoom, config.editArea);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable(
      {
        floor: config.newFloorName,
        unit: config.newUnitName,
        room: config.apiRoom,
        area: config.editArea,
        status: config.toDo,
        weight: config.medium,
      },
      id
    );
  });

  test('Verify updates to weight and status in the "Project Progress" tab reflect correctly in the "Elements" tab. @Tf1839c93 @regression', async ({ createFloorPage, weightChangePage, createAreaPage, areaProgressPage, elementsTabPage: areaTabPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createFloorPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await weightChangePage.findeWeightAndChangeIt(config.huge);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable({ status: config.inProgress, weight: config.huge }, id);
    await createFloorPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable(config.inProgress);
    await createAreaPage.changeAreaStatus(config.toDo);
    await weightChangePage.findeWeightAndChangeIt(config.medium);
    await createAreaPage.closeAreaModalWindow();
  });

  test('Verify adding a text comment, and adding a file in the "Builder" tab reflects in the "Elements" tab. @T4c9a0151', async ({ createAreaPage, areaCommentsPage, elementsTabPage: areaTabPage, createFloorPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await createFloorPage.openFloorInBuilderTab(config.newFloorName);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, config.apiRoom, config.editArea);
    await areaCommentsPage.addFileToComment('photo', 'JavaScript.png', true, false);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable({ comment: true }, id);
  });

  test('Verify adding a file to a separate section for an area in the "Builder" tab reflects in the "Elements" tab. @T6e0c713a', async ({ createAreaPage, areaCommentsPage, elementsTabPage: areaTabPage, createFloorPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await createFloorPage.openFloorInBuilderTab(config.newFloorName);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, config.apiRoom, config.editArea);
    await areaCommentsPage.addFile();
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable({ file: true }, id);
    await createAreaPage.goToTab(config.view);
    await createFloorPage.openFloorInBuilderTab(config.newFloorName);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, config.apiRoom, config.editArea);
    await areaCommentsPage.deleteComment('photo');
    await areaCommentsPage.findAndClickInList('Files', '.area-details-tabs-list__link');
    await areaCommentsPage.deleteFile(config.attachmentFilePhoto);
  });

  test('Verify adding a text comment, and adding a file in the "Project Progress" tab reflects in the "Elements" tab. @Tfd433ff6 @regression', async ({ createAreaPage, areaProgressPage, areaCommentsPage, elementsTabPage: areaTabPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    await areaCommentsPage.addFileToComment('project progress', config.attachmentFilePhoto, true, false);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable({ comment: true }, id);
  });

  test('Verify adding a file to a separate section for an area in the "Project Progress" tab reflects in the "Elements" tab. @T3de917e4 @regression', async ({ createAreaPage, areaProgressPage, areaCommentsPage, elementsTabPage: areaTabPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    await areaCommentsPage.addFile();
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await areaTabPage.goToElementsTab();
    await areaTabPage.checkIfItemInElementsTable({ file: true }, id);
    await createAreaPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    await areaCommentsPage.deleteComment('project progress');
    await areaCommentsPage.findAndClickInList('Files', '.area-details-tabs-list__link');
    await areaCommentsPage.deleteFile(config.attachmentFilePhoto);
    await createAreaPage.getAreaIdInAreaPopUp(true);
  });

  test('SA Can Edit Unit (Rename)@T01ec47f0 @T865a54da @regression', async ({ createAreaPage, createUnitPage, createFloorPage }) => {
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
    await createFloorPage.openFloorInBuilderTab(config.newFloorName);
    await createUnitPage.editUnitByDoubleClick(config.newUnitName, config.apiUnit2);
    await createUnitPage.checkCreateUnit(config.apiUnit2);
    await createAreaPage.openEditRoomFormViaThreeDotsInSelectUnit(config.apiUnit2, config.apiRoom);
    await createAreaPage.editAreaInOpenEditRoomForm(config.editArea, config.apiRoom);
    await createAreaPage.notificationCheck();
    await createFloorPage.editFloor(config.newFloorName, config.floor2);
    await createFloorPage.notificationCheck();
  });

});
