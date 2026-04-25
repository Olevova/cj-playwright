import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const roomName = config.apiRoom;

test.describe('Project area tests @S87f1d663', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Rooms Position on Project Progress tab @T4015eeb0 @regression', async ({ page, createAreaPage }) => {
    // Record initial room order in Project Progress
    await createAreaPage.waitListDate(page.locator('.room'), 2);
    const roomsBefore = await page.locator('.room').allInnerTexts();
    // Move the target room right by clicking its right-arrow position button
    const roomRow = page.locator('.room').filter({ hasText: new RegExp(`^\\s*${roomName}\\s*$`) });
    await roomRow.locator('.area-arrow-icon-wrapper-right').click();
    await createAreaPage.waitForSuccess();
    const roomsAfter = await page.locator('.room').allInnerTexts();
    expect(roomsBefore).not.toEqual(roomsAfter);
    // Move back to original position
    await roomRow.locator('.area-arrow-icon-wrapper-left').click();
    await createAreaPage.waitForSuccess();
    const roomsRestored = await page.locator('.room').allInnerTexts();
    expect(roomsRestored).toEqual(roomsBefore);
  });

  test('Save Rooms Position in Project Progress when added a new room @T99a4edbd @regression', async ({ page, createAreaPage, createRoomPage }) => {
    await createAreaPage.waitListDate(page.locator('.room'), 2);
    const roomsBefore = await page.locator('.room').allInnerTexts();
    const roomRow = page.locator('.room').filter({ hasText: new RegExp(`^\\s*${roomName}\\s*$`) });
    await roomRow.locator('.area-arrow-icon-wrapper-right').click();
    await createAreaPage.waitForSuccess();
    await createAreaPage.goToTab(config.view);
    await createRoomPage.createRoom(null, config.newRoomName);
    await createRoomPage.checkRoomCreated(config.newRoomName);
    await createAreaPage.goToTab(config.projectProgress);
    await createAreaPage.waitListDate(page.locator('.room'), 2);
    const roomsAfterNewRoom = await page.locator('.room').allInnerTexts();
    // Original room should still be at changed position (position preserved after adding new room)
    const originalIdx = roomsBefore.findIndex(r => r.trim() === roomName);
    const changedIdx  = roomsAfterNewRoom.findIndex(r => r.trim() === roomName);
    expect(changedIdx).not.toBe(originalIdx);
    // Restore position and delete temp room
    await roomRow.locator('.area-arrow-icon-wrapper-left').click();
    await createAreaPage.waitForSuccess();
    await createAreaPage.goToTab(config.view);
    await createRoomPage.deleteRoom(config.newRoomName);
    await createRoomPage.checkRoomDeleted(config.newRoomName);
  });
});
