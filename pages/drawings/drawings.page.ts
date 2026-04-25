import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import config from '../../utils/config';

export class DrawingsPage extends BasePage {
  private readonly drawingsList: Locator;
  private readonly createBtn: Locator;
  private readonly drawingItems: Locator;
  private readonly drawingNames: Locator;
  private readonly fileInput: Locator;
  private readonly filterFields: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly documentNames: Locator;
  private readonly documentTableRows: Locator;
  private readonly documentTypeButtons: Locator;
  private readonly documentLinkNameInput: Locator;
  private readonly documentLinkURLInput: Locator;
  private readonly downloadItemBtn: Locator;
  private readonly editItemBtn: Locator;
  private readonly breadcrumbElements: Locator;
  private readonly documentDateSortBtn: Locator;
  private readonly documentDateCells: Locator;
  private readonly paginationPageItems: Locator;
  private readonly paginationNextBtn: Locator;
  private readonly filterBtn: Locator;
  private readonly filterForm: Locator;
  private readonly filterClearIcon: Locator;
  private readonly formErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.drawingsList          = page.locator('app-drawings-list');
    this.createBtn             = page.locator('#btnCreate');
    this.drawingItems          = page.locator('.table-document__row');
    this.drawingNames          = page.locator('.list-name-wrapper .ellipsis-text');
    this.fileInput             = page.locator('input[type="file"]').first();
    this.filterFields          = page.locator('.filter-fields, app-filter-fields');
    this.confirmDeleteBtn      = page.locator('#btnDeleteTask');
    this.documentNames         = page.locator('.document-name');
    this.documentTableRows     = page.locator('.table-document__row');
    this.documentTypeButtons   = page.locator('.btn-document-type');
    this.documentLinkNameInput = page.locator('#documentName');
    this.documentLinkURLInput  = page.locator('#documentLink');
    this.downloadItemBtn       = page.locator('#downloadItem');
    this.editItemBtn           = page.locator('#editItem');
    this.breadcrumbElements    = page.locator('.form-modal-way');
    this.documentDateSortBtn   = page.locator('.table-document__due-date-title .table-sort-icon-btn');
    this.documentDateCells     = page.locator('.document-dueDate');
    this.paginationPageItems   = page.locator('.pagination-list__item:not(.hidden)');
    this.paginationNextBtn     = page.locator('#btnNextPage').or(page.locator('.btn-next')).first();
    this.filterBtn             = page.locator('.filters-btn');
    this.filterForm            = page.locator('.filters-form');
    this.filterClearIcon       = page.locator('.filters-icon.close-icon-forCheck');
    this.formErrors            = page.locator('.error-text, .upload-file-error-text, .small-error-text-field, .validation-error');
  }

  async goToDrawingsTab(): Promise<void> {
    await this.goToTab('Drawings');
    await this.drawingsList.waitFor({ state: 'visible' });
  }

  async goToDocumentsTab(): Promise<void> {
    await this.goToTab('Documents');
    // Wait for either the create button (admin) or the table header (all roles)
    await this.page.locator('#btnCreate, .table-document__id-title, .empty-list-text')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
  }

  async openCreateForm(): Promise<void> {
    await this.createBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Adds a drawing/document by file upload or link.
   * Does NOT call waitForSuccess internally — tests call notificationCheck() if needed.
   */
  async addDrawing(options: {
    file?: string | false;
    link?: string | false;
    linkname?: string;
    save?: boolean;
    openForm?: boolean;
    selectType?: 'file' | 'link';
  } = {}): Promise<void> {
    const { file = false, link = false, linkname = 'link', save = false, openForm = true, selectType } = options;

    if (openForm) await this.openCreateForm();

    if (selectType === 'link' || link) {
      await this.documentTypeButtons.nth(1).click();
    }

    if (file) {
      await this.attachFile(this.fileInput, file as string);
    }

    if (link) {
      await this.documentLinkURLInput.fill(link as string);
      if (linkname) await this.documentLinkNameInput.fill(linkname);
    }

    if (save) {
      await this.page.locator('#btnSubmit').click();
    }
  }

  async checkAddFileOrLink(name: string): Promise<void> {
    const nameLocator = this.documentNames.filter({ hasText: name })
      .or(this.drawingNames.filter({ hasText: name }));
    await expect(nameLocator.first()).toBeVisible({ timeout: 10000 });
  }

  async editLink(linkName: string, newLinkName: string, save = false): Promise<void> {
    await this.openLinkEditForm(linkName);
    await this.documentLinkNameInput.clear();
    await this.documentLinkNameInput.fill(newLinkName);
    if (save) {
      await this.page.locator('#btnSubmit').click();
      await this.waitForSuccess();
    }
  }

  async openLinkEditForm(name: string): Promise<void> {
    await this.waitListDate(this.documentTableRows, 1);
    await this.findItemAndOpenThreeDotsMenu(
      name,
      '.table-document__row .document-name .document-name__wrapper'
    );
    await this.editItemBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  async checkLinkNameInLinkBreadcrumbs(linkName: string): Promise<void> {
    await this.breadcrumbElements.last().waitFor({ state: 'visible', timeout: 10000 });
    const text = (await this.breadcrumbElements.last().innerText()).trim();
    expect(text).toBe(linkName);
  }

  async exportDrawingsViaThreeDotsMenu(name: string): Promise<void> {
    await this.waitListDate(this.documentTableRows, 1);
    await this.findItemAndOpenThreeDotsMenu(
      name,
      '.table-document__row .document-name .document-name__wrapper'
    );
    await this.downloadItemBtn.click();
    await this.page.waitForTimeout(1000);
  }

  async exportDrawingsViaDownloadLink(name: string): Promise<void> {
    const row = this.documentTableRows.filter({ has: this.documentNames.filter({ hasText: name }) });
    await row.locator('#downloadItem').click();
    await this.page.waitForTimeout(1000);
  }

  async checkOpenNeWindowViaLinkClick(name: string): Promise<void> {
    const beforeCount = this.page.context().pages().length;
    await this.findAndClickInList(name, '.document-name');
    await expect(async () => {
      expect(this.page.context().pages().length).toBeGreaterThan(beforeCount);
    }).toPass({ timeout: 10000 });
  }

  async checkNumbersOfDrawingsTypeFileInList(): Promise<Array<{ file: number } | { link: number }>> {
    await this.waitListDate(this.documentTableRows, 1);
    const rows = this.documentTableRows;
    const count = await rows.count();
    let file = 0;
    let link = 0;
    for (let i = 0; i < count; i++) {
      // islink attribute is on li.document-id inside the row, not on the row itself
      const isLink = await rows.nth(i).locator('.document-id').first().getAttribute('islink');
      if (isLink === 'true') link++;
      else file++;
    }
    return [{ file }, { link }];
  }

  async filtersDrawingsByLinkeOrFiles(type: string | false): Promise<void> {
    await this.filterBtn.click();
    await this.filterForm.waitFor({ state: 'visible' });
    const typeText = type ? String(type) : 'File';
    await this.selectFromDropdown('Select Document Type', typeText);
    await this.filterBtn.click();
    await this.page.waitForLoadState('networkidle');

    const result = await this.checkNumbersOfDrawingsTypeFileInList();
    const fileCount = (result.find(i => 'file' in i) as { file: number } | undefined)?.file ?? 0;
    const linkCount = (result.find(i => 'link' in i) as { link: number } | undefined)?.link ?? 0;

    if (type) {
      if (!(linkCount > 0 && fileCount === 0))
        throw new Error(`Link filter not working: files=${fileCount}, links=${linkCount}`);
    } else {
      if (!(fileCount > 0 && linkCount === 0))
        throw new Error(`File filter not working: files=${fileCount}, links=${linkCount}`);
    }

    await this.clearFilterFormByIcon();
    await this.page.waitForLoadState('networkidle');
  }

  private async clearFilterFormByIcon(): Promise<void> {
    if (await this.filterClearIcon.isVisible({ timeout: 3000 })) {
      await this.filterClearIcon.click();
    }
  }

  async searchingDrawingByNameOrId(name: string | false, id?: string | number): Promise<void> {
    const textForSearch = name ? String(name) : String(id);
    await this.enterSearchText(textForSearch);
    await this.waitListDate(this.documentTableRows, 1);
    const count = await this.documentTableRows.count();
    expect(count).toBe(1);
    if (name) {
      await expect(this.documentNames.first()).toContainText(textForSearch);
    } else {
      await expect(this.page.locator('.table-document__row .document-id').first()).toContainText(textForSearch);
    }
    await this.clearSearchInput();
    await this.waitListDate(this.documentTableRows, 1);
  }

  async executionOfPagination(selector: string): Promise<void> {
    const items = this.page.locator(selector);
    await items.first().waitFor({ state: 'visible', timeout: 10000 });
    const firstText = await items.first().innerText();
    await this.paginationPageItems.nth(1).scrollIntoViewIfNeeded();
    await this.paginationPageItems.nth(1).click();
    await expect(async () => {
      const newText = await items.first().innerText();
      expect(newText).not.toBe(firstText);
    }).toPass({ timeout: 10000 });
  }

  async executionOfArrowPagination(selector: string): Promise<void> {
    const items = this.page.locator(selector);
    await items.first().waitFor({ state: 'visible', timeout: 10000 });
    const firstText = await items.first().innerText();
    await this.paginationNextBtn.scrollIntoViewIfNeeded();
    await this.paginationNextBtn.click();
    await expect(async () => {
      const newText = await items.first().innerText();
      expect(newText).not.toBe(firstText);
    }).toPass({ timeout: 10000 });
  }

  async checkDrawingDateSort(): Promise<boolean> {
    await this.documentDateSortBtn.click();
    await this.page.waitForLoadState('networkidle');
    const ascTexts = await this.documentDateCells.allInnerTexts();
    const ascNums = ascTexts.map(t => Number(t.split(' ')[0])).filter(n => !isNaN(n));
    for (let i = 1; i < ascNums.length; i++) {
      if (ascNums[i] < ascNums[i - 1]) return false;
    }

    await this.documentDateSortBtn.click();
    await this.page.waitForLoadState('networkidle');
    const descTexts = await this.documentDateCells.allInnerTexts();
    const descNums = descTexts.map(t => Number(t.split(' ')[0])).filter(n => !isNaN(n));
    for (let i = 1; i < descNums.length; i++) {
      if (descNums[i] > descNums[i - 1]) return false;
    }
    return true;
  }

  async checkDrawingOrDocumentsCreation(name: string): Promise<void> {
    await this.waitForSuccess();
    await expect(this.documentNames.filter({ hasText: name })).toBeVisible();
  }

  async enterTextInSearchInput(text: string, selector: string): Promise<void> {
    const input = this.page.locator(selector);
    await input.click();
    await input.fill(text);
    await expect(input).toHaveValue(text);
  }

  async addingCertainNumberOfFiles(count = 5): Promise<void> {
    for (let i = 0; i < count; i++) {
      const fileForAttach = i % 2 === 0 ? config.attachmentFileDoc : config.attachmentFilePhoto;
      await this.addDrawing({ file: fileForAttach, save: false, openForm: false });
      await this.page.waitForTimeout(1000);
    }
  }

  /**
   * Adds `count` files all at once via a single setInputFiles() call.
   * The upload form must already be open.
   * If count > 4 the app shows a validation error — assert it with waitForError().
   */
  async addMultipleFilesAtOnce(count: number): Promise<void> {
    const files = Array.from({ length: count }, (_, i) =>
      i % 2 === 0 ? config.attachmentFileDoc : config.attachmentFilePhoto
    );
    await this.attachFiles(this.fileInput, files);
  }

  /** Returns all visible form error messages as a JSON array string. */
  async getUploadErrors(): Promise<string> {
    await this.formErrors.first().waitFor({ state: 'visible' });
    const texts = await this.formErrors.allInnerTexts();
    return JSON.stringify(texts.map(t => t.trim()).filter(Boolean));
  }

  async getDrawingCount(): Promise<number> {
    return this.drawingItems.count();
  }

  async checkDrawingCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.drawingNames, name);
  }

  async checkDrawingDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.drawingNames, name);
  }

  async deleteDrawing(name: string, confirm = true): Promise<void> {
    const item = this.drawingItems.filter({ hasText: name });
    await item.locator('[data-testid="data-actions"], .dots-btn').click();
    await this.page.locator('#deleteItem').click();
    if (confirm) {
      await this.modal.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
    }
  }
}
