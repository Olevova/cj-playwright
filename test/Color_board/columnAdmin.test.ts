import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Color Board, @S38b4b39a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const secondColumn = config.randomDateFunc();
  const thirdColumn = config.randomDateFunc();
  const firstNote = config.randomDateFunc();
  const secondNote = config.randomDateFunc();
  const thirdNote = config.randomDateFunc();
  const noteForEdit = config.randomDateFunc();

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Admin Can Create a Column on a Board + Name Validation @Tace2654c @regression', async ({ colorBoardPage, columnPage }) => {
    await colorBoardPage.goToCreateColorBoardForm();
    await colorBoardPage.fillColorBoardTitle({ title: config.newColorBoardName, notification: true });
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await columnPage.openCreateColumnInput();
    await columnPage.fillColumn('');
    await columnPage.checkValidationOfColumnOrNote();
    const selectColor = await columnPage.selectColor(config.colorColumnGreen);
    await columnPage.fillColumn(config.column);
    await columnPage.notificationCheck();
    const color = await columnPage.checkCreateColumn(config.column, true);
    expect(selectColor).toBe(color);
    const columnWithoutSelectColor = await columnPage.createColumn(secondColumn, true);
    expect(columnWithoutSelectColor).toBe(config.defaultColumnColor);
  });

  test('Admin Can Create a Column and Close the Form Without saving @Tfd313540 @regression', async ({ colorBoardPage, columnPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await columnPage.openCreateColumnInput();
    await columnPage.fillColumn(thirdColumn, false, true);
    const res = await columnPage.checkCreateColumn(thirdColumn).catch(() => null);
    expect(res).toBeNull();
  });

  test('Admin Can Edit a Column on a Board @T6152f64d @regression', async ({ colorBoardPage, columnPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    const colorAfterEdit = await columnPage.editColumn(config.column, config.columnEdit, true, false, 8);
    await columnPage.notificationCheck();
    const colorChecking = await columnPage.checkCreateColumn(config.columnEdit, true);
    expect(colorAfterEdit).toBe(colorChecking);
  });

  test('Admin Can Reorder and Rename a Column @T452bee30 @regression', async ({ colorBoardPage, columnPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await colorBoardPage.sequenceChange(colorBoardPage.columns);
    await colorBoardPage.checkSequence(colorBoardPage.columns);
    await colorBoardPage.waitForSuccess();
    await columnPage.findAndDoubleClickColumn(config.columnEdit);
    await columnPage.fillColumn(thirdColumn);
    await columnPage.notificationCheck();
    await colorBoardPage.sequenceChange(colorBoardPage.columns);
    await colorBoardPage.checkSequence(colorBoardPage.columns);
  });

  test('Admin Creates, Reorder in the own column, Edit, and Save Notes @T481d6292 @regression', async ({ colorBoardPage, notePage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await notePage.createNote({ column: thirdColumn, name: firstNote });
    await notePage.createNote({ column: thirdColumn, name: secondNote, checkCreation: true, notification: true });
    await notePage.createNote({ column: thirdColumn, name: thirdNote, checkCreation: true, notification: true });
    await notePage.sequenceChange( notePage.notes );
    await notePage.checkSequence(notePage.notes);
    await notePage.openExistNote(secondNote);
    await notePage.fillNote({ name: noteForEdit, description: config.descriptionNote, date: config.noteFutureDate });
    await notePage.clickElement('#btnSubmit');
    await notePage.notificationCheck();
    const allNote = await notePage.checkNoteInColorBoard();
    expect(allNote.includes(noteForEdit)).toBe(true);
  });

  test('Admin Can Delete a Column on a Board @Td15db135 @regression', async ({ colorBoardPage, columnPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await columnPage.deleteColumn(thirdColumn);
    await columnPage.checkDeleteColumn(thirdColumn);
  });

  test('Admin can Delete a Color Board @Ta674b10c @regression', async ({ colorBoardPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.newColorBoardName);
    await colorBoardPage.deleteColorBoard(config.newColorBoardName);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.checkColorBoardDeleted(config.newColorBoardName);
  });
});
