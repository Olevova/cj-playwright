import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area Design Settings @S2b9ad950', () => {
  test.use({ storageState: 'auth-storage/ca.json' });


  test.beforeEach(async ({ page, areaDesignSettingsPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await areaDesignSettingsPage.goto('/');
    await areaDesignSettingsPage.openProject({ projectName: config.projectDone });
    await areaDesignSettingsPage.goToTab(config.projectProgress);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });


  test('Verify Default Display Settings in Project Progress for Area Design @Tccea69ed', async ({ areaDesignSettingsPage, areaProgressPage }) => {
  
    await areaDesignSettingsPage.enableAllDisabledSwitchers();

    const settingsArray = await areaDesignSettingsPage.getDesignSettingsSwitchers();
    console.log(settingsArray, "array");
    
    expect(areaDesignSettingsPage.checkSwitcherOn(settingsArray)).toBe(true);

    await areaDesignSettingsPage.closeDesignSettingsPopUp();

    const popup = await areaProgressPage.hoverOnElementAndWaitPopup();
    console.log(popup, 'popup');
    
    await expect(popup!).toBeVisible();
    await expect(areaDesignSettingsPage.percentageEl).toBeVisible();
  });

  test('Verify Display Control via Design Settings Switchers in Project Progress @T4089dbb1', async ({ areaDesignSettingsPage, areaProgressPage }) => {
 
    await areaDesignSettingsPage.enableAllDisabledSwitchers();

    const color = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    await areaDesignSettingsPage.toggleSwitchersInDesignSettingsMenu({ targetState: false, save: true });

    const colorAfterOff = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    expect(colorAfterOff).toBe(color);

    const popupAfterOff = await areaProgressPage.hoverOnElementAndWaitPopup();
    expect(popupAfterOff).toBeNull();
    await expect(areaDesignSettingsPage.percentageEl).toBeHidden();

    await areaDesignSettingsPage.toggleSwitchersInDesignSettingsMenu({ targetState: true, save: true });

    const colorAfterOn = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    expect(colorAfterOn).toBe(colorAfterOff);

    const popupAfterOn = await areaProgressPage.hoverOnElementAndWaitPopup();
    await expect(popupAfterOn!).toBeVisible();
    await expect(areaDesignSettingsPage.percentageEl).toBeVisible();
  });

  test('Verify Independent Design Settings for Each Project @Tde50ca63', async ({ areaDesignSettingsPage, areaProgressPage }) => {
    // beforeEach already opened projectDone and navigated to projectProgress

    // ── projectDone: enable all settings, verify popup appears ───────────
    await areaDesignSettingsPage.enableAllDisabledSwitchers();

    const popupInProjectDone = await areaProgressPage.hoverOnElementAndWaitPopup();
    console.log(popupInProjectDone, 'popupInProjectDone');
    
    await expect(popupInProjectDone!).toBeVisible();
    await expect(areaDesignSettingsPage.percentageEl).toBeVisible();

    // ── Switch to projectStatus ───────────────────────────────────────────
    await areaDesignSettingsPage.openProject({ projectName: config.projectStatus });
    await areaDesignSettingsPage.goToTab(config.projectProgress);

    // ── projectStatus: color unchanged when settings turned off ──────────
    const color = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    await areaDesignSettingsPage.toggleSwitchersInDesignSettingsMenu({ targetState: false, save: true });

    const colorAfterOff = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    expect(colorAfterOff).toBe(color);

    // ── projectStatus: popup does NOT appear (independent from projectDone) ──
    const popupInProjectStatus = await areaProgressPage.hoverOnElementAndWaitPopup();
    expect(popupInProjectStatus).toBeNull();
    await expect(areaDesignSettingsPage.percentageEl).toBeHidden();
  });

  test('Verify User-Specific Design Settings in the Same Project @Tb203e879', async ({ loginPage, areaDesignSettingsPage, areaProgressPage }) => {
    await areaDesignSettingsPage.enableAllDisabledSwitchers();
    await areaDesignSettingsPage.toggleSwitchersInDesignSettingsMenu({ targetState: false, save: true });

    const colorForAdmin = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    const popupForAdmin = await areaProgressPage.hoverOnElementAndWaitPopup();
    expect(popupForAdmin).toBeNull();
    await expect(areaDesignSettingsPage.percentageEl).toBeHidden();

    await loginPage.userLogIn(config.emailManager, config.passwordManager);
    await areaDesignSettingsPage.openProject({ projectName: config.projectStatus });
    await areaDesignSettingsPage.goToTab(config.projectProgress);
    await areaDesignSettingsPage.enableAllDisabledSwitchers();

    const colorForManager = await areaProgressPage.checkColorOfFirstElInProjectProgress();
    expect(colorForManager).toBe(colorForAdmin);

    const popupForManager = await areaProgressPage.hoverOnElementAndWaitPopup();
    await expect(popupForManager!).toBeVisible();
    await expect(areaDesignSettingsPage.percentageEl).toBeVisible();
  });
});
