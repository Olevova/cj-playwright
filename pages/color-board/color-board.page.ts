import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import config from '../../utils/config';

export class ColorBoardPage extends BasePage {
  private readonly colorBoardIcon:        Locator;
  private readonly createColorBoardBtn:   Locator;
  private readonly colorBoardTitleInput:  Locator;
  private readonly colorBoardTitleError:  Locator;
  private readonly colorBoardCancelBtn:   Locator;
  private readonly colorBoardSaveBtn:     Locator;
  private readonly colorBoardNameCells:   Locator;
  private readonly colorBoardDeleteBtn:   Locator;
  private readonly colorBoardTableRows:   Locator;
  private readonly seeAllLink:            Locator;
  private readonly dotsMenuEdit:          Locator;
  private readonly dotsMenuDelete:        Locator;
  private readonly dotsMenuOpen:          Locator;
  private readonly deleteConfirmBtn:      Locator;
  readonly columns:                Locator;

  constructor(page: Page) {
    super(page);
    this.colorBoardIcon       = page.locator('.nav-list__icon.color-boards-icon').or(page.getByTestId('color-board-icon')).first();
    this.createColorBoardBtn  = page.locator('app-colorboard-list #btnCreate').first();
    this.colorBoardTitleInput = page.locator('#boardName').first();
    this.colorBoardTitleError = page.locator('#boardNameError');
    this.colorBoardCancelBtn  = page.locator('app-board-form #btnClose').first();
    this.colorBoardSaveBtn    = page.locator('#btnInvite');
    this.colorBoardNameCells  = page.locator('li.board-name .ellipsis-text');
    this.colorBoardDeleteBtn  = page.locator('#btnDeleteCompanyOpenModal').first();
    this.colorBoardTableRows  = page.locator('li.table-boards__row');
    this.seeAllLink           = page.getByRole('link', { name: 'See All Color Boards' });
    this.dotsMenuEdit         = page.locator('#editItem');
    this.dotsMenuDelete       = page.locator('#deleteItem');
    this.dotsMenuOpen         = page.locator('li.dots-actions').first();
    this.deleteConfirmBtn     = page.locator('#btnDelete').first();
    this.columns              = page.locator('.cdk-drag.columns-drop-list');
  }

  /** Navigates to the Color Board section.
   *  When user is superAdmin and company is provided, navigates to the company first.
   */
  async goToColorBoard(user?: string, company?: string): Promise<void> {
    if (user === config.superAdmin && company) {
      await this.page.goto(config.companiesUrl);
      const nameCell = this.page.locator('td[data-testid="data-name"]');
      await this.findAndClickPaginatedItem(nameCell, company);
    }
    await this.colorBoardIcon.click();
    await this.page.waitForURL(/color-board/i);
  }

  /** Opens the Color Board creation popup. */
  async openCreateColorBoardPopUp(): Promise<void> {
    await this.createColorBoardBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  /** Navigates to the create color board form. */
  async goToCreateColorBoardForm(_user?: string, _company?: string): Promise<void> {
    await this.goToColorBoard(_user, _company);
    await this.openCreateColorBoardPopUp();
  }

  /** Saves the color board form. */
  async saveColorBoard(): Promise<void> {
    await this.colorBoardSaveBtn.click();
  }

  /** Cancels color board creation by clicking the cancel button. */
  async cancelColorBoardCreation(): Promise<void> {
    await this.colorBoardCancelBtn.click();
    await this.modal.waitFor({ state: 'detached' });
  }

  /**
   * Fills the color board title field.
   * Accepts either a string or options object for Selenium compat.
   */
  async fillColorBoardTitle(options: string | {
    title: string;
    save?: boolean;
    cancel?: boolean;
    notification?: boolean;
  }): Promise<void> {
    const { title, save = true, cancel = false, notification = false } =
      typeof options === 'string' ? { title: options } : options;
    await this.colorBoardTitleInput.fill(title);
    if (save && !cancel) {
      await this.saveColorBoard();
      if (notification) await this.waitForSuccess();
    }
    if (cancel) {
      await this.cancelColorBoardCreation();
    }
  }

  /**
   * Validates the Color Board creation form.
   * Checks for required-field or name-length validation messages.
   */
  /**
   * Validates the Color Board creation form.
   *
   * - `number <= 1` (default): expects a required-field or min-length error.
   * - `name: true`: expects a duplicate-name error.
   *
   * Mirrors the Selenium implementation: reads the error element text and
   * asserts one of the expected messages is present.
   */
  async checkValidationOfColorBoard(options: { name?: boolean; number?: number | boolean } = {}): Promise<void> {
    const { name = false, number = 1 } = options;
    const errorEl = this.colorBoardTitleError.first();
    await expect(errorEl).toBeVisible();
    const errorText = (await errorEl.innerText()).trim();

    if (name) {
      // name: true — duplicate-name validation
      expect(
        errorText.includes(config.boardValidation),
        `Expected duplicate-name error, got: "${errorText}"`,
      ).toBe(true);
      return;
    }

    // default — required-field or min-length validation
    const isRequiredOrLength =
      errorText.includes(config.requiredField) ||
      errorText.includes(config.nameLenghtValidation);
    expect(isRequiredOrLength, `Expected required-field or length error, got: "${errorText}"`).toBe(true);
  }

  /**
   * Opens an existing Color Board for editing.
   * @param colorBoard - Name of the board.
   * @param byLink - true = navigate via link then Settings tab; false = three-dots menu.
   */
  async openExistColorBoardPopUp(colorBoard: string, byLink = true): Promise<void> {
    if (byLink) {
      await this.findAndClickInList(colorBoard, this.colorBoardNameCells);
      await this.goToTab('Settings');
      await this.page.getByRole('button', { name: 'Edit' }).first().click();
    } else {
      // Navigate from name cell → ancestor listitem → parent inner list → last listitem (three-dots)
      const row = this.colorBoardTableRows.filter({ hasText: colorBoard });
      await row.locator('#dotsMenu').first().click();
      // await this.dotsMenuOpen.waitFor({ state: 'visible' });
      await this.dotsMenuEdit.click();
    }
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Clears the title input and types a new value, then optionally saves.
   */
  async editAndSaveColorBoard(newTitle: string, save = true): Promise<void> {
    await this.colorBoardTitleInput.waitFor({ state: 'visible' });
    await this.colorBoardTitleInput.fill(newTitle);
    if (save) {
      await this.saveColorBoard();
    }
  }

  /** Asserts the current URL is a color-board page and the Board tab is visible. */
  async checkColorBoardPage(): Promise<void> {
    await expect(this.page).toHaveURL(/color-board/i);
    await expect(this.page.getByRole('heading').getByText('Color Boards')).toBeVisible();
  }

  /** Navigates to Color Board from the dashboard table. */
  async goToColorBoardFromDashBoardTable(): Promise<void> {
    await this.seeAllLink.click();
    await this.checkColorBoardPage();
  }

  /** Checks a color board exists in the list. */
  async checkColorBoardCreated(title: string): Promise<void> {
    await this.checkItemCreated(this.colorBoardNameCells, title);
  }

  /** Checks a color board was deleted from the list. */
  async checkColorBoardDeleted(title: string): Promise<void> {
    await this.checkItemDeleted(this.colorBoardNameCells, title);
  }

  /**
   * Opens a color board by clicking its name in the list.
   */
  async openColorBoard(title: string): Promise<void> {
    await this.findAndClickInList(title, this.colorBoardNameCells);
    await this.page.waitForURL(/color-board\//);
  }

  /**
   * Navigates into an existing color board (opens it and waits for its page).
   * Replaces Selenium goToExistColorBoard().
   */
  async goToExistColorBoard(colorboard: string): Promise<void> {
    await this.findAndClickInList(colorboard, this.colorBoardNameCells);
    await this.checkColorBoardPage();
  }

  /**
   * Deletes a Color Board by navigating to its Settings tab and clicking Delete.
   */
  async deleteColorBoard(colorBoard: string, byLink = true): Promise<void> {
    if (byLink) {
      await this.page.waitForLoadState('networkidle');
      await this.findAndClickInList(colorBoard, this.colorBoardNameCells);
      await this.goToTab('Settings');
      await this.colorBoardDeleteBtn.click();
      await this.modalNarrow.waitFor({ state: 'visible' });
      await this.deleteConfirmBtn.click();
    } else {
      const row = this.colorBoardTableRows.filter({ hasText: colorBoard });
      await row.locator('#dotsMenu').first().click();
      await this.dotsMenuDelete.click();
      await this.modalNarrow.waitFor({ state: 'visible' });
      await this.deleteConfirmBtn.click();
    }
  }

  /**
   * Deletes a Color Board via its three-dots menu if it exists; skips silently if not found.
   * Uses byLink=false to avoid navigating into the board detail page.
   */
  async deleteColorBoardIfExists(colorBoard: string): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    const cell = this.colorBoardNameCells.filter({ hasText: new RegExp(`^\\s*${colorBoard}\\s*$`) });
    if (await cell.count() === 0) return;
    const row = this.colorBoardTableRows.filter({ hasText: colorBoard });
    await row.locator('#dotsMenu').first().click();
    await this.dotsMenuDelete.click();
    await this.deleteConfirmBtn.click();
    await this.waitForSuccess();
  }

  /**
   * Searches for a Color Board by name or ID.
   */
  async searchingColorBoardByNameOrId(name: string | false, id?: string | false): Promise<void> {
    const text = name ? String(name) : String(id ?? '');
    await this.enterSearchText(text.trim());
    
    await this.waitListDate(this.colorBoardNameCells, 1);
    const count = await this.colorBoardTableRows.count();
    expect(count).toBe(1);
    if (name) {
      await expect(this.colorBoardNameCells.first()).toHaveText(new RegExp(String(name).trim(), 'i'));
    }
    await this.clearSearchInput();
    await this.waitListDate(this.colorBoardNameCells, 1);
  }
}
