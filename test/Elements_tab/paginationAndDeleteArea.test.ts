import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project management tests @Sbae16311', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  const room = 'Pagination';
  const area = config.areaGenerator(0);
  let idWeight: string;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify pagination functionality starts correctly from 51 items. @T84a7bd97 @regression', async ({ loginPage, createRoomPage, createFloorPage, createUnitPage, elementsTabPage }) => {
      await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
      await createRoomPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
      await createRoomPage.goToTab(config.view);
      await createRoomPage.createUniqueRoomWithAreas(null, room, false, 11);
      await createRoomPage.checkCreateNewRoom(room);
      await createFloorPage.createFloor(config.newFloorName);
      await createFloorPage.checkFloorCreation(config.newFloorName);
      await createUnitPage.createUnit(config.newUnitName);
      await createUnitPage.checkCreateUnit(config.newUnitName);
      await createRoomPage.createUniqueRoomWithAreas(null, room, false, 10);
      await createRoomPage.notificationCheck();
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.executionOfPagination('.area-name nested-ellipsis-content span');
      await createRoomPage.goToTab(config.view);
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.executionOfArrowPagination('.area-name nested-ellipsis-content span');
    });

  test('Viewer can use pagination to navigate Items in the Elements tab @Tf5308097 @regression', async ({ loginPage, createRoomPage, elementsTabPage }) => {
      await loginPage.userLogIn(config.emailViewer, config.passwordViewer, { urlForCheck: config.mainCompanyPage });
      await createRoomPage.openProject({ projectName: config.projectNameMain });
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.executionOfPagination('[data-testid="data-name"]');
      await createRoomPage.goToTab(config.view);
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.executionOfArrowPagination('[data-testid="data-name"]');
    });

  test('Verify Area Page navigation by ID and Name from Elements Tab @T91b3ad59 @regression', async ({ loginPage, createFloorPage, createAreaPage, elementsTabPage }) => {
      await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
      await createFloorPage.openProject({ projectName: config.projectNameMain });
      await createAreaPage.openAreaPopUpInBuilderTab(config.apiUnit, room, area);
      const id = await createAreaPage.getAreaIdInAreaPopUp(true);
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    });

  test('Group Weight Update Area Weight Settings in "Builder" @T79202293 @regression', async ({ loginPage, createAreaPage, elementsTabPage, areaWeightSettingsPage, weightChangePage }) => {
      await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
      await createAreaPage.openProject({ projectName: config.projectNameMain });
      await createAreaPage.goToTab(config.view);
      await createAreaPage.openAreaPopUpInBuilderTab(config.apiUnit, room, area);
      idWeight = await createAreaPage.getAreaIdInAreaPopUp(false);
      await weightChangePage.findeWeightAndChangeIt(config.huge);
      await createAreaPage.closeAreaModalWindow();
      await areaWeightSettingsPage.openAreaWeightSettings();
      await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
        room,
        area,
        save: true,
        weight: config.small,
        confirmSave: true,
      });
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.checkIfItemInElementsTable(
        { unit: config.apiUnit, room, area, weight: config.small },
        idWeight
      );
    });

  test('Group Weight Update Area Weight Settings in "Project Progress" @T12ad7c9a', async ({ loginPage, createAreaPage, elementsTabPage, areaWeightSettingsPage }) => {
      await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
      await createAreaPage.openProject({ projectName: config.projectNameMain });
      await createAreaPage.goToTab(config.projectProgress);
      await areaWeightSettingsPage.openAreaWeightSettings();
      await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
        room,
        area,
        save: true,
        weight: config.huge,
        confirmSave: true,
      });
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.checkIfItemInElementsTable(
        { unit: config.apiUnit, room, area, weight: config.huge },
        idWeight
      );
    });

  test('Deletion Floor, Unit, Room, and Area in "Builder" Tab @T61bcb02c @regression', async ({ loginPage, createRoomPage, elementsTabPage, createFloorPage, createAreaPage }) => {
      await loginPage.userLogIn(config.email, config.password, { urlForCheck: config.urlhomePageForCheck });
      await createRoomPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
      await createFloorPage.openFloorInBuilderTab(config.newFloorName);
      await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, room, area);
      const areaId = await createAreaPage.getAreaIdInAreaPopUp();
      await createAreaPage.openEditRoomFormViaThreeDots(room);
      await createAreaPage.deleteArea(area, false);
      await createAreaPage.notificationCheck();
      await elementsTabPage.goToElementsTab();
      const areaInAreaTab = await elementsTabPage.checkIfItemInArray(areaId, '.area-id');
      expect(areaInAreaTab).toBeFalsy();
      await elementsTabPage.goToTab(config.view);
      await createFloorPage.deleteFloor(config.newFloorName);
      await createFloorPage.checkDeleteFloor(config.newFloorName);
      await elementsTabPage.goToElementsTab();
      const floorInAreaTab = await elementsTabPage.checkIfItemInArray(config.newFloorName, '.area-name nested-ellipsis-content span');
      expect(floorInAreaTab).toBeFalsy();
      await elementsTabPage.goToTab(config.view);
      await createRoomPage.deleteRoom(room);
      await createRoomPage.checkDeleteRoom(room);
      await elementsTabPage.goToElementsTab();
      const roomInAreaTab = await elementsTabPage.checkIfItemInArray(room, '.table-areas__row .area-floor-name:nth-of-type(4)');
      expect(roomInAreaTab).toBeFalsy();
    });
});
