import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Color Board, @S38b4b39a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const editNote = config.randomDateFunc();
  const editDescription = config.randomDateFuncWithElementNumber(802);
  const firstComment = config.randomDateFunc();
  const moveNoteDescription = 'move';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Admin Create a New Color Board and Column @regression', async ({ colorBoardPage: colorBoard, columnPage: column }) => {
    await colorBoard.goToCreateColorBoardForm();
    await colorBoard.fillColorBoardTitle({ title: config.noteColorBoard, notification: true });
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await column.openCreateColumnInput();
    await column.fillColumn(config.column);
    await column.notificationCheck();
    await column.openCreateColumnInput();
    await column.fillColumn(config.column2);
    await column.notificationCheck();
  });

  test('Admin Can Create a Note with Validation @Td69a5894 @regression', async ({ colorBoardPage: colorBoard, columnPage: column, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    const startNoteNumber = await note.checkNoteInColorBoard();
    console.log(startNoteNumber,"STARTNOTE");
    
    await note.createNote({
      column: config.column2,
      name: '',
      description: editDescription,
      checkCreation: false,
      notification: false,
    });
    await column.checkValidationOfColumnOrNote();
    const descriptionLenght = await column.checkLenghtOfInputValue(config.locators?.noteDescriptionArea);
    expect(descriptionLenght).toBe(800);
    await note.fillNote({ name: config.note, date: config.noteFailedDate });
    await note.saveOrCancelSaveNote(true);
    await note.notificationCheck();
    await note.checkNoteCreation(startNoteNumber);
    const failedDateCheck = await note.checkNoteIsExpired(config.note);
    expect(failedDateCheck).toBe(true);
  });

  test('Admin Creates, Moves, and Edits a Note @T17e3f31a @regression', async ({ colorBoardPage: colorBoard, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.createNote({
      column: config.column,
      name: config.noteRightDate,
      date: config.noteFutureDate,
      description: config.descriptionNote,
      checkCreation: true,
      notification: true,
    });
    const DateCheck = await note.checkNoteIsExpired(config.noteRightDate);
    expect(DateCheck).toBe(false);
    await note.sequenceChange(config.locators?.noteNote);
    const res = await note.checkNoteInColumn(config.column2, config.noteRightDate);
    expect(res).toBe(true);
    await note.openExistNote(config.noteRightDate);
    await note.fillNote({ description: moveNoteDescription });
    await note.clickElement(config.locators?.baseSubmitBtnCss);
    await note.notificationCheck();
  });

  test('Admin Can Add Comments to the Note @T4d804dff @regression', async ({ colorBoardPage: colorBoard, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.openExistNote(config.note);
    await note.addCommentToNote(firstComment);
    await note.addFileToComment('Second');
    await note.addUserToNote(config.userAdminName);
    await note.addFileToNote();
    await note.closeNoteByCross();
  });

  test('Admin Can Add Attachments to the Note @Tdc4ab24b @regression', async ({ colorBoardPage: colorBoard, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.openExistNote(config.noteRightDate);
    await note.addFileToNote();
    await note.addFileToNote(true, config.attachmentFileDoc);
    await note.checkAttachmentInNote(config.attachmentFilePhoto);
    await note.checkAttachmentInNote(config.attachmentFileDoc);
    await note.closeNoteByCross();
  });

  test('Admin Can Edit a Note with Attachments and Comments @T4f0438a8 @regression', async ({ colorBoardPage: colorBoard, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.openExistNote(config.note);
    await note.fillNote({ name: editNote, description: config.descriptionNote, date: config.noteFutureDate });
    await note.deleteNoteComment(firstComment);
    await note.deleteNoteComment('@Vova CA test1');
    await note.deleteFileFromNote(config.attachmentFilePhoto);
    await note.checkFileAreaTabEmpty();
    await note.clickElement(config.locators?.baseSubmitBtnCss);
    await note.notificationCheck();
    const DateCheck = await note.checkNoteIsExpired(config.noteRightDate);
    expect(DateCheck).toBe(false);
    const allNote = await note.checkNoteInColorBoard();
    expect(allNote.includes(editNote)).toBe(true);
  });

  test('Admin Can Delete Any Note from Any Board @Td71e6433 @regression', async ({ colorBoardPage: colorBoard, notePage: note }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.goToExistColorBoard(config.noteColorBoard);
    await note.checkNoteInColorBoard();
    await note.deleteExistNote(config.noteRightDate);
    await note.notificationCheck();
    const allNoteAfterNextDelete = await note.checkNoteInColorBoard();
    expect(allNoteAfterNextDelete.includes(config.noteRightDate)).toBe(false);
  });

  test('Admin can Delete a Color Board @Ta674b10c @regression', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard();
    await colorBoard.deleteColorBoard(config.noteColorBoard);
    await colorBoard.notificationCheck();
    await colorBoard.checkColorBoardDeleted(config.noteColorBoard);
  });
});
