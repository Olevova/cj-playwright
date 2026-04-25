import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area Page @S669640f9', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test.beforeEach(async ({ page, createAreaPage, elementsTabPage: areaTabPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await areaTabPage.openProject({ projectName: config.projectNameAdmin });
    // Reset the shared test area to "To Do" so every test starts with clean state.
    await createAreaPage.openAreaPopUpInBuilderTab(
      config.apiUnit,
      config.templateBedroom1,
      config.apiRoom
    );
    await createAreaPage.changeAreaStatus(config.toDo);
    await createAreaPage.closeAreaModalWindow();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify Black Arrow Navigation Functionality @T413ec3e0', async ({
    createAreaPage, elementsTabPage: areaTabPage, itemPopupPage, activityTabPage, dashboardPartPage, page,
  }) => {
    await createAreaPage.openAreaPopUpInBuilderTab(
      config.apiUnit,
      config.templateBedroom1,
      config.apiRoom
    );
    await createAreaPage.changeAreaStatus(config.inProgress);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await activityTabPage.goToActivityTab();
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await activityTabPage.clickElementInActivityTab(id);
    await areaTabPage.checkItemPageById(id);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    await dashboardPartPage.goToDashboard();
    const urlForCheckDashboardTab = await activityTabPage.getCurrentUrl();
    await dashboardPartPage.openElementInDashboardTable({ id: id, table: 'activity' });
    await areaTabPage.checkItemPageById(id);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckDashboardTab);
  });

  test('Verify Status Update "To Do" to "Done" @Td0b17033', async ({
    createAreaPage, elementsTabPage: areaTabPage, areaProgressPage, areaHistoryPage, activityTabPage, itemPopupPage, page,
  }) => {
    await createAreaPage.openAreaPopUpInBuilderTab(
      config.apiUnit,
      config.templateBedroom1,
      config.apiRoom
    );
    // Area is now at "To Do" (reset by beforeEach). Read baseline progress.
    const startProjectProgress = await areaProgressPage.getProjectProgress();
    await createAreaPage.changeAreaStatus(config.done);
    const id = await createAreaPage.getAreaIdInAreaPopUp(true);
    await activityTabPage.goToActivityTab();
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await activityTabPage.clickElementInActivityTab(id);
    await areaTabPage.checkItemPageById(id);
    await areaHistoryPage.checkHistory(config.toDo);
    const areaTabProjectProgress = await areaProgressPage.getProjectProgress();
    // Cleanup before assertions so subsequent tests find a clean "To Do" area.
    await createAreaPage.changeAreaStatus(config.toDo);
    await areaHistoryPage.checkHistory(config.done);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    const builderTabProjectProgressAfterChange = await areaProgressPage.getProjectProgress();
    expect(areaTabProjectProgress).toBeGreaterThan(startProjectProgress);
    expect(builderTabProjectProgressAfterChange).toBe(startProjectProgress);
  });

  test('Verify Status "In Progress" and 50% Progress @T128c6e8f', async ({
    createAreaPage, elementsTabPage: areaTabPage, areaProgressPage, areaHistoryPage, activityTabPage, itemPopupPage, page,
  }) => {
    await createAreaPage.goToTab(config.projectProgress);
    const startProjectProgress = await areaProgressPage.getProjectProgress();
    await areaProgressPage.findAreaInTable();
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await areaTabPage.navigatToItemPageByIdInItemModal();
    await areaHistoryPage.checkHistory('0');
    const areaTabProjectProgress = await areaProgressPage.getProjectProgress();
    await createAreaPage.changeAreaStatus(config.toDo);
    await areaHistoryPage.checkHistory(config.inProgress);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    const builderTabProjectProgressAfterChange = await areaProgressPage.getProjectProgress();
    expect(areaTabProjectProgress).toBeGreaterThan(startProjectProgress);
    expect(builderTabProjectProgressAfterChange).toBe(startProjectProgress);
  });

  test('Verify Weight "High" and Progress from To Do to 50% @T2beb8e42', async ({
    createAreaPage, elementsTabPage: areaTabPage, areaProgressPage, areaHistoryPage, activityTabPage, weightChangePage, itemPopupPage, page,
  }) => {
    await createAreaPage.goToTab(config.projectProgress);
    const startProjectProgress = await areaProgressPage.getProjectProgress();
    await areaProgressPage.findAreaInTable();
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await areaTabPage.navigatToItemPageByIdInItemModal();
    await areaHistoryPage.checkHistory('0');
    const areaTabProjectProgress = await areaProgressPage.getProjectProgress();
    expect(areaTabProjectProgress).toBeGreaterThan(startProjectProgress);
    await weightChangePage.findeWeightAndChangeIt(config.huge);
    await areaHistoryPage.checkHistory(false, config.medium);
    const areaTabProjectProgressAfterWeightChange = await areaProgressPage.getProjectProgress();
    expect(areaTabProjectProgressAfterWeightChange).toBeGreaterThan(areaTabProjectProgress);
    await createAreaPage.changeAreaStatus(config.toDo);
    await weightChangePage.findeWeightAndChangeIt(config.medium);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    await createAreaPage.closeAreaModalWindow();
  });

  test('Verify Changes in Area Reflect on Project Progress Tab @Tf2fed07c', async ({
    createAreaPage, elementsTabPage: areaTabPage, areaProgressPage, activityTabPage, weightChangePage, itemPopupPage, page,
  }) => {
    await createAreaPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await areaTabPage.navigatToItemPageByIdInItemModal();
    const areaStartProgress = await areaProgressPage.getProjectProgress();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick(true);
    await weightChangePage.findeWeightAndChangeIt(config.huge);
    const areaPageAfterWeightAndStatusChanging = await areaProgressPage.getProjectProgress();
    // Navigate back first so project progress tab reflects current changed state.
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    const areaProgressAfterChanging = await areaProgressPage.getProjectProgress();
    expect(areaProgressAfterChanging).toBeGreaterThan(areaStartProgress);
    expect(areaProgressAfterChanging).toBe(areaPageAfterWeightAndStatusChanging);
    // Cleanup from mini-modal (open after goBackByBackArrow).
    await createAreaPage.changeAreaStatus(config.toDo);
    await weightChangePage.findeWeightAndChangeIt(config.medium);
    await createAreaPage.closeAreaModalWindow();
  });

  test('Verify Changes in Area Reflect on Builder Tab @Te8cad9ac', async ({
    createAreaPage, elementsTabPage: areaTabPage, areaProgressPage, activityTabPage, weightChangePage, itemPopupPage, page,
  }) => {
    await createAreaPage.openAreaPopUpInBuilderTab(
      config.apiUnit,
      config.templateBedroom1,
      config.apiRoom
    );
    const urlForCheckActivityTab = await activityTabPage.getCurrentUrl();
    await areaTabPage.navigatToItemPageByIdInItemModal();
    const areaStartProgress = await areaProgressPage.getProjectProgress();
    await createAreaPage.changeAreaStatus(config.done);
    await weightChangePage.findeWeightAndChangeIt(config.huge);
    await itemPopupPage.goBackByBackArrow(false, urlForCheckActivityTab);
    const areaProgressAfterChanging = await areaProgressPage.getProjectProgress();
    expect(areaProgressAfterChanging).toBeGreaterThan(areaStartProgress);
    // await page.waitForTimeout(1000);
    await createAreaPage.changeAreaStatus(config.toDo);
    await weightChangePage.findeWeightAndChangeIt(config.medium);
    await createAreaPage.closeAreaModalWindow();
  });
});
