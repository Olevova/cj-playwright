import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('My Tasks filters @Secbc2483', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test('Selecting Project Task activates correct hierarchy @T6ba1152b @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Selecting Project Task activates correct hierarchy');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isTypeSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Type');
      expect(isTypeSelectorDisabled, 'Type selector should be disabled before any filter is applied').toBe(true);

      await createTaskPage.filterTasks({ formClose: false, project: config.projectNameMain, closeFilter: false });

      const isTypeSelectorEnabled = await createTaskPage.waitForSelectorDisabledState('Select Type', false);
      const isMemberSelectorExist = await createTaskPage.checkFilterSelectorExists('Select Member', 2000);

      expect(isMemberSelectorExist, 'Member selector should be unavailable after applying project filter').toBe(false);
      expect(isTypeSelectorEnabled, 'Type selector should be enabled after applying project filter').toBe(true);

      await createTaskPage.filter.clearAllFilters();
      await createTaskPage.waitListDate('tr.data-table__row td[data-testid="data-name"] .task-name', 1);
      await createTaskPage.filter.openFilterPanel();

      await createTaskPage.filterTasks({ project: config.projectNameMain, type: config.projectTask, closeFilter: false });

      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member');
      expect(isMemberSelectorDisabled, 'Member selector should be enabled after applying project and type filter').toBe(false);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Selecting Floor Task activates correct hierarchy @T4c1ebb22 @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Selecting Floor Task activates correct hierarchy');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isFloorSelectorExistBefore = await createTaskPage.checkFilterSelectorExists('Select Floor', 2000);
      expect(isFloorSelectorExistBefore, 'Floor selector should be unavailable').toBe(false);

      await createTaskPage.filterTasks({ formClose: false, project: config.projectNameMain, type: config.floorTask, closeFilter: false });

      const isFloorSelectorExist = await createTaskPage.checkFilterSelectorExists('Select Floor');
      const isFloorSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Floor');
      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member');

      expect(isFloorSelectorExist, 'Floor selector should be visible').toBe(true);
      expect(isFloorSelectorDisabled, 'Floor selector should be enabled').toBe(false);
      expect(isMemberSelectorDisabled, 'Member selector should be enabled').toBe(false);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Selecting Unit Task activates correct hierarchy @T5bfc90ae @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Selecting Unit Task activates correct hierarchy');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isUnitSelectorExistBefore = await createTaskPage.checkFilterSelectorExists('Select Unit', 2000);
      expect(isUnitSelectorExistBefore, 'Unit selector should be unavailable').toBe(false);

      await createTaskPage.filterTasks({ formClose: false, project: config.projectNameMain, type: config.unitTask, closeFilter: false });

      const isUnitSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Unit');
      const isFloorSelectorExist   = await createTaskPage.checkFilterSelectorExists('Select Floor');
      const isFloorSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Floor', false);
      const isUnitSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Unit', false);
      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member', false);

      expect(isUnitSelectorExist, 'Unit selector should be visible').toBe(true);
      expect(isFloorSelectorExist, 'Floor selector should be visible').toBe(true);
      expect(isFloorSelectorDisabled, 'Floor selector should be enabled').toBe(false);
      expect(isUnitSelectorDisabled, 'Unit selector should be disabled').toBe(true);
      expect(isMemberSelectorDisabled, 'Member selector should be enabled').toBe(false);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Selecting Room Task activates correct hierarchy @T0cda6083 @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Selecting Room Task activates correct hierarchy');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isRoomSelectorExistBefore = await createTaskPage.checkFilterSelectorExists('Select Room', 2000);
      expect(isRoomSelectorExistBefore, 'Room selector should be unavailable').toBe(false);

      await createTaskPage.filterTasks({ formClose: false, project: config.projectNameMain, type: config.roomTask, closeFilter: false });

      const isRoomSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Room');
      const isRoomSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Room');
      const isUnitSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Unit');
      const isUnitSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Unit');
      const isFloorSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Floor');
      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member');

      expect(isFloorSelectorDisabled, 'Floor selector should be enabled').toBe(false);
      expect(isMemberSelectorDisabled, 'Member selector should be enabled').toBe(false);
      expect(isRoomSelectorExist, 'Room selector should be visible').toBe(true);
      expect(isRoomSelectorDisabled, 'Room selector should be disabled').toBe(true);
      expect(isUnitSelectorExist, 'Unit selector should be visible').toBe(true);
      expect(isUnitSelectorDisabled, 'Unit selector should be disabled').toBe(true);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Selecting Area Task activates correct hierarchy @Tf96a6127 @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Selecting Area Task activates correct hierarchy');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isAreaSelectorExistBefore = await createTaskPage.checkFilterSelectorExists('Select Area', 2000);
      expect(isAreaSelectorExistBefore, 'Area selector should be unavailable').toBe(false);

      await createTaskPage.filterTasks({ formClose: false, project: config.projectNameMain, type: config.areaTask, closeFilter: false });

      const isAreaSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Area');
      const isAreaSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Area');
      const isRoomSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Room');
      const isRoomSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Room');
      const isUnitSelectorExist    = await createTaskPage.checkFilterSelectorExists('Select Unit');
      const isUnitSelectorDisabled  = await createTaskPage.checkSelectorIsDisabled('Select Unit');
      const isFloorSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Floor');
      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member');

      expect(isFloorSelectorDisabled, 'Floor selector should be enabled').toBe(false);
      expect(isMemberSelectorDisabled, 'Member selector should be enabled').toBe(false);
      expect(isAreaSelectorExist, 'Area selector should be visible').toBe(true);
      expect(isAreaSelectorDisabled, 'Area selector should be enabled').toBe(true);
      expect(isRoomSelectorExist, 'Room selector should be visible').toBe(true);
      expect(isRoomSelectorDisabled, 'Room selector should be enabled').toBe(true);
      expect(isUnitSelectorExist, 'Unit selector should be visible').toBe(true);
      expect(isUnitSelectorDisabled, 'Unit selector should be enabled').toBe(true);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Changing Task Type clears and resets dependent filters (Area to Room) @T406ffb1b @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Changing Task Type clears and resets dependent filters (Area to Room)');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      const isAreaSelectorExistBefore = await createTaskPage.checkFilterSelectorExists('Select Area', 2000);
      expect(isAreaSelectorExistBefore, 'Area selector should be unavailable').toBe(false);

      await createTaskPage.filterTasks({
        formClose: false,
        project: config.projectNameMain,
        member: config.userAdminName,
        type: config.areaTask,
        floor: config.floor1,
        unit: config.apiUnit,
        room: config.apiRoom,
        closeFilter: false,
      });

      const isAreaSelectorExist = await createTaskPage.checkFilterSelectorExists('Select Area');
      const isAreaSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Area');
      expect(isAreaSelectorExist, 'Area selector should be visible').toBe(true);
      expect(isAreaSelectorDisabled, 'Area selector should be enabled').toBe(false);

      await createTaskPage.filterTasks({ formClose: false, type: config.roomTask, closeFilter: false });

      const floorText  = await createTaskPage.returnSelectorText('Select Floor', 1000);
      const unitText   = await createTaskPage.returnSelectorText('Select Unit', 1000);
      const roomText   = await createTaskPage.returnSelectorText('Select Room', 1000);
      const memberText = await createTaskPage.returnSelectorText('Select Member', 1000);

      expect(floorText).toBe(config.floor1);
      expect(unitText).toBe(config.apiUnit);
      expect(roomText).toBe(config.apiRoom);
      expect(memberText).toBe(config.userAdminName);

      const isAreaSelectorExistAfter = await createTaskPage.checkFilterSelectorExists('Select Area');
      expect(isAreaSelectorExistAfter, 'Area selector should be invisible').toBe(false);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Changing Task Type clears and resets dependent filters (Room to Project) @Tb34b6b5e @regression', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Changing Task Type clears and resets dependent filters (Room to Project)');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      await createTaskPage.filterTasks({
        formClose: false,
        project: config.projectNameMain,
        member: config.userAdminName,
        type: config.roomTask,
        floor: config.floor1,
        unit: config.apiUnit,
        room: config.apiRoom,
        closeFilter: false,
      });

      await createTaskPage.filterTasks({ formClose: false, type: config.projectTask, closeFilter: false });

      await createTaskPage.filter.waitForFilterSelectorDisappear('Select Room', 2000);

      const isRoomSelectorExist  = await createTaskPage.checkFilterSelectorExists('Select Room', 2000);
      const isUnitSelectorExist  = await createTaskPage.checkFilterSelectorExists('Select Unit', 100);
      const isFloorSelectorExist = await createTaskPage.checkFilterSelectorExists('Select Floor', 100);
      const isAreaSelectorExist  = await createTaskPage.checkFilterSelectorExists('Select Area', 100);
      const isMemberSelectorDisabled = await createTaskPage.checkSelectorIsDisabled('Select Member', 100);
      const memberText = await createTaskPage.returnSelectorText('Select Member', 1000);

      expect(isMemberSelectorDisabled, 'Member selector should be enabled').toBe(false);
      expect(memberText, `Member selector should be ${config.userAdminName} after changing type filter to project`).toBe(config.userAdminName);
      expect(
        [isRoomSelectorExist, isUnitSelectorExist, isFloorSelectorExist, isAreaSelectorExist].every(i => i === false),
        'One or more of the dependent selectors is visible'
      ).toBe(true);

      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
