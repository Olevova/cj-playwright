import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newProjectName   = config.randomDateFunc();
const newProjectNumber = config.randomDateFuncWithElementNumber(4);
const room             = 'Weights';
const newRoomName      = 'Empty';
const area1            = config.areaGenerator(0);
const area2            = config.areaGenerator(1);
const area3            = config.areaGenerator(2);

test.describe.serial('Project management tests @Sbae16311', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create a project with a 2 unit, a 2 room @Tb0c23f03 @regression', async ({ createProjectPage, createRoomPage, createUnitPage }) => {
    await createProjectPage.goto('/');
    await createProjectPage.createFullProject({
      user: config.superAdmin,
      projectName: newProjectName,
      projectNumber: newProjectNumber,
      unitName: config.newUnitName,
      roomName: room,
      areaCount: 3,
    });
    await createRoomPage.waitForSuccess();
    await createRoomPage.createRoom(null, newRoomName);
    await createRoomPage.checkRoomCreated(newRoomName);
    await createUnitPage.duplicateUnit(config.newUnitName);
  });

  test('Verify Visual and Functional Elements of "Area Weight Settings" Popup @T44462d93 @regression', async ({ page, createAreaPage, areaWeightSettingsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await expect(page.locator('.form-modal-title')).toHaveText(config.weightSettingsHeading());
    await expect(page.locator('#btnResetChangesConfirm')).toBeDisabled();
    await expect(page.locator('#btnInvite')).toBeDisabled();
    await expect(page.locator('#btnCancel')).toBeEnabled();
    await expect(page.locator('#btnClose')).toBeEnabled();
    await expect(page.locator('.area-weight-settings-text')).toHaveText(config.weightSettingsText1());
    await expect(page.locator('.info-room-text')).toHaveText(config.weightSettingsText2);
    await page.locator('#btnClose').click();
  });

  test('Verify Reset to Default Button @T6ee4465e @regression', async ({ page, createAreaPage, areaWeightSettingsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room,
      area: area1,
      weight: config.huge,
      reset: true,
    });
    const weightAfterReset = (await page.locator('app-custom-select .area-weight-option').innerText()).toLowerCase();
    expect(weightAfterReset).toBe(config.mediumWeight.toLowerCase());
    await page.locator('#btnClose').click();
  });

  test('Verify Behavior for Empty Room Selection @T62ae151f @regression', async ({ page, createAreaPage, areaWeightSettingsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({ room: newRoomName });
    await expect(page.locator('.no-areas-found-text')).toHaveText(config.noAreaFounText);
  });

  test('Test "Cancel" Button After Weight Changes @T9959489b @regression', async ({ page, createAreaPage, areaWeightSettingsPage }) => {
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: newProjectName, company: config.companyName });
    await createAreaPage.goToTab(config.view);
    const statusBefore = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room,
      area: area1,
      weight: config.huge,
    });
    await page.locator('#btnCancel').click();
    const statusAfter = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    expect(statusAfter).toBe(statusBefore);
  });

  test('Change Weight of a Single Area @T19fbdcb4 @regression', async ({ loginPage, createAreaPage, areaWeightSettingsPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA);
    await createAreaPage.openProject({ projectName: newProjectName });
    await createAreaPage.goToTab(config.view);
    const statusBefore = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room,
      area: area1,
      save: true,
      weight: config.huge,
    });
    const statusAfter = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    const statusAfterSecondUnit = await createAreaPage.getAreaWeightText(config.newUnitName + ' #2', room, area1, false);
    expect(statusAfter?.toLowerCase()).toBe(config.huge);
    expect(statusAfterSecondUnit?.toLowerCase()).toBe(config.huge);
    expect(statusAfter).not.toBe(statusBefore);
  });

  test('Change Weights for Multiple Areas @Tb3e61527 @regression', async ({ loginPage, createAreaPage, areaWeightSettingsPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA);
    await createAreaPage.openProject({ projectName: newProjectName });
    await createAreaPage.goToTab(config.view);
    const statusBeforeFirstArea  = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    const statusBeforeSecondArea = await createAreaPage.getAreaWeightText(config.newUnitName, room, area2);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room,
      area: area1,
      save: false,
      weight: config.small,
    });
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room: undefined,
      area: area2,
      save: true,
      weight: config.small,
      confirmSave: true,
    });
    const statusAfterFirstArea   = await createAreaPage.getAreaWeightText(config.newUnitName, room, area1);
    const statusAfterSecondArea  = await createAreaPage.getAreaWeightText(config.newUnitName, room, area2);
    const statusAfterSecondUnit  = await createAreaPage.getAreaWeightText(config.newUnitName + ' #2', room, area1, false);
    expect(statusAfterFirstArea?.toLowerCase()).toBe(config.small);
    expect(statusAfterSecondArea?.toLowerCase()).toBe(config.small);
    expect(statusAfterSecondUnit?.toLowerCase()).toBe(config.small);
    expect(statusAfterFirstArea).not.toBe(statusBeforeFirstArea);
    expect(statusAfterSecondArea).not.toBe(statusBeforeSecondArea);
  });

  test('Verify Cancel and Confirm Functionality in "Are You Sure?" Counter Popup @T7eb477ef @regression', async ({ page, loginPage, createAreaPage, areaWeightSettingsPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA);
    await createAreaPage.openProject({ projectName: newProjectName });
    await createAreaPage.goToTab(config.view);
    const statusBefore = await createAreaPage.getAreaWeightText(config.newUnitName, room, area3);
    await areaWeightSettingsPage.openAreaWeightSettings();
    await areaWeightSettingsPage.selectRoomAndChangeWeightInAreaWeightSettings({
      room,
      area: area3,
      save: true,
      weight: config.huge,
      confirmSave: false,
    });
    await page.locator('#btnCancelConfirm').click();
    await page.locator('#btnCancel').click();
    const statusAfter = await createAreaPage.getAreaWeightText(config.newUnitName, room, area3);
    const statusAfterSecondUnit = await createAreaPage.getAreaWeightText(config.newUnitName + ' #2', room, area3, false);
    expect(statusAfter).toBe(statusBefore);
    expect(statusAfterSecondUnit).toBe(statusBefore);
    expect(statusAfterSecondUnit?.toLowerCase()).toBe(config.medium);
  });

  test('Delete project with all possible entities @Te6b2713d @regression', async ({ createProjectPage }) => {
    await createProjectPage.goto('/');
    await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
    await createProjectPage.findProject(newProjectName);
    await createProjectPage.removeFoundProject(newProjectName);
  });
});
