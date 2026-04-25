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
  private readonly elementsTypeIcons: Locator;
  private readonly elementsLinkedTypeComponents: Locator;

  // ── Area popup locators ───────────────────────────────────────────────────
  private readonly areaStatusBtn: Locator;
  private readonly areaStatusMenuItems: Locator;
  private readonly areaStatusDropdown: Locator;
  public readonly commentEditor: Locator;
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
  private readonly areaLinkIcon: Locator;
  private readonly editCommentEditorInput: Locator;
  private readonly activeEditorWrapper: Locator;
  private readonly fileInputMobile: Locator;
  private readonly commentFileInput: Locator;
  private readonly goBackBtn: Locator;
  private readonly addedFilesNameList: Locator;
  readonly         commentEditorInput: Locator;
  readonly saveCommentBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.table                    = new TableComponent(page);
    this.filter                   = new FilterComponent(page);
    this.elementsTable            = page.getByTestId('elements-table').or(page.locator('.elements-table'));
    this.elementsTableRows        = page.locator('tr.data-table__row');
    this.elementsTableIdCells     = page.locator('td[data-testid="data-publicId"]');
    this.elementsTableNameCells   = page.locator('td[data-testid="data-name"]');
    this.elementsLinkedTypeCells          = page.locator('td[data-testid="data-linkedType"], .linked-type-cell');
    this.elementsTypeIcons                = page.locator('tr.data-table__row .task-type-icon-wrapper');
    this.elementsLinkedTypeComponents     = page.locator('app-linked-element-type');

    // Area popup
    this.areaStatusBtn           = page.locator('.area__status-btn');
    this.areaStatusMenuItems     = page.locator('.area__status-menu__item');
    this.areaStatusDropdown      = page.locator('.area__status-icon-dropdown');
    this.commentEditor           = page.locator('.ql-editor.ql-blank');
    this.saveCommentBtn          = page.locator('.btn-save-comment');
    this.commentItems            = page.locator('.comments-list__item--inner');
    this.commentEditMenuOpen     = page.locator('#menuListEditCommentOpen');
    this.commentEditMenu         = page.locator('.editMenuList[editmenucommentopen]');
    this.commentEditBtn          = page.locator('#editUnitBtn');
    this.commentDeleteBtn        = page.locator('#deleteUnitBtn');
    this.filesContainerNg        = page.locator('.files-container .ng-star-inserted');
    this.filesContainerEmpty     = page.locator('.files-container__empty, .no-files-placeholder');
    this.fileListItems           = page.locator('.files-container .comments-items>.ng-star-inserted');
    this.fileNameEl              = page.locator('.fileName-with-timeLeft');
    this.fileDeleteBtn           = page.locator('.delete-file-btn');
    this.fileActivityItems       = page.locator('.file-item');
    this.areaTabLinks            = page.locator('.area-details-tabs-list__link');
    this.areaFileSectionOnPopup  = page.locator('app-add-files');
    this.areaCodeBreadcrumb      = page.locator('.area-details-way.area-code').first();
    this.elementCodeBreadcrumb   = page.locator('.element-details-way.element-code');
    this.areaDetailsPageHeader   = page.locator('app-area-details-page .go-back-btn-with-area-header-wrapper').first();
    this.linkIcon                = page.locator('.link-icon');
    this.linkIconSuccess         = page.locator('.link-icon-success');
    this.areaLinkIcon            = page.locator('.go-back-btn-with-area-header-wrapper .link-icon');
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
      const idText = (await row.locator('td[data-testid="data-publicId"]').innerText()).trim();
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
      await expect(row.locator('.area-weight-cell use')).toHaveAttribute('href', new RegExp(`-${weight}$`, 'i'));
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

  // ── Comments ──────────────────────────────────────────────────────────────

  /** Types a comment and saves it. */
  async enterAndSaveComment(comment: string): Promise<void> {
    await this.commentEditor.click();
    await this.commentEditor.fill(comment);
    await expect(this.saveCommentBtn).toBeVisible();
    await this.saveCommentBtn.click();
    await expect(this.saveCommentBtn).toBeHidden();
    await this.waitForSuccess();
  }

  /** Opens the edit menu of the first matching comment and changes its text. */
  async editCommentInPopUp(oldComment: string, newComment: string): Promise<void> {
    const allComments = await this.commentItems.all();
    for (const item of allComments) {
      const text = (await item.locator('p').first().innerText()).trim();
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
      const text = (await item.locator('p').first().innerText()).trim().toLowerCase();
      if (text === commentText.trim().toLowerCase()) {
        await item.locator('#menuListEditCommentOpen').click();
        await expect(this.commentEditMenu).toBeVisible();
        await this.commentEditMenu.locator('#deleteUnitBtn').click();
        return;
      }
    }
    throw new Error(`Comment "${commentText}" not found`);
  }

  // ── Comments cleanup ──────────────────────────────────────────────────────

  /**
   * Deletes all comments on the current detail page.
   * No-op if there are no comments. Used to restore clean state after a failed run.
   */
  async deleteAllCommentsOnPage(): Promise<void> {
    let items = await this.commentItems.all();
    while (items.length > 0) {
      const item = items[0];
      await item.locator('#menuListEditCommentOpen').click();
      await expect(this.commentEditMenu).toBeVisible();
      await this.commentEditMenu.locator('#deleteUnitBtn').click();
      await this.waitForSuccess();
      items = await this.commentItems.all();
    }
  }

  // ── Files ─────────────────────────────────────────────────────────────────

  /**
   * Deletes all files present on the detail page's Files tab.
   * No-op if there are no files. Used to restore clean state after a failed run.
   */
  async deleteAllFilesOnPage(): Promise<void> {
    let items = await this.fileListItems.all();
    while (items.length > 0) {
      const item = items[0];
      await item.locator('#menuListEditCommentOpen').click();
      await expect(this.commentEditMenu).toBeVisible();
      await this.commentEditMenu.locator('#deleteUnitBtn').click();
      await this.waitForSuccess();
      items = await this.fileListItems.all();
    }
  }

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

  /** Clicks the "Files" tab inside the item popup/detail page. */
  async goToFilesTabInPopup(): Promise<void> {
    await this.areaTabLinks.filter({ hasText: /files/i }).click();
    await expect(this.page.locator('app-files-tab')).toBeVisible();
  }

  /** Clicks the "Activity" tab inside the item popup. */
  async goToActivityTabInPopup(): Promise<void> {
    await this.areaTabLinks.filter({ hasText: /activity/i }).click();
    await expect(this.areaFileSectionOnPopup).toBeVisible();
  }

  /**
   * Navigates from the item popup to the item details page by clicking the ID breadcrumb.
   * Supports both area (.area-details-way.area-code) and element (.element-details-way.element-code)
   * popup variants — waits for whichever appears first.
   */
  async navigatToItemPageByIdInItemModal(): Promise<void> {
    const breadcrumb = this.page
      .locator('.area-details-way.area-code, .element-details-way.element-code')
      .first();
    await expect(breadcrumb).toBeVisible();
    await breadcrumb.click();
  }

  /** Verifies that the item details page shows the expected ID in the header breadcrumb. */
  async checkItemPageById(id: string): Promise<void> {
    await this.page.waitForURL(new RegExp(id));
    await expect(this.areaDetailsPageHeader).toBeVisible();
    await expect(this.areaCodeBreadcrumb).toHaveText(id);
  }

  /** Copies the area URL to the clipboard by clicking the link icon in the area header. */
  async copyAreaLink(): Promise<void> {
    await this.areaLinkIcon.first().click();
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
          return (await row.locator('td[data-testid="data-publicId"]').innerText()).trim();
        }
      }
      throw new Error(`Area with name "${name}" not found in elements table`);
    }

    for (const row of rows) {
      if (await row.locator('.area-status-btn').count() > 0) {
        return (await row.locator('td[data-testid="data-publicId"]').innerText()).trim();
      }
    }
    throw new Error('No area with a status button found in elements table');
  }

  /**
   * Navigates to the item detail page by clicking the ID cell.
   * When `id` is a string: opens the popup for that specific ID then navigates to its page.
   * When `id` is `false`: finds the first row with a status button, clicks it to open the
   * popup, then navigates to the detail page.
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
          await row.locator('td[data-testid="data-publicId"]').click();
          await this.navigatToItemPageByIdInItemModal();
          await this.goBackBtn.waitFor({ state: 'visible', timeout: 10000 });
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
    await this.attachFile(this.commentFileInput.first(), file);
    if (notification) {
      await expect(this.saveCommentBtn).toBeVisible();
      await this.saveCommentBtn.click();
      await this.waitForSuccess();
    }
  }

  /**
   * Returns true if the given file name is visible anywhere in the current file list.
   * Checks `.fileName-with-timeLeft` elements — the file name labels in the Files tab.
   * Use after `goToFilesTabInPopup()` to verify a file was added or removed.
   */
  async isFileVisibleInList(fileName: string): Promise<boolean> {
    const count = await this.fileNameEl.count();
    for (let i = 0; i < count; i++) {
      const text = (await this.fileNameEl.nth(i).innerText()).trim().toLowerCase();
      if (text === fileName.toLowerCase().trim()) return true;
    }
    return false;
  }

  /** Edits a comment and optionally waits for success notification. */
  async editComment(oldComment: string, newComment: string, notification = true): Promise<void> {
    await this.editCommentInPopUp(oldComment, newComment);
    if (notification) await this.waitForSuccess();
  }

  /** Deletes a comment and optionally waits for success notification. */
  async deleteComment(commentText: string, notification = true): Promise<void> {
    await this.deleteCommentFromPopUp(commentText);
    if (notification) await this.waitForSuccess();
  }

  /** Deletes a file from the Files tab and optionally waits for success notification. */
  async deleteFile(file: string, notification = true): Promise<void> {
    await this.deleteFileInPopUp(file);
    if (notification) await this.waitForSuccess();
  }

  /**
   * Attaches a series of files to the comment editor without saving.
   * Used to trigger the "too many attachments" validation error.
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

  // ── Elements-tab specific actions ─────────────────────────────────────────

  /**
   * Returns the ID shown in the currently open item popup.
   * Accepts an optional CSS selector (e.g. '.area-details-way.area-code' for areas).
   * Defaults to the element-code breadcrumb used for floor/unit/room popups.
   */
  async getItemIdOnPopUp(css?: string | null): Promise<string> {
    if (css) return (await this.page.locator(css).first().innerText()).trim();
    return this.getItemIdOnPopup();
  }

  /** Silently closes any open element popup so table cells are clickable. */
private async dismissOpenElementPopup(): Promise<void> {
  const popup = this.page.locator('app-element-popup').first();
  const crossBtn = popup.locator('.close-modal-icon');

  if (!(await popup.isVisible().catch(() => false))) return;

  await expect(crossBtn).toBeVisible();

  for (let i = 0; i < 3; i++) {
    try {
      await crossBtn.click();
      await popup.waitFor({ state: 'hidden', timeout: 2000 });
      return;
    } catch {
      await this.page.waitForTimeout(300);
    }
  }
}

  /**
   * Finds the row whose name AND type attribute both match, then clicks it to open the popup.
   * Maps Selenium openPopUpByNameAndType() — uses .task-type-icon-wrapper[type] and .element-name__label.
   */
  async openPopUpByNameAndType(name: string, type: string): Promise<void> {
    await this.dismissOpenElementPopup();
    await expect(this.elementsTableNameCells.first()).toBeVisible();
    const cells = await this.elementsTableNameCells.all();
    for (const cell of cells) {
      const elType = await cell.locator('.task-type-icon-wrapper').getAttribute('type').catch(() => null);
      const nameEl = cell.locator('.element-name__label.clamp-text');
      if ((await nameEl.count()) === 0) continue;
      const elText = (await nameEl.innerText()).trim();
      if (elType === type && elText === name) {
        await cell.click();
        await this.page.locator('app-element-popup .modal, app-area-form .modal').waitFor({ state: 'visible', timeout: 10000 });
        return;
      }
    }
    throw new Error(`No element found with name "${name}" and type "${type}"`);
  }

  /**
   * Clicks the ID cell in the elements table to open the item popup.
   * Maps Selenium openPopUpById().
   */
  async openPopUpById(id: string): Promise<void> {
    await this.dismissOpenElementPopup();
    const idCell = this.elementsTableIdCells
      .filter({ hasText: new RegExp(`^\\s*${id}\\s*$`) })
      .first();
    await expect(idCell).toBeVisible();
    await idCell.click();
    await this.page.locator('app-element-popup .modal').waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Searches the elements table by name OR by ID, verifies the result, then optionally clears.
   * Pass `name` as a string to search by name, or `false` + `id` to search by ID.
   * Maps Selenium searchingAreasByNameOrId().
   */
  async searchingAreasByNameOrId(
    name: string | false,
    id: string | false = false,
    clearSearching = true,
  ): Promise<void> {
    const textForSearch = name || id;
    if (!textForSearch) return;

    await this.enterSearchText(String(textForSearch).trim());
    await expect(this.elementsTableRows.first()).toBeVisible({ timeout: 10000 });

    if (id) {
      const row = await this.getAreaRowById(String(id));
      if (!row) throw new Error(`ID "${id}" not found in table after search`);
    }
    if (name) {
      const cells = await this.elementsTableNameCells.all();
      let found = false;
      for (const cell of cells) {
        const nameEl = cell.locator('.element-name__label');
        if ((await nameEl.count()) > 0) {
          const text = (await nameEl.innerText()).trim();
          if (text === (name as string).trim()) { found = true; break; }
        }
      }
      if (!found) throw new Error(`Name "${name}" not found in table after search`);
    }

    if (clearSearching) {
      await this.clearSearchInput();
      await expect(this.elementsTableRows.first()).toBeVisible({ timeout: 10000 });
    }
  }

  /**
   * Opens the filter panel, applies the specified filters, then closes the panel.
   * Accepted placeholders: "Select Type", "Select Floor", "Select Status".
   * Maps Selenium filterElements().
   */
  async filterElements(
    obj: { type?: string | false; floor?: string | false; status?: string | false } = {},
  ): Promise<void> {
    const { type = false, floor = false, status = false } = obj;
    await this.filter.openFilterPanel();
    if (type)   await this.filter.selectFilterOption('Select Type',   type as string);
    if (floor)  await this.filter.selectFilterOption('Select Floor',  floor as string);
    if (status) await this.filter.selectFilterOption('Select Status', status as string);
    await this.filter.closeFilterPanel();
  }

  /**
   * Verifies every visible row matches the applied filter criteria.
   * type  → checks .task-type-icon-wrapper[type] attribute on each row.
   * floor → checks app-linked-element-type text contains the floor name.
   * status → checks .area-status-btn text contains the status name.
   * Maps Selenium chekElementsFilter().
   */
  async chekElementsFilter(
    obj: { type?: string | false; floor?: string | false; status?: string | false } = {},
  ): Promise<void> {
    const { type = false, floor = false, status = false } = obj;
    await expect(this.elementsTableRows.first()).toBeVisible();

    if (type) {
      const count = await this.elementsTypeIcons.count();
      for (let i = 0; i < count; i++) {
        const actual = await this.elementsTypeIcons.nth(i).getAttribute('type');
        expect(actual, `Row ${i}: expected type "${type}" but got "${actual}"`).toBe(type);
      }
    }
    if (floor) {
      await this.checkAllElementsContainText(this.elementsLinkedTypeComponents, floor as string);
    }
    if (status) {
      const statusBtns = this.page.locator('tr.data-table__row .area-status-btn');
      const count = await statusBtns.count();
      for (let i = 0; i < count; i++) {
        await expect(statusBtns.nth(i)).toContainText(status as string, { ignoreCase: true });
      }
    }
  }

  /**
   * Clears all active filters via the X badge on the filter button.
   * Maps Selenium clearFilterFormByIcon().
   */
  async clearFilterFormByIcon(): Promise<boolean> {
    return this.filter.clearFilterFormByIcon();
  }
}
