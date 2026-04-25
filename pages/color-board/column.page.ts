import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class ColumnPage extends BasePage {
  private readonly columns:          Locator;
  private readonly columnTitles:     Locator;
  private readonly addColumnBtn:     Locator;
  private readonly columnNameInput:  Locator;
  private readonly colorPickerBtn:   Locator;
  private readonly colorPickerOptions: Locator;
  private readonly columnSaveBtn:    Locator;
  private readonly columnCancelBtn:  Locator;
  private readonly columnMenuItems:  Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly validationErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.columns           = page.locator('.board-column');
    this.columnTitles      = page.locator('.column-name');
    this.addColumnBtn      = page.locator('.btn-create-column').first();
    this.columnNameInput   = page.locator('app-column-form input').first();
    this.colorPickerBtn    = page.locator('.color-picker').first();
    this.colorPickerOptions = page.locator('.color-picker .option');
    this.columnSaveBtn     = page.locator('.action-btn').first();
    this.columnCancelBtn   = page.locator('#canselBtnCreateUnitDesk').first();
    this.columnMenuItems   = page.locator('.menu-content__item');
    this.confirmDeleteBtn  = page.locator('.backdrop.manual[show="true"] #btnDeleteTask').first();
    this.validationErrors  = page.locator('.small-error-text-field, .validation-error, app-error-message');
  }

  /** Clicks the Add Column button (inline create input). */
  async openCreateColumnInput(): Promise<void> {
    await this.addColumnBtn.click();
    await this.columnNameInput.waitFor({ state: 'visible' });
  }

  /** Alias for openCreateColumnInput — for backwards compat. */
  async openAddColumnForm(): Promise<void> {
    return this.openCreateColumnInput();
  }

  /**
   * Fills column name, optionally saves or cancels.
   * @param name - Column name (empty string leaves the field empty for validation testing).
   * @param save - Whether to click save (default: true).
   * @param cancel - Whether to click cancel (default: false).
   */
  async fillColumn(name: string, save = true, cancel = false): Promise<void> {
    if (name) {
      await this.columnNameInput.fill(name);
    }
    if (save && !cancel) {
      await this.columnSaveBtn.click();
    }
    if (cancel) {
      await this.columnCancelBtn.click();
    }
  }

  /** Fills the column name input (does not submit). */
  async fillColumnName(name: string): Promise<void> {
    await this.columnNameInput.fill(name);
    await expect(this.columnNameInput).toHaveValue(name);
  }

  /**
   * Selects a color from the color picker.
   * @param numberOfColor - 1-based index of the color option.
   * @returns The selected color's style attribute.
   */
  async selectColor(numberOfColor: number): Promise<string> {
    await this.colorPickerBtn.click();
    await this.colorPickerOptions.first().waitFor({ state: 'visible' });
    const option = this.colorPickerOptions.nth(numberOfColor - 1);
    await option.click();
    await this.colorPickerOptions.first().waitFor({ state: 'detached' });
    return (await this.colorPickerBtn.getAttribute('style')) ?? '';
  }

  /** Validates column/note input — asserts required-field or length-error is visible. */
  async checkValidationOfColumnOrNote(): Promise<void> {
    await expect(this.validationErrors.first()).toBeVisible();
  }

  /**
   * Verifies a column with the given name exists.
   * @param name - Column name to look for.
   * @param color - If true, returns the column's style attribute (color).
   * @returns The column's style attribute if color=true, otherwise undefined.
   */
  async checkCreateColumn(name: string, color = false): Promise<string | undefined> {
    const col = this.columns.filter({ hasText: name });
    await expect(col.first()).toBeAttached();
    if (color) {
      return (await col.first().getAttribute('style')) ?? undefined;
    }
  }

  /** Verifies a column with the given name exists (Playwright idiom). */
  async checkColumnCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.columnTitles, name);
  }

  /** Verifies a column was deleted. */
  async checkColumnDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.columnTitles, name);
  }

  /**
   * Verifies column deletion — waits for success notification then checks absence.
   * Replaces Selenium checkDeleteColumn().
   */
  async checkDeleteColumn(name: string): Promise<void> {
    await this.waitForSuccess();
    await this.checkColumnDeleted(name);
  }

  /**
   * Creates a new column and returns its color style if requested.
   */
  async createColumn(name: string, color: number | boolean = false): Promise<string | undefined> {
    await this.openCreateColumnInput();
    let colorStyle: string | undefined;
    if (color) {
      const colorIndex = typeof color === 'number' ? color : 1;
      colorStyle = await this.selectColor(colorIndex);
    }
    await this.fillColumn(name);
    await this.waitForSuccess();
    return colorStyle ?? (await this.checkCreateColumn(name, false));
  }

  /** Returns the count of columns. */
  async getColumnCount(): Promise<number> {
    return this.columns.count();
  }

  /** Returns all column title texts. */
  async getColumnTitles(): Promise<string[]> {
    return this.columnTitles.allInnerTexts();
  }

  /**
   * Opens the three-dots menu for the column with the given title.
   */
  async openColumnMenu(columnTitle: string): Promise<void> {
    const col = this.columns.filter({ hasText: columnTitle });
    const btn = col.locator('app-icon-button').first();
    await btn.waitFor({ state: 'visible', timeout: 3000 });
    await btn.click();
  }

  /**
   * Edits a column name via the three-dots menu.
   * @param column - Current name.
   * @param newColumn - New name.
   * @param save - Whether to save (default: true).
   * @param cancel - Whether to cancel (default: false).
   * @param colorIndex - 1-based color index to select (default: false).
   * @returns The selected color style attribute if colorIndex provided.
   */
  async editColumn(
    column: string,
    newColumn: string,
    save = true,
    cancel = false,
    colorIndex: number | false = false,
  ): Promise<string | undefined> {
    await this.openColumnMenu(column);
    await this.columnMenuItems.filter({ hasText: /edit/i }).click();
    await this.columnNameInput.waitFor({ state: 'visible' });
    let colorStyle: string | undefined;
    if (colorIndex) colorStyle = await this.selectColor(colorIndex as number);
    await this.fillColumn(newColumn, save, cancel);
    return colorStyle;
  }

  /**
   * Finds a column and double-clicks its title to activate inline edit.
   */
  async findAndDoubleClickColumn(column: string): Promise<void> {
    const col = this.columns.filter({ hasText: column });
    await col.locator('.column-name').first().dblclick();
    await this.columnNameInput.waitFor({ state: 'visible' });
  }

  /**
   * Deletes a column via the three-dots menu.
   */
  async deleteColumn(columnTitle: string, cancel = false): Promise<void> {
    await this.openColumnMenu(columnTitle);
    await this.columnMenuItems.filter({ hasText: /delete/i }).click();
    if (!cancel) {
      await this.confirmDeleteBtn.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
    } else {
      await this.page.locator('#btnCancel').first().click();
    }
  }

  /**
   * Returns the character length of the current value in the input identified by CSS.
   * Replaces Selenium checkLenghtOfInputValue().
   */
  async checkLenghtOfInputValue(css?: string): Promise<number> {
    const input = css ? this.page.locator(css).first() : this.columnNameInput;
    return this.getInputValueLength(input);
  }
}
