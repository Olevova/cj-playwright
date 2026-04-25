import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newRoomName = 'testPercentRoom';
const newAreaName = 'testPercentArea';

test.describe.serial('Area status ans weight tests @Sc6ecacd5', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectStatus, company: config.companyName });
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Project Progress(%) changes when New room with Area added and later deleted @Tce924f87 @regression', async ({ createAreaPage, createRoomPage, areaProgressPage }) => {
    await createAreaPage.goToTab(config.view);
    const startProgress = await areaProgressPage.getProjectProgress();
    await createRoomPage.createRoom(null, newRoomName);
    await createRoomPage.checkRoomCreated(newRoomName);
    await createAreaPage.openEditRoomFormViaThreeDots(newRoomName);
    await createAreaPage.addAreaInRoomWithoutCreatingTemplate(newAreaName);
    await createAreaPage.checkCreateArea(newRoomName, newAreaName);
    const progressAfterAdd = await areaProgressPage.getProjectProgress();
    expect(progressAfterAdd).toBeLessThan(startProgress);
    await createRoomPage.deleteRoom(newRoomName);
    await createRoomPage.checkRoomDeleted(newRoomName);
    const progressAfterDelete = await areaProgressPage.getProjectProgress();
    expect(progressAfterDelete).toBeGreaterThan(progressAfterAdd);
  });

  test('Change area status in view tab and check Project Progress(%) @T5224f8bf', async ({ createAreaPage, areaProgressPage }) => {
    const startProgress = await areaProgressPage.getProjectProgress();
    await createAreaPage.goToTab(config.view);
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await createAreaPage.goto(await createAreaPage.getCurrentUrl());
    const progressAfterInProgress = await areaProgressPage.getProjectProgress();
    expect(progressAfterInProgress).toBe(startProgress);
    await areaProgressPage.findAreaInView(config.indexStatusInArea.InProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await createAreaPage.closeAreaModalWindow();
    const progressAfter50 = await areaProgressPage.getProjectProgress();
    expect(progressAfter50).toBeGreaterThan(startProgress);
    await areaProgressPage.findAreaInView(config.indexStatusInArea.InProgress);
    await createAreaPage.changeAreaStatus(config.done);
    await createAreaPage.closeAreaModalWindow();
    const progressAfterDone = await areaProgressPage.getProjectProgress();
    expect(progressAfterDone).toBeGreaterThan(progressAfter50);
    await areaProgressPage.findAreaInView(config.indexStatusInArea.Done);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await createAreaPage.closeAreaModalWindow();
    const progressAfterBackToInProgress = await areaProgressPage.getProjectProgress();
    expect(progressAfterBackToInProgress).toBe(progressAfter50);
    await areaProgressPage.findAreaInView(config.indexStatusInArea.InProgress);
    await createAreaPage.changeAreaStatus(config.toDo);
    await createAreaPage.closeAreaModalWindow();
    const progressAfterToDo = await areaProgressPage.getProjectProgress();
    expect(progressAfterToDo).toBeLessThan(startProgress);
  });
});
