import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class NotePage extends BasePage {
  readonly notes:                     Locator;
  private readonly columns:           Locator;
  private readonly noteTitles:        Locator;
  private readonly addNoteBtn:        Locator;
  private readonly noteNameInput:     Locator;
  private readonly noteDescInput:     Locator;
  private readonly noteDateInput:     Locator;
  private readonly noteSaveBtn:       Locator;
  private readonly noteCancelBtn:     Locator;
  private readonly noteThreeDotsBtn:  Locator;
  private readonly noteMenuItems:     Locator;
  private readonly confirmDeleteBtn:  Locator;
  private readonly noteCloseBtn:      Locator;
  private readonly validationErrors:  Locator;
  private readonly commentEditor:     Locator;
  private readonly commentSaveBtn:    Locator;
  private readonly commentItems:      Locator;
  private readonly commentTextEls:    Locator;
  private readonly fileInput:         Locator;
  private readonly noteFileInput:     Locator;
  private readonly fileTabLink:       Locator;
  private readonly fileListItems:     Locator;

  constructor(page: Page) {
    super(page);
    this.notes             = page.locator('app-note .note');
    this.columns           = page.locator('.cdk-drag.columns-drop-list');
    this.noteTitles        = page.locator('app-note .note .title');
    this.addNoteBtn        = page.locator('.btn-add-note').first();
    this.noteNameInput     = page.locator('#taskNameMobile').first();
    this.noteDescInput     = page.locator('#taskDescriptionMobile').first();
    this.noteDateInput     = page.locator('#taskDueDate').first();
    this.noteSaveBtn       = page.locator('#btnSubmitMobile').first();
    this.noteCancelBtn     = page.locator('.cancel-btn, #btnClose').first();
    this.noteThreeDotsBtn  = page.locator('app-note app-icon-button .btn').first();
    this.noteMenuItems     = page.locator('app-actions-menu .menu-content__item');
    this.confirmDeleteBtn  = page.locator('app-confirm-delete-dialog #btnDeleteTask').first();
    this.noteCloseBtn      = page.locator('#btnCloseMobile').first();
    this.validationErrors  = page.locator('.small-error-text-field, .validation-error, app-error-message');
    this.commentEditor     = page.locator('.ql-editor').first();
    this.commentSaveBtn    = page.locator('.btn-save-comment, #btnSaveComment').first();
    this.commentItems      = page.locator('.comment-item, .comments-items .ng-star-inserted');
    this.commentTextEls    = page.locator('.comments-list__comment-text p');
    this.fileInput         = page.locator('#fileInput').first();
    this.noteFileInput     = page.locator('input[type="file"]').first();
    this.fileTabLink       = page.getByText('Files', { exact: true }).first();
    this.fileListItems     = page.locator('.file-list__item, .fileName-with-timeLeft');
  }

  /**
   * Returns all note titles on the board.
   * Replaces Selenium checkNoteInColoeBoard().
   */
  async checkNoteInColorBoard(): Promise<string[]> {
    const titles = await this.noteTitles.all();
    return Promise.all(titles.map(async t => ((await t.getAttribute('title')) ?? (await t.innerText())).trim()));
  }

  /**
   * Checks whether a note is expired (has the failed-date CSS class).
   */
  async checkNoteIsExpired(noteTitle: string): Promise<boolean> {
    await this.notes.first().waitFor({ state: 'attached' });
    const allNotes = await this.notes.all();
    for (const note of allNotes) {
      const titleEl = note.locator('.title').first();
      const title = ((await titleEl.getAttribute('title')) ?? (await titleEl.innerText())).trim();
      if (title === noteTitle) {
        const dateEl = note.locator('.due-date').first();
        const cls = (await dateEl.getAttribute('class')) ?? '';
        return cls.includes('failed') || cls.includes('expired') || cls.includes('overdue');
      }
    }
    throw new Error(`Note not found: "${noteTitle}"`);
  }

  /**
   * Opens the add-note form, optionally scoped to a specific column.
   */
  async openNoteForm(column?: string): Promise<void> {
    if (!column) {
      await this.addNoteBtn.click();
    } else {
      const col = this.columns.filter({ hasText: column });
      await col.locator('.btn-add-note').first().click();
    }
    await this.page.locator('app-note-form .form-invite').waitFor({ state: 'visible' });
  }

  /**
   * Fills the note form fields.
   */
  async fillNote(options: { name?: string; description?: string; date?: string } = {}): Promise<void> {
    const { name, description, date } = options;
    await this.page.locator('app-note-form .form-invite').waitFor({ state: 'visible' });
    if (name) {
      await this.noteNameInput.fill(name);
    }
    if (description) {
      await this.noteDescInput.fill(description);
    }
    if (date) {
      await this.noteDateInput.fill(date);
    }
  }

  /** Saves or cancels the note form. */
  async saveOrCancelSaveNote(save = true): Promise<void> {
    if (save) {
      await this.noteSaveBtn.click();
    } else {
      await this.noteCancelBtn.click();
    }
  }

  /**
   * Creates a note. Selenium-compat signature.
   */
  async createNote(options: {
    column?: string;
    name?: string;
    description?: string;
    date?: string;
    save?: boolean;
    checkCreation?: boolean;
    notification?: boolean;
    columnTitle?: string;
    noteTitle?: string;
    noteText?: string;
  } = {}): Promise<void> {
    const {
      column,
      name,
      description,
      date,
      save = true,
      checkCreation = false,
      notification = true,
      columnTitle,
      noteTitle,
      noteText,
    } = options;

    let beforeNotes: string[] | undefined;
    if (checkCreation) {
      await this.page.waitForLoadState('networkidle');
      beforeNotes = await this.checkNoteInColorBoard();
      console.log(beforeNotes,"BEFORENOTES");
    }
    await this.openNoteForm(column ?? columnTitle);
    await this.fillNote({ name: name ?? noteTitle, description: description ?? noteText, date });
    if (save) {
      await this.saveOrCancelSaveNote(true);
    }
    if (notification) {
      await this.waitForSuccess();
    }
    if (checkCreation && beforeNotes !== undefined) {
      await this.checkNoteCreation(beforeNotes);
    }
  }

  /**
   * Verifies a note count increased by 1.
   */
  async checkNoteCreation(beforeNotes: string[]): Promise<void> {
    const afterNotes = await this.checkNoteInColorBoard();
    console.log(afterNotes, "afterNotes",beforeNotes,"beforenotes");
    
    expect(afterNotes.length - beforeNotes.length).toBe(1);
  }

  /** Verifies a note with the given title exists. */
  async checkNoteCreated(title: string): Promise<void> {
    await this.checkItemCreated(this.noteTitles, title);
  }

  /** Verifies a note was deleted. */
  async checkNoteDeleted(title: string): Promise<void> {
    await this.checkItemDeleted(this.noteTitles, title);
  }

  /**
   * Opens an existing note by clicking it.
   */
  async openExistNote(noteTitle: string): Promise<void> {
    await this.notes.first().waitFor({ state: 'attached' });
    const allNotes = await this.notes.all();
    for (const note of allNotes) {
      const titleEl = note.locator('.title').first();
      const title = ((await titleEl.getAttribute('title')) ?? (await titleEl.innerText())).trim();
      if (title === noteTitle) {
        await note.click();
        await this.page.locator('app-note-form .form-invite').waitFor({ state: 'visible' });
        return;
      }
    }
    throw new Error(`Note not found: "${noteTitle}"`);
  }

  /**
   * Deletes an existing note via its three-dots menu.
   * Replaces Selenium deleteExistNote().
   */
  async deleteExistNote(noteTitle: string): Promise<void> {
    await this.notes.first().waitFor({ state: 'attached' });
    const allNotes = await this.notes.all();
    for (const note of allNotes) {
      const titleEl = note.locator('.title').first();
      const title = ((await titleEl.getAttribute('title')) ?? (await titleEl.innerText())).trim();
      if (title === noteTitle) {
        await note.locator('app-icon-button .btn').first().click();
        await this.noteMenuItems.filter({ hasText: /delete/i }).click();
        await this.confirmDeleteBtn.waitFor({ state: 'visible' });
        await this.confirmDeleteBtn.click();
        return;
      }
    }
    throw new Error(`Note not found: "${noteTitle}"`);
  }

  /**
   * Alias for deleteExistNote — Playwright idiom name.
   */
  async deleteNote(noteTitle: string): Promise<void> {
    return this.deleteExistNote(noteTitle);
  }

  /**
   * Returns all notes visible in a column by its title.
   */
  async checkNoteInColumn(columnTitle: string, noteTitle: string): Promise<boolean> {
    const cols = this.page.locator('.cdk-drag.columns-drop-list');
    const allCols = await cols.all();
    for (const col of allCols) {
      const nameEl = col.locator('.column-name').first();
      const name = (await nameEl.innerText()).trim();
      if (name === columnTitle) {
        const colNotes = col.locator('app-note .note');
        const allColNotes = await colNotes.all();
        for (const cn of allColNotes) {
          const t = cn.locator('.title').first();
          const nt = ((await t.getAttribute('title')) ?? (await t.innerText())).trim();
          if (nt === noteTitle) return true;
        }
        return false;
      }
    }
    return false;
  }

  /** Returns count of notes. */
  async getNoteCount(): Promise<number> {
    return this.notes.count();
  }

  /** Returns all note title texts (from innerText, not title attr). */
  async getNoteTitles(): Promise<string[]> {
    return this.noteTitles.allInnerTexts();
  }

  /** Closes the note popup via the x button. */
  async closeNoteByCross(): Promise<void> {
    await this.noteCloseBtn.click();
    await this.page.locator('app-note-form .form-invite').waitFor({ state: 'detached' });
  }

  /**
   * Adds a comment to the currently open note.
   */
  async addCommentToNote(comment: string): Promise<void> {
    // await this.commentEditor.click();
    // await this.commentEditor.fill(comment);
    // await this.commentSaveBtn.click();
    await this.enterAndSaveComment(comment);
    // await this.waitForSuccess();
    await this.checkItemCreated(this.commentTextEls, comment);
  }

  /**
   * Adds a file to the comment area (optionally types a comment first).
   */
  async addFileToComment(comment?: string, notification = true, file = 'JavaScript.png'): Promise<void> {
    await this.commentEditor.click();
    if (comment) {
      await this.commentEditor.fill(comment);
    }
    await this.attachFile(this.fileInput, file);
    await this.commentSaveBtn.waitFor({ state: 'visible' });
    await this.commentSaveBtn.click();
    if (notification) await this.waitForSuccess();
  }

  /**
   * Mentions a user in a comment.
   */
  async addUserToNote(username: string): Promise<void> {
    await this.commentEditor.click();
    const mentionBtn = this.page.locator('.ql-formats').first();
    await mentionBtn.click();
    const mentionList = this.page.locator('#quill-mention-list');
    await mentionList.waitFor({ state: 'visible' });
    await mentionList.locator('li').filter({ hasText: username }).first().click();
    await this.commentSaveBtn.click();
    await this.waitForSuccess();
  }

  /**
   * Attaches a file directly to the note (outside comment).
   */
  async addFileToNote(notification = true, file = 'JavaScript.png'): Promise<void> {
    await this.attachFile(this.noteFileInput, file);
    if (notification) await this.waitForSuccess();
  }

  /**
   * Checks that a file attachment exists in the Files tab.
   */
  async checkAttachmentInNote(filename: string): Promise<void> {
    await this.fileTabLink.click();
    const items = this.page.locator('.fileName-with-timeLeft, .file-name');
    await items.first().waitFor({ state: 'visible' }).catch(() => null);
    const texts = await items.allInnerTexts();
    expect(texts.some(t => t.toLowerCase().includes(filename.toLowerCase()))).toBe(true);
  }

  /**
   * Deletes a comment from the note by its text.
   */
  async deleteNoteComment(commentText: string): Promise<void> {
    const allComments = await this.commentItems.all();
    for (const item of allComments) {
      const text = (await item.locator('p').first().innerText()).trim();
      if (text.toLowerCase().includes(commentText.toLowerCase())) {
        await item.locator('app-icon-button, .dots-btn').first().click();
        await this.page.locator('.menu-content__item').filter({ hasText: /delete/i }).click();
        await this.waitForSuccess();
        return;
      }
    }
  }

  /**
   * Deletes a file from the note's Files tab.
   */
  async deleteFileFromNote(file: string): Promise<void> {
    await this.fileTabLink.click();
    const items = this.page.locator('.file-list__item');
    const allItems = await items.all();
    for (const item of allItems) {
      const text = (await item.innerText()).toLowerCase();
      if (text.includes(file.toLowerCase())) {
        await item.locator('app-icon-button, .dots-btn').first().click();
        await this.page.locator('.menu-content__item').filter({ hasText: /delete/i }).click();
        await this.waitForSuccess();
        return;
      }
    }
  }

  /** Checks that the Files area tab is empty. */
  async checkFileAreaTabEmpty(): Promise<void> {
    const fileItems = this.page.locator('.file-list__item');
    await expect(fileItems).toHaveCount(0);
  }

  /**
   * Drags first note onto second (sequence change), scoped to this.notes.
   * Override accepts optional string or Locator; falls back to this.notes.
   */
  async sequenceChange(locatorOrCss: string | import('playwright').Locator = this.notes): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await super.sequenceChange(loc);
  }

  /**
   * Checks note sequence (just asserts at least 2 notes visible).
   * Override accepts optional string or Locator; falls back to this.notes.
   */
  async checkSequence(locatorOrCss: string | import('playwright').Locator = this.notes): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await super.checkSequence(loc);
  }
}
