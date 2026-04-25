import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Status Progress of Floor, Unit, Room @Scbfd37ff @regression', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const status50 = '50 %';
  const status100 = '100 %';
  const status0 = '0 %';
  const progress50 = '50';
  const progress100 = '100';
  const progress0 = '0';
  const userStatus = config.companyUser;
  const newProjectName = config.randomDateFunc();
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(4);
  const room = config.randomDateFunc();
  const areaName = config.randomDateFunc();
  const newstatus = config.randomDateFunc();
  const area = config.areaGenerator(0);

  let url = '';
  let elementsData: any[] = [];

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('UI – Status Progress Display in Elements Table @Tf64982ec @regression', async ({ createProjectPage, createUnitPage, createRoomPage, elementsTabPage: areaTabPage, page }) => {
    await createProjectPage.goToCreateProjectForm(userStatus);
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      projectCode: newProjectkey,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: null,
      enddate: null,
    });
    await createProjectPage.goto('/');
    await createProjectPage.openProject({ projectName: newProjectName });
    await createUnitPage.createUnit(config.newUnitName);
    await createRoomPage.createUniqueRoomWithAreas(null, room, true, 1);
    url = page.url();
    await areaTabPage.goToElementsTab();
    const arrayEl = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of arrayEl) {
      if (el.type === config.elementTabTypes.area) {
        expect(el.status.toLowerCase()).toBe(config.toDo.toLowerCase());
        expect(el.statusProgress.trim()).toBe(status0);
      } else {
        expect(el.statusProgress.trim()).toBe(status0);
        expect(el.statusAttribute).toBe(progress0);
      }
    }
  });

  test('Room Progress Updates on Area Status Change  @T73748adf @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, areaProgressPage, page }) => {
    await page.goto(url);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, room, area);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await createAreaPage.closeAreaModalWindow();
    await areaTabPage.goToElementsTab();
    const arrayEl = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of arrayEl) {
      if (el.type === config.elementTabTypes.area) {
        expect(el.status.toLowerCase()).toBe(config.inProgress.toLowerCase());
        expect(el.statusProgress.trim()).toBe(status50);
      } else {
        expect(el.statusProgress.trim()).toBe(status50);
        expect(el.statusAttribute).toBe(progress50);
      }
    }
    await areaTabPage.goToTab(config.view);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, room, area);
    await createAreaPage.changeAreaStatus(config.done);
    await createAreaPage.closeAreaModalWindow();
    await areaTabPage.goToElementsTab();
    elementsData = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of elementsData) {
      if (el.type === config.elementTabTypes.area) {
        expect(el.status.toLowerCase()).toBe(config.done.toLowerCase());
        expect(el.statusProgress.trim()).toBe(status100);
      } else {
        expect(el.statusProgress.trim()).toBe(status100);
        expect(el.statusAttribute).toBe(progress100);
      }
    }
  });

  test('UI – Status Progress Display in Object Popup and Page - Floor, Unit, Room @T50f427f9 @regression', async ({ elementsTabPage: areaTabPage, itemPopupPage, page }) => {
    await page.goto(url);
    await areaTabPage.goToElementsTab();
    await areaTabPage.openPopUpByNameAndType(config.floor1, config.elementTabTypes.floor);
    const statusFloorPopup = await itemPopupPage.checkItemStatusOnOpenPopUp();
    await areaTabPage.closeItemPopup();
    expect(statusFloorPopup.statusText).toBe(status100);
    expect(statusFloorPopup.status).toBe(progress100);
    await areaTabPage.openPopUpByNameAndType(config.newUnitName, config.elementTabTypes.unit);
    const statusUnitPopup = await itemPopupPage.checkItemStatusOnOpenPopUp();
    await areaTabPage.closeItemPopup();
    expect(statusUnitPopup.statusText).toBe(status100);
    expect(statusUnitPopup.status).toBe(progress100);
    await areaTabPage.openPopUpByNameAndType(room, config.elementTabTypes.room);
    const statusRoomPopup = await itemPopupPage.checkItemStatusOnOpenPopUp();
    await areaTabPage.closeItemPopup();
    expect(statusRoomPopup.statusText).toBe(status100);
    expect(statusRoomPopup.status).toBe(progress100);
  });

  test('Progress Updates After Adding New Area to Completed Room @Tb8b191cd @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, page }) => {
    await page.goto(url);
    await createAreaPage.openEditRoomFormViaThreeDots(room);
    await createAreaPage.addAreaInRoomWithoutCreatingTemplate(areaName);
    await areaTabPage.goToElementsTab();
    const resultAfterAddArea = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const oldEl of elementsData) {
      if (oldEl.type !== config.elementTabTypes.area) {
        const newEl = resultAfterAddArea.find((e: any) => e.type === oldEl.type);
        if (!newEl) continue;
        const oldProgress = parseInt(oldEl.statusAttribute);
        const newProgress = parseInt(newEl.statusAttribute);
        expect(newProgress).toBeLessThan(oldProgress);
        const oldStatusText = parseInt(oldEl.statusProgress);
        const newStatusText = parseInt(newEl.statusProgress);
        expect(newStatusText).toBeLessThan(oldStatusText);
      }
    }
    elementsData = resultAfterAddArea;
  });

  test('Mixed Area Statuses in Room @Tb8b9ae8c @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, areaProgressPage, page }) => {
    await page.goto(url);
    await createAreaPage.openAreaPopUpInBuilderTab(config.newUnitName, room, areaName);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await createAreaPage.closeAreaModalWindow();
    await areaTabPage.goToElementsTab();
    const arrayElAfterChangeAreaStatus = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of elementsData) {
      if (el.type !== config.elementTabTypes.area) {
        const array = arrayElAfterChangeAreaStatus.find((e: any) => e.type === el.type);
        const oldProgress = parseInt(el.statusAttribute);
        const newProgress = parseInt(array.statusAttribute);
        const oldStatusAttribute = parseInt(el.statusAttribute.replace(' %', ''));
        const newStatusAttribute = parseInt(array.statusProgress.replace(' %', ''));
        expect(oldProgress).toBeLessThan(newProgress);
        expect(oldStatusAttribute).toBeLessThan(newStatusAttribute);
        expect(newProgress).toBeLessThan(100);
        expect(newStatusAttribute).toBeLessThan(100);
      }
    }
  });

  test('Progress Increases After Deleting Incomplete Area  @T13d330a0 @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, page }) => {
    await page.goto(url);
    await createAreaPage.openEditRoomFormViaThreeDots(room);
    await createAreaPage.deleteArea(areaName, false);
    await createAreaPage.notificationCheck();
    await areaTabPage.goToElementsTab();
    const arrayElAfterDeleteArea = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of arrayElAfterDeleteArea) {
      if (el.type === config.elementTabTypes.area) {
        expect(el.status.toLowerCase()).toBe(config.done.toLowerCase());
        expect(el.statusProgress.trim()).toBe(status100);
      } else {
        expect(el.statusProgress.trim()).toBe(status100);
        expect(el.statusAttribute).toBe(progress100);
      }
    }
  });

  test('Custom Status Breaks 100% Room Completion @T31387017 @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, areaProgressPage, createCustomStatusPage, page }) => {
    await page.goto(url);
    await createCustomStatusPage.creatCustomStatus(newstatus);
    await createCustomStatusPage.checkEditStatus(newstatus);
    await areaProgressPage.findAreaInView('-1');
    await createAreaPage.changeStatusOnCustomStatus(newstatus);
    await createAreaPage.closeItemPopup();
    await areaTabPage.goToElementsTab();
    const arrayElAfterChangeAreaStatus = await areaTabPage.getAllItemsDataFromElementsTable();
    for (const el of arrayElAfterChangeAreaStatus) {
      if (el.type === config.elementTabTypes.area) {
        expect(el.status.toLowerCase()).toBe(newstatus.toLowerCase());
        expect(el.statusProgress).toBeNull();
      } else {
        const progress = parseInt(el.statusAttribute);
        const attribute = parseInt(el.statusAttribute.replace(' %', ''));
        expect(progress).toBeLessThan(100);
        expect(attribute).toBeLessThan(100);
      }
    }
  });

  test('Room Progress with No Areas  @T77aff12a0 @regression', async ({ elementsTabPage: areaTabPage, createAreaPage, page }) => {
    await page.goto(url);
    await createAreaPage.openEditRoomFormViaThreeDots(room);
    await createAreaPage.deleteArea(area, false);
    await createAreaPage.notificationCheck();
    await areaTabPage.goToElementsTab();
    const arrayElAfterDeleteArea = await areaTabPage.getAllItemsDataFromElementsTable();
    const roomElement = arrayElAfterDeleteArea.find((el: any) => el.type === config.elementTabTypes.room);
    expect(roomElement.statusProgress.trim()).toBe(status0);
    expect(roomElement.statusAttribute).toBe(progress0);
  });

  test('Unit Progress When Room Has No Areas @Te3105064 @regression', async ({ elementsTabPage: areaTabPage, createProjectPage, page }) => {
    await page.goto(url);
    await areaTabPage.goToElementsTab();
    const arrayElAfterDeleteArea = await areaTabPage.getAllItemsDataFromElementsTable();
    const unitElement = arrayElAfterDeleteArea.find((el: any) => el.type === config.elementTabTypes.unit);
    expect(unitElement.statusProgress.trim()).toBe(status0);
    expect(unitElement.statusAttribute).toBe(progress0);
    await createProjectPage.goToProjectsList();
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
  });
});
