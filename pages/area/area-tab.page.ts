import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';
import config from '../../utils/config';

export class ElementsTabPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;

  private readonly elementsTable: Locator;
  private readonly elementsTableRows: Locator;
  private readonly elementsTableIdCells: Locator;
  private readonly elementsTableNameCells: Locator;
  private readonly elementsLinkedTypeCells: Locator;

  // ── Area popup locators ───────────────────────────────────────────────────
  private readonly areaStatusBtn: Locator;
  private readonly areaStatusMenuItems: Locator;
  private readonly areaStatusDropdown: Locator;
  private readonly saveCommentBtn: Locator;
  private readonly commentItems: Locator;
  private readonly commentEditMenuOpen: Locator;
  private readonly commentEditMenu: Locator;
  private readonly commentEditBtn: Locator;
  private readonly commentDeleteBtn: Locator;
  private readonly filesContainerNg: Locator;
  private readonly filesContainerEmpty: Locator;
  private readonly fileListItems: Locator;
  private readonly fileNameEl: Locator;
  private readonly fileDeleteBtn: Locator;
  private readonly fileActivityItems: Locator;
  private readonly areaTabLinks: Locator;
  private readonly areaFileSectionOnPopup: Locator;
  private readonly areaCodeBreadcrumb: Locator;
  private readonly elementCodeBreadcrumb: Locator;
  private readonly areaDetailsPageHeader: Locator;
  private readonly linkIcon: Locator;
  private readonly linkIconSuccess: Locator;
  private readonly editCommentEditorInput: Locator;
  private readonly activeEditorWrapper: Locator;
  private readonly fileInputMobile: Locator;
  private readonly commentFileInput: Locator;
  private readonly goBackBtn: Locator;
  private readonly addedFilesNameList: Locator;
  private readonly commentEditorInput: Locator;

  constructor(page: Page) {
    super(page);
    this.table                    = new TableComponent(page);
    this.filter                   = new FilterComponent(page);
    this.elementsTable            = page.getByTestId('elements-table').or(page.locator('.elements-table'));
    this.elementsTableRows        = page.locator('tr[data-testid="element-row"], tr.data-table__row');
    this.elementsTableIdCells     = page.locator('td[data-testid="data-id"]');
    this.elementsTableNameCells   = page.locator('td[data-testid="data-name"]');
    this.elementsLinkedTypeCells  = page.locator('td[data-testid="data-linkedType"], .linked-type-cell');

    // Area popup
    this.areaStatusBtn           = page.locator('.area__status-btn');
    this.areaStatusMenuItems     = page.locator('.area__status-menu__item');
    this.areaStatusDropdown      = page.locator('.area__status-icon-dropdown');
    this.saveCommentBtn          = page.locator('.btn-save-comment');
    this.commentItems            = page.locator('.comments-list__item--inner');
    this.commentEditMenuOpen     = page.locator('#menuListEditCommentOpen');
    this.commentEditMenu         = page.locator('.editMenuList[editmenucommentopen]');
    this.commentEditBtn          = page.locator('#editUnitBtn');
    this.commentDeleteBtn        = page.locator('#deleteUnitBtn');
    this.filesContainerNg        = page.locator('.files-container .file-list__item');
    this.filesContainerEmpty     = page.locator('.files-container__empty, .no-files-placeholder');
    this.fileListItems           = page.locator('.file-list__item');
    this.fileNameEl              = page.locator('.fileName-with-timeLeft');
    this.fileDeleteBtn           = page.locator('.delete-file-btn');
    this.fileActivityItems       = page.locator('.file-item');
    this.areaTabLinks            = page.locator('.area-details-tabs-list__link');
    this.areaFileSectionOnPopup  = page.locator('app-add-files');
    this.areaCodeBreadcrumb      = page.locator('.area-details-way.area-code').first();
    this.elementCodeBreadcrumb   = page.locator('.element-details-way.element-code');
    this.areaDetailsPageHeader   = page.locator('app-area-details-page .go-back-btn-with-area-header-wrapper').first();
    this.linkIcon                = page.locator('.link-icon');
    this.linkIconSuccess           = page.locator('.link-icon-success');
    this.editCommentEditorInput    = page.locator('.ql-editor[contenteditable="true"]').nth(1);
    this.activeEditorWrapper       = page.locator('.editorWrapper[open="true"]');
    this.fileInputMobile           = page.locator('#fileInputMobile');
    this.commentFileInput          = page.locator('.toolbar-wrapper .input-file');
    this.goBackBtn                 = page.locator('.go-back-btn');
    this.addedFilesNameList        = page.locator('.app-area-add-files .fileName-with-timeLeft');
    this.commentEditorInput        = page.locator('.ql-editor').first();
  }

  /** Navigates to the Elements tab. */
  async goToElementsTab(): Promise<void> {
    await this.goToTab('Elements');
    await expect(this.elementsTable).toBeVisible();
  }

  /**
   * Returns the row element for a given area ID.
   */
  async getAreaRowById(id: string): Promise<Locator | null> {
    await expect(this.elementsTable).toBeVisible();
    await expect(this.elementsTableRows.first()).toBeVisible();
    const rows = await this.elementsTableRows.all();
    for (const row of rows) {
      const idText = (await row.locator('td[data-testid="data-id"]').innerText()).trim();
      if (idText === id) return row;
    }
    return null;
  }

  /**
   * Returns the linked type path text for a row identified by ID.
   */
  async getLinkedTypePathById(id: string): Promise<string> {
    const row = await this.getAreaRowById(id);
    if (!row) throw new Error(`Item with ID "${id}" not found`);
    const cell = row.locator('td[data-testid="data-linkedType"], .linked-type-cell');
    return ((await cell.innerText()).replace(/\s+/g, ' ').trim());
  }

  /**
   * Checks that a specific area by ID contains expected field values.
   */
  async checkIfItemInElementsTable(
    options: {
      type?: string | false;
      title?: string | false;
      floor?: string | false;
      unit?: string | false;
      room?: string | false;
      area?: string | false;
      status?: string | false;
      weight?: string | false;
      file?: boolean;
      comment?: boolean;
    } = {},
    id: string
  ): Promise<void> {
    const row = await this.getAreaRowById(id);
    if (!row) throw new Error(`Item with ID "${id}" not found`);

    const { title, type, floor, unit, room, area, status, weight, file, comment } = options;

    if (title) {
      await expect(row.locator('td[data-testid="data-name"]')).toHaveText(new RegExp(`^\\s*${title.trim()}\\s*$`, 'i'));
    }
    if (type) {
      await expect(row.locator('td[data-testid="data-type"]')).toContainText(type, { ignoreCase: true });
    }
    if (status) {
      await expect(row.locator('td[data-testid="data-status"]')).toContainText(status, { ignoreCase: true });
    }
    if (weight) {
      await expect(row.locator('td[data-testid="data-weight"]')).toHaveText(weight);
    }
    if (file) {
      await expect(row.locator('.element-meta-icon [iconName="attachment"]')).toHaveCount(1);
    }
    if (comment) {
      await expect(row.locator('.element-meta-icon [iconName="description"]')).toHaveCount(1);
    }
  }

  /**
   * Checks that a row element contains the expected text in a specific locator.
   */
  async checkItemInRow(rowLocator: Locator, cellSelector: string, expected: string): Promise<void> {
    await expect(rowLocator.locator(cellSelector)).toHaveText(new RegExp(`^\\s*${expected}\\s*$`, 'i'));
  }

  /**
   * Checks that a row element has a specific attribute.
   */
  async checkAttributeInRow(rowLocator: Locator, cellSelector: string, attrName: string): Promise<void> {
    await expect(rowLocator.locator(cellSelector)).toHaveAttribute(attrName, /.*/);
  }

  // ── Area status ───────────────────────────────────────────────────────────

  /** Asserts the area status button shows the expected text. */
  async checkAreaStatus(status: string): Promise<void> {
    const text = (await this.areaStatusBtn.innerText()).trim();
    expect(text.toLowerCase()).toBe(status.toLowerCase());
  }

  /** Clicks the status dropdown to open the status menu. */
  async clickAreaStatusDropdown(): Promise<void> {
    await this.areaStatusDropdown.click();
    await expect(this.areaStatusMenuItems.first()).toBeVisible();
  }


  /** Opens the edit menu of the first matching comment and changes its text. */
  async editCommentInPopUp(oldComment: string, newComment: string): Promise<void> {
    const allComments = await this.commentItems.all();
    for (const item of allComments) {
      const text = (await item.locator('p').innerText()).trim();
      if (text === oldComment) {
        await item.locator('#menuListEditCommentOpen').click();
        await expect(this.commentEditMenu).toBeVisible();
        await this.commentEditMenu.locator('#editUnitBtn').click();
        await this.editCommentEditorInput.fill(newComment);
        await this.activeEditorWrapper.locator('.btn-save-comment').click();
        return;
      }
    }
    throw new Error(`Comment "${oldComment}" not found`);
  }

  /** Deletes the comment matching the given text. */
  async deleteCommentFromPopUp(commentText: string): Promise<void> {
    await expect(this.commentItems.first()).toBeVisible();
    const allComments = await this.commentItems.all();
    for (const item of allComments) {
      const text = (await item.locator('p').innerText()).trim().toLowerCase();
      if (text === commentText.trim().toLowerCase()) {
        await item.locator('#menuListEditCommentOpen').click();
        await expect(this.commentEditMenu).toBeVisible();
        await this.commentEditMenu.locator('#deleteUnitBtn').click();
        return;
      }
    }
    throw new Error(`Comment "${commentText}" not found`);
  }

  // ── Files ─────────────────────────────────────────────────────────────────

  /** Deletes a file from the files tab by filename. */
  async deleteFileInPopUp(file: string): Promise<void> {
    await expect(this.filesContainerNg.first()).toBeVisible();
    const items = this.fileListItems;
    const allItems = await items.all();
    for (const item of allItems) {
      const name = (await item.locator('.fileName-with-timeLeft').innerText()).trim().toLowerCase();
      if (name === file.toLowerCase().trim()) {
        await item.locator('#menuListEditCommentOpen').click();
        await expect(this.commentEditMenu).toBeVisible();
        await this.commentEditMenu.locator('#deleteUnitBtn').click();
        return;
      }
    }
    throw new Error(`File "${file}" not found`);
  }

  /** Deletes a file from the Activity tab by filename. */
  async deleteFileInPopUpActivityTab(file: string): Promise<void> {
    await expect(this.fileActivityItems.first()).toBeVisible();
    const allItems = await this.fileActivityItems.all();
    for (const item of allItems) {
      const name = (await item.locator('.fileName-with-timeLeft').innerText()).trim().toLowerCase();
      if (name === file.toLowerCase().trim()) {
        await item.locator('.delete-file-btn').click();
        await this.waitForSuccess();
        return;
      }
    }
    throw new Error(`File "${file}" not found in activity tab`);
  }

  /** Checks that the Files tab shows the "no files" empty state. */
  async checkFileAreaTabEmpty(): Promise<void> {
    await expect(this.filesContainerEmpty).toContainText('No files have been added yet');
  }

  // ── Navigation inside popup ───────────────────────────────────────────────

  /** Clicks the "Files" tab inside the item popup. */
  async goToFilesTabInPopup(): Promise<void> {
    await this.areaTabLinks.filter({ hasText: /files/i }).click();
    await expect(this.areaFileSectionOnPopup).toBeVisible();
  }

  /** Clicks the "Activity" tab inside the item popup. */
  async goToActivityTabInPopup(): Promise<void> {
    await this.areaTabLinks.filter({ hasText: /activity/i }).click();
    await expect(this.areaFileSectionOnPopup).toBeVisible();
  }

  /**
   * Navigates from the item popup to the item details page by clicking the ID breadcrumb.
   * Supports both area and element popup variants.
   */
  async navigatToItemPageByIdInItemModal(): Promise<void> {
    const breadcrumb = (await this.areaCodeBreadcrumb.count()) > 0
      ? this.areaCodeBreadcrumb
      : this.elementCodeBreadcrumb;
    await expect(breadcrumb).toBeVisible();
    await breadcrumb.click();
  }

  /** Verifies that the item details page shows the expected ID in the header breadcrumb. */
  async checkItemPageById(id: string): Promise<void> {
    await this.page.waitForURL(new RegExp(id));
    await expect(this.areaDetailsPageHeader).toBeVisible();
    await expect(this.areaCodeBreadcrumb).toHaveText(id);
  }

  /** Clicks the link icon twice and verifies the success icon appears in between. */
  async checkLinkToggle(): Promise<void> {
    await this.linkIcon.first().waitFor({ state: 'visible' });
    await this.linkIcon.first().click();
    await this.linkIconSuccess.first().waitFor({ state: 'visible' });
    await this.linkIcon.first().waitFor({ state: 'visible' });
    await this.linkIcon.first().click();
  }

  // ── Elements tab helpers ──────────────────────────────────────────────────

  /**
   * Finds and returns the area ID from the elements table.
   * When `name` is given: returns the ID of the row whose name matches exactly.
   * When `name` is omitted: returns the ID of the first row that has a visible status button.
   * Throws if no matching row is found.
   */
  async getAreaInElementsTabByName(name?: string): Promise<string> {
    await expect(this.elementsTableRows.first()).toBeVisible();
    const rows = await this.elementsTableRows.all();

    if (name) {
      for (const row of rows) {
        const nameText = (await row.locator('td[data-testid="data-name"]').innerText()).trim();
        if (nameText === name) {
          return (await row.locator('td[data-testid="data-id"]').innerText()).trim();
        }
      }
      throw new Error(`Area with name "${name}" not found in elements table`);
    }

    // No name: return first row that has a status button
    for (const row of rows) {
      if (await row.locator('.area-status-btn').count() > 0) {
        return (await row.locator('td[data-testid="data-id"]').innerText()).trim();
      }
    }
    throw new Error('No area with a status button found in elements table');
  }

  /**
   * Navigates to the item detail page by clicking the ID cell.
   * When `id` is a string: opens the popup for that specific ID, then navigates to its page.
   * When `id` is `false`: finds the first row with a status button, clicks it to open the popup, then navigates.
   */
  async navigatToItemPageByClickIdOnElementsTab(id: string | false): Promise<void> {
    if (id) {
      await this.elementsTableIdCells
        .filter({ hasText: new RegExp(`^\\s*${id}\\s*$`) })
        .first()
        .click();
      await this.navigatToItemPageByIdInItemModal();
      await this.checkItemPageById(id);
    } else {
      await expect(this.elementsTableRows.first()).toBeVisible();
      const rows = await this.elementsTableRows.all();
      for (const row of rows) {
        if (await row.locator('.area-status-btn').count() > 0) {
          await row.locator('td[data-testid="data-id"]').click();
          await this.navigatToItemPageByIdInItemModal();
          const areaHeader    = this.page.locator('app-area-details-page .go-back-btn-with-area-header-wrapper');
          const elementHeader = this.page.locator('app-element-page .go-back-btn-with-element-header-wrapper');
          try {
            await areaHeader.waitFor({ state: 'visible', timeout: 5000 });
          } catch {
            await elementHeader.waitFor({ state: 'visible', timeout: 10000 });
          }
          return;
        }
      }
      throw new Error('No area with a status button found in elements table');
    }
  }

  /**
   * Clicks the back arrow on the area/element detail page.
   * If `id` is given: waits for the elements table and verifies the ID is still visible.
   * If `url` is given: asserts the page URL equals `url`.
   */
  async goBackByBackArrow(id: string | false = false, url: string | false = false): Promise<void> {
    await this.goBackBtn.click();
    if (url) {
      await expect(this.page).toHaveURL(url as string);
    }
    if (id) {
      await expect(
        this.elementsTableIdCells.filter({ hasText: new RegExp(`^\\s*${id}\\s*$`) })
      ).toHaveCount(1);
    }
  }

  /** Closes the area form modal (× button inside app-area-form). */
  /** Uploads a file as a general area attachment via #fileInputMobile. */
  async addFile(file: string, notification = true): Promise<void> {
    await this.attachFile(this.fileInputMobile, file);
    if (notification) await this.waitForSuccess();
  }

  /**
   * Attaches a file to the comment editor, optionally typing comment text and saving.
   * @param comment - Text to type into the comment editor, or `false` to skip typing.
   * @param file - File name to attach via the comment toolbar.
   * @param notification - Whether to click Save and wait for success notification.
   */
  async addFileToComment(comment: string | false, file: string, notification = true): Promise<void> {
    await this.commentEditorInput.click();
    if (comment) {
      await this.commentEditorInput.fill(comment);
    }
    await this.attachFile(this.commentFileInput, file);
    if (notification) {
      await expect(this.saveCommentBtn).toBeVisible();
      await this.saveCommentBtn.click();
      await this.waitForSuccess();
    }
  }

  /**
   * Checks whether a specific file name is visible in the area file list.
   * @param file - File name to look for.
   * @param locatorCss - CSS selector for the file name elements (default: `.app-area-add-files .fileName-with-timeLeft`).
   * @returns `true` if the file is found, `false` otherwise.
   */
  async checkAddedFile(file: string, locatorCss = '.app-area-add-files .fileName-with-timeLeft'): Promise<boolean> {
    const items = this.page.locator(locatorCss);
    const count = await items.count();
    for (let i = 0; i < count; i++) {
      const text = (await items.nth(i).innerText()).trim().toLowerCase();
      if (text === file.toLowerCase().trim()) return true;
    }
    return false;
  }

  /** Edits a comment and waits for the success notification. Alias for editCommentInPopUp + waitForSuccess. */
  async editComment(oldComment: string, newComment: string, notification = true): Promise<void> {
    await this.editCommentInPopUp(oldComment, newComment);
    if (notification) await this.waitForSuccess();
  }

  /** Deletes a comment and waits for the success notification. Alias for deleteCommentFromPopUp + waitForSuccess. */
  async deleteComment(commentText: string, notification = true): Promise<void> {
    await this.deleteCommentFromPopUp(commentText);
    if (notification) await this.waitForSuccess();
  }

  /** Wrapper alias for deleteFileInPopUp + waitForSuccess. */
  async deleteFile(file: string, notification = true): Promise<void> {
    await this.deleteFileInPopUp(file);
    if (notification) await this.waitForSuccess();
  }

  /**
   * Attaches a series of files to the comment editor (without saving).
   * Used to verify the "too many attachments" error message.
   */
  async addingCertainNumberOfFilesToComments(iterations = 5): Promise<void> {
    for (let i = 0; i < iterations; i++) {
      const fileForAttach = i % 2 === 0 ? config.attachmentFileDoc : config.attachmentFilePhoto;
      if (i > 4) {
        await this.addFileToComment('comments', fileForAttach, true);
      } else {
        await this.addFileToComment(false, fileForAttach, false);
      }
    }
  }
}
