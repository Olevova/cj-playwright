import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { ColorBoardPage } from '../../pages/color-board/color-board.page';

test.describe('Color Board, @S38b4b39a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const defaultBoardName = 'Color Board 1';
  const titleMinLenght = '1';

  // Clean up any boards left over from a previous failed run
  // test.beforeAll(async ({ browser }) => {
  //   const baseURL = process.env.BASE_URL || 'https://dev-frontend.colorjob.terenbro.com';
  //   const context = await browser.newContext({ storageState: 'auth-storage/ca.json', baseURL });
  //   const page = await context.newPage();
  //   const cb = new ColorBoardPage(page);
  //   await page.goto('/');
  //   await cb.goToColorBoard();
  //   // await cb.deleteColorBoardIfExists(config.newColorBoardName);
  //   // await cb.deleteColorBoardIfExists(config.editColorBoard);
  //   await context.close();
  // });

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Admin can Create a New Color Board + Name Validation @Tb9b7fbce @regression', async ({ colorBoardPage }) => {
    await colorBoardPage.goToCreateColorBoardForm();
    await colorBoardPage.fillColorBoardTitle({ title: defaultBoardName });
    await colorBoardPage.checkValidationOfColorBoard({ name: true, number: false });
    await colorBoardPage.cancelColorBoardCreation();
    await colorBoardPage.openCreateColorBoardPopUp();
    await colorBoardPage.fillColorBoardTitle({ title: titleMinLenght });
    await colorBoardPage.checkValidationOfColorBoard({ number: 1 });
    await colorBoardPage.cancelColorBoardCreation();
    await colorBoardPage.openCreateColorBoardPopUp();
    await colorBoardPage.fillColorBoardTitle({ title: '' });
    await colorBoardPage.checkValidationOfColorBoard({ number: 1 });
    await colorBoardPage.cancelColorBoardCreation();
    await colorBoardPage.openCreateColorBoardPopUp();
    await colorBoardPage.fillColorBoardTitle({ title: config.newColorBoardName, notification: true });
    await colorBoardPage.checkColorBoardCreated(config.newColorBoardName);
  });

  test('Admin can Edit a Color Board from boards list + Name Validation @Tdb2d7393 @regression', async ({ colorBoardPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.openExistColorBoardPopUp(config.newColorBoardName, false);
    await colorBoardPage.editAndSaveColorBoard(' ');
    await colorBoardPage.checkValidationOfColorBoard({ number: 1 });
    await colorBoardPage.editAndSaveColorBoard(config.editColorBoard);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.checkColorBoardCreated(config.editColorBoard);
  });

  test('Admin. List of Color Boards. Navigation and "See All Color Boards" Button @Tf07ef86a @regression', async ({ colorBoardPage, dashboardPartPage }) => {
    await colorBoardPage.goToColorBoardFromDashBoardTable();
    await colorBoardPage.checkColorBoardPage();
    await dashboardPartPage.goToDashboard(config.userAdminName);
    await dashboardPartPage.clickOnFirstElInTableViaId(config.dashboardTables.colorboard, true, false);
    await colorBoardPage.checkColorBoardPage();
  });

  test('Admin Cannot Remove an Admin from a Board @Tc36dfdab @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.assertDeleteNotAvailableForUser(config.userAdminName);
  });

  test('Admin Adds Existing Manager to the board @T667001a7 @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.addExistingUser(config.userUserManagerName, config.projectRoleManager);
  });

  test('Admin Adds Existing Member to the board @Te930c8fc @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.addExistingUser(config.userUserMemberName, config.projectRoleMember);
  });

  test('Admin Adds Existing Viewer to the board @T3fddc3d1 @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.addExistingUser(config.taskTestUser, config.projectRoleViewer);
  });

  test('Admin Can Use the Filtering, Searching functions in the Users tab @Tb6252e2c @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    const adminId = await inviteUserPage.returnUserId(config.emailCA);
    await inviteUserPage.filterUserProjectOrBoard(config.systemRoleAdmin);
    await inviteUserPage.chekUserFilterProjectOrBoard(config.systemRoleAdmin);
    await inviteUserPage.clearFilterFormByIcon();
    await inviteUserPage.filterUserProjectOrBoard(config.systemRoleUser, config.projectRoleMember);
    await inviteUserPage.chekUserFilterProjectOrBoard(config.systemRoleUser, config.projectRoleMember);
    await inviteUserPage.clearFilterFormByIcon();
    await inviteUserPage.searchingUserByNameOrIdOrEmail({ name: config.userUserMemberName });
    await inviteUserPage.searchingUserByNameOrIdOrEmail({ email: config.emailCA });
    await inviteUserPage.searchingUserByNameOrIdOrEmail({ id: adminId });
  });

  test('Admin Can Use the Sorting, and Exporting functions in the Users tab @Tae73b6c5 @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    const sortByIdMax = await inviteUserPage.sortItems(true, false, '.table-users__id-title .table-sort-icon-btn', '.user-id-wrapper-column');
    expect(sortByIdMax).toBe(true);
    const sortByNameMax = await inviteUserPage.sortItems(true, false, '.table-users__name-title .table-sort-icon-btn', '.user-name-wrapper');
    expect(sortByNameMax).toBe(true);
    const sortBySystemRoleMax = await inviteUserPage.sortItems(true, false, '.table-users__role-title .table-sort-icon-btn', '.item-info-list li:nth-child(3)');
    expect(sortBySystemRoleMax).toBe(true);
    const sortByBoardRoleMax = await inviteUserPage.sortItems(true, false, '.table-users__header-row li:nth-child(4) .table-sort-icon-btn', '.item-info-list li:nth-child(4)');
    expect(sortByBoardRoleMax).toBe(true);
    const sortByBoardRoleMin = await inviteUserPage.sortItems(false, false, '.table-users__header-row li:nth-child(4) .table-sort-icon-btn', '.item-info-list li:nth-child(4)');
    expect(sortByBoardRoleMin).toBe(true);
    const itemIdAfterSorting = await colorBoardPage.returnArrayOfItems('.user-id-wrapper-column');
    const itemIdArrayExport = await colorBoardPage.exportFile('users', 'Users');
    expect(JSON.stringify(itemIdAfterSorting)).toBe(JSON.stringify(itemIdArrayExport));
  });

  test('Admin can Remove Users with Manager, Member, Viewer roles from a board @T049ee64d @regression', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.editColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.removeUserFromProject(config.userUserManagerName);
    await inviteUserPage.checkIfUserRemove(config.emailManager, false);
    await inviteUserPage.removeUserFromProject(config.userUserMemberName);
    await inviteUserPage.checkIfUserRemove(config.emailMember, false);
    await inviteUserPage.removeUserFromProject(config.taskTestUser);
    await inviteUserPage.checkIfUserRemove(config.taskTestUserEmail, false);
  });

  test('Admin can Delete a Color Board @Ta674b10c @regression', async ({ colorBoardPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.deleteColorBoard(config.editColorBoard);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.checkColorBoardDeleted(config.editColorBoard);
  });

  test('Admin Can Edit/Delete a Board from Settings @T2fb4621c @regression', async ({ colorBoardPage }) => {
    await colorBoardPage.goToCreateColorBoardForm();
    await colorBoardPage.fillColorBoardTitle({ title: config.newColorBoardName, notification: true });
    await colorBoardPage.checkColorBoardCreated(config.newColorBoardName);
    await colorBoardPage.openExistColorBoardPopUp(config.newColorBoardName);
    await colorBoardPage.editAndSaveColorBoard(config.editColorBoard);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.deleteColorBoard(config.editColorBoard);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.checkColorBoardDeleted(config.editColorBoard);
  });
});
