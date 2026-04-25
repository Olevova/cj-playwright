import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Color Board, @S38b4b39a', () => {
  const urlPartForCheck = 'color-boards';
  const tableColorBoardsLink = 'See All Color Boards';
  const firstNote = config.randomDateFunc();
  const description = config.randomDateFunc();

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Super Admin Create a fully completed Color Board', async ({ loginPage, colorBoardPage: colorBoard, columnPage: column, notePage: note, inviteUserPage: ibviteUser }) => {
    await loginPage.userLogIn(config.email, config.password, config.urlhomePageForCheck);

    await colorBoard.goToCreateColorBoardForm(config.superAdmin, config.companyName);
    await colorBoard.fillColorBoardTitle({ title: config.noteColorBoard, notification: true });
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await column.openCreateColumnInput();
    await column.fillColumn(config.column);
    await column.notificationCheck();
    await column.openCreateColumnInput();
    await column.fillColumn(config.column2);
    await column.notificationCheck();
    await note.createNote({ column: config.column2, name: firstNote, description: description, checkCreation: false, notification: true });
    await note.createNote({ column: config.column, name: config.noteRightDate, date: config.noteFutureDate, description: description, checkCreation: true, notification: true });
    await colorBoard.goToTab(config.users);
    await ibviteUser.addExistingUser(config.userUserViewerName, config.projectRoleViewer);
  });

  test('Viewer has access the "Settings" tab on the board @T55b32213', async ({ loginPage, colorBoardPage: colorBoard }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await colorBoard.clickElement(config.locators?.baseSettingsTabId);
    const editBtn = await colorBoard.checkMissingElement(config.locators?.baseSettingsWrapperBtnEdit);
    const deleteBtn = await colorBoard.checkMissingElement(config.locators?.colorBoardDeleteBtn);
    expect(deleteBtn).toBe(true);
    expect(editBtn).toBe(true);
  });

  test('Viewer cannot access the "Users" tabs on the board @T31bbb018', async ({ loginPage, colorBoardPage: colorBoard }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    const userTab = await colorBoard.checkMissingElement(config.locators?.colorBoardUsersTab);
    expect(userTab).toBe(true);
  });

  test('Viewer Has View-Only Mode on the Board @T1670f05f', async ({ loginPage, colorBoardPage: colorBoard }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    const missingAddColumnBtn = await colorBoard.checkMissingElement(config.locators?.columnAddColumn);
    const missingAddNoteBtn = await colorBoard.checkMissingElement(config.locators?.noteBtnAddNote);
    const missingThreeDotsBtn = await colorBoard.checkMissingElement(config.locators?.columnThreeDotsMenu);
    expect(missingAddColumnBtn).toBe(true);
    expect(missingAddNoteBtn).toBe(true);
    expect(missingThreeDotsBtn).toBe(true);
  });

  test('Viewer cannot perform Rearranging actions on the board @T58c52cd1', async ({ loginPage, colorBoardPage: colorBoard, notePage: note }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await colorBoard.sequenceChange(config.locators?.columnColumnWithNote);
    const rearengeColumn = await colorBoard.checkSequence(config.locators?.columnColumnWithNote).catch(() => null);
    await note.sequenceChange(config.locators?.noteNote);
    const rearengeNote = await note.checkSequence(config.locators?.noteNote).catch(() => null);
    expect(rearengeColumn).toBeNull();
    expect(rearengeNote).toBeNull();
  });

  test('Viewer Can Open a Note in View-Only Mode @T2088d7ab', async ({ loginPage, colorBoardPage: colorBoard, notePage: note }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.openExistNote(config.noteRightDate);
    const missingSaveBtn = await colorBoard.checkMissingElement(config.locators?.baseSubmitBtnCss);
    const missingAddFileBtn = await colorBoard.checkMissingElement(config.locators?.areaAddFilesFieldBoxText);
    const missingCommentArea = await colorBoard.checkMissingElement(config.locators?.areaEditor);
    expect(missingSaveBtn).toBe(true);
    expect(missingAddFileBtn).toBe(true);
    expect(missingCommentArea).toBe(true);
    await note.closeNoteByCross();
  });

  test('Viewer. List of Color Boards. Navigation and "See All Color Boards" Button @T8e78dad7', async ({ loginPage, colorBoardPage: colorBoard, dashboardPartPage: dashBoardPart }) => {
    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, config.mainCompanyPage);

    await dashBoardPart.openElementInDashboardTable({ id: false, tableLocator: config.locators?.dashColorBoardtableActivityTableId });
    await dashBoardPart.checkUrlContainText(urlPartForCheck, 2000);
    await dashBoardPart.goToDashboard(config.projectRoleViewer);
    await dashBoardPart.openElementInDashboardTable({ itemName: false, tableLocator: config.locators?.dashColorBoardtableActivityTableId });
    await dashBoardPart.checkUrlContainText(urlPartForCheck, 2000);
    await dashBoardPart.goToDashboard(config.projectRoleViewer);
    await dashBoardPart.findAndClickOnLinkInTheList(tableColorBoardsLink, config.locators?.dashTableLink);
    await dashBoardPart.checkUrlContainText(urlPartForCheck, 2000);
  });

  test('Admin Can Delete a Board from Settings', async ({ loginPage, colorBoardPage: colorBoard }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, config.mainCompanyPage);

    await colorBoard.goToColorBoard(config.userAdminName);
    await colorBoard.deleteColorBoard(config.noteColorBoard);
    await colorBoard.notificationCheck();
    await colorBoard.checkColorBoardDeleted(config.noteColorBoard);
  });
});
