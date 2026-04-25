import path from 'path';
import fs from 'fs';
import os from 'os';
import XLSX from 'xlsx';
import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import 'dotenv/config';
import config from '../utils/config';

const isRunningInTeamCity = process.env.RUNNING_IN_TEAMCITY === 'true';
const isRunningInDocker   = process.env.RUNNING_IN_DOCKER   === 'true';
const withoutLambda       = process.env.RUNNING_WITHOUT_VIDEO === 'true';

export abstract class BasePage {
  protected readonly page: Page;

  // ── Global UI locators ────────────────────────────────────────────────────
  protected readonly successNotification: Locator;
  protected readonly errorNotification:   Locator;
  protected readonly saveBtn:             Locator;
  protected readonly cancelBtn:           Locator;
  protected readonly modal:               Locator;
  protected readonly modalNarrow:         Locator;
  private   readonly tabListItems:        Locator;
  private   readonly dotsBtn:             Locator;
  private   readonly dotsMenuItem:        Locator;
  readonly dropdownOptions:               Locator;
  private   readonly paginationText:      Locator;
  private   readonly modalCloseBtn:       Locator;
  private   readonly areaFormCloseBtn:    Locator;
  private   readonly searchInput:         Locator;
  /** Query-search input identified by data-testid */
  private   readonly labelSearchInput:    Locator;
  private   readonly searchClearIcon:     Locator;
  private   readonly itemPopupIdEl:       Locator;
  private   readonly closeItemCrossBtn:   Locator;
  private   readonly breadcrumbTitle:     Locator;
  private   readonly emptyListText:       Locator;
  private   readonly paginationWrapper:   Locator;
  private   readonly loader:              Locator;
  private   readonly overlayOptions:      Locator;
  readonly           commentEditor:       Locator;
  private   readonly saveCommentBtn:      Locator;


  constructor(page: Page) {
    this.page                 = page;
    this.successNotification  = page.locator('.notification.success, app-notification .success');
    this.errorNotification    = page.locator('.notification.error, app-notification .error');
    this.saveBtn              = page.locator('#btnSave');
    this.cancelBtn            = page.locator('#btnCancel');
    this.modal                = page.locator('.backdrop .modal');
    this.modalNarrow          = page.locator('.backdrop .modal-narrow');
    this.tabListItems         = page.locator('.tab-list__item');
    this.dotsBtn              = page.locator('.dots-btn');
    this.dotsMenuItem         = page.locator('.dots-btn-menu__item');
    this.dropdownOptions      = page.locator('div.cdk-overlay-pane app-custom-select-option');
    this.paginationText       = page.locator('.total-item-text');
    this.modalCloseBtn        = page.locator('#btnCloseModal, #btnClose').first();
    this.areaFormCloseBtn     = page.locator('app-area-form #btnCloseModal');
    this.searchInput          = page.locator('.search-input');
    this.labelSearchInput     = page.getByTestId('query-search').locator('input');
    this.searchClearIcon      = page.locator('.clear-icon');
    this.itemPopupIdEl        = page.locator('.element-details-way.element-code');
    this.closeItemCrossBtn    = page.locator('.close-modal-icon');
    this.breadcrumbTitle      = page.locator('.sub-header__title');
    this.emptyListText        = page.locator('.empty-list-text');
    this.paginationWrapper    = page.locator('app-pagination-new');
    this.loader               = page.locator('.animated-background');
    this.overlayOptions       = page.locator('div.cdk-overlay-pane').locator('.select-dropdown-wrapper:not(.hidden) app-custom-select-option .option');;
    this.commentEditor        = page.locator('.ql-editor.ql-blank');
    this.saveCommentBtn       = page.locator('.btn-save-comment');
  }

  // ── Loader ────────────────────────────────────────────────────────────────

  /** Waits for all animated-background loaders to disappear before proceeding. */
  async waitForLoaderDisappear(): Promise<void> {
    await expect(this.loader).toHaveCount(0, { timeout: 15000 }).catch(() => {});
    await this.page.waitForTimeout(1000);
  }

  // ── Notifications ─────────────────────────────────────────────────────────

  /**
   * Waits for the success notification to appear and then disappear.
   * Replaces notificationCheck() — no StaleElementReferenceError in Playwright.
   */
  async waitForSuccess(): Promise<void> {
    await expect(this.successNotification.first()).toBeVisible();
    await this.successNotification.first().waitFor({ state: 'hidden' });
  }

  /**
   * Waits for the error notification to appear, optionally asserting its text.
   * Replaces notificationErrorCheck().
   */
  async waitForError(expectedText?: string): Promise<void> {
    await expect(this.errorNotification).toBeVisible();
    if (expectedText) {
      await expect(this.errorNotification).toContainText(expectedText);
    }
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  async goto(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Clicks a tab by its visible name (case-insensitive exact match).
   * Replaces goToSelectTab().
   */
  async goToTab(tabName: string): Promise<void> {
    await this.waitForLoaderDisappear();
    const tabPattern = new RegExp(`^\\s*${tabName}\\s*$`, 'i');
    const tabItem = this.tabListItems.filter({ hasText: tabPattern }).first();
    if (await tabItem.count() > 0) {
      await tabItem.click();
    } else {
      await this.page.locator('app-sidebar li').filter({ hasText: tabPattern }).first().click();
    }
  }

  /**
   * Asserts the current URL contains the expected text.
   * Replaces checkUrlContainText().
   */
  async checkUrlContains(text: string, timeout = 5000): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), { timeout });
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  // ── Modal ─────────────────────────────────────────────────────────────────

  /** Closes the global backdrop modal (create / edit forms). */
  async closeModal(): Promise<void> {
    // Scope to .backdrop .modal to avoid matching the delete-confirm modal's #btnCloseModal
    // which is in the DOM but not visible when the edit form is open.
    await this.modal.locator('#btnCloseModal, #btnClose').first().click();
    await this.modal.waitFor({ state: 'detached' });
  }

  /** Closes the area form popup (app-area-form) via its × button. */
  async closeAreaModalWindow(): Promise<void> {
    await this.areaFormCloseBtn.click();
    await this.areaFormCloseBtn.waitFor({ state: 'detached' });
  }

  /**
   * Closes the item / area popup by its ✕ icon.
   * Replaces closeItemPopup().
   */
  async closeItemPopup(): Promise<void> {
    await this.closeItemCrossBtn.click();
    await this.closeItemCrossBtn.waitFor({ state: 'detached' });
  }

  /**
   * Waits for the modal to appear and optionally asserts it contains expected text.
   * Replaces waitForModalWithTime(). No driver.sleep — Playwright auto-waits.
   */
  async waitForModal(options: {
    modalLocator?: Locator;
    expectedText?: string;
    timeout?: number;
  } = {}): Promise<Locator> {
    const modalEl = options.modalLocator ?? this.modal;
    await expect(modalEl).toBeVisible({ timeout: options.timeout ?? 10000 });
    if (options.expectedText) {
      await expect(modalEl).toContainText(options.expectedText);
    }
    return modalEl;
  }

  // ── Dropdowns ─────────────────────────────────────────────────────────────

  /**
   * Opens a custom dropdown identified by its data-placeholder attribute.
   * Replaces openDropdown().
   */
  async openDropdown(dropdownTitle: string): Promise<void> {
    await this.page
      .locator(`app-custom-select [data-placeholder="${dropdownTitle}"]:visible`)
      .first()
      .click();
  }

  /**
   * Opens a custom dropdown and selects an item by exact text (case-insensitive).
   * Replaces selectItemIndropdown().
   */
  async selectFromDropdown(dropdownTitle: string, item: string): Promise<void> {
    await this.openDropdown(dropdownTitle);
    const option = this.dropdownOptions.filter({ hasText: new RegExp(`^\\s*${item}\\s*$`, 'i') }).first();
    await option.scrollIntoViewIfNeeded();
    await option.click();
    await option.waitFor({ state: 'hidden' });
  }

  async selectFromCustomSelect(selectLocator: Locator, option: string): Promise<void> {
    await selectLocator.click();
    await this.overlayOptions
      .filter({ hasText: new RegExp(`^\\s*${option}\\s*$`, 'i') })
      .click();
  }


  /**
   * Clears a dropdown filter by clicking the × svg icon next to the placeholder.
   * Replaces clearFilterFormInput().
   */
  async clearDropdownFilter(dropdownTitle: string): Promise<void> {
    await this.page
      .locator(`app-custom-select [data-placeholder="${dropdownTitle}"] + svg`)
      .click();
    // Wait until the dropdown no longer has an active selection
    await expect(
      this.page.locator(`app-custom-select [data-placeholder="${dropdownTitle}"]`)
    ).toBeVisible();
  }

  /**
   * Returns the currently selected text of a custom-select dropdown.
   * Replaces returnSelectorText().
   * @param taskForm - If true, scopes to the backdrop modal context.
   */
  async getDropdownText(
    dropdownTitle: string,
    taskForm = false,
    timeout = 2000
  ): Promise<string | null> {
    const selector = taskForm
      ? `.backdrop app-custom-select [data-placeholder="${dropdownTitle}"]`
      : `app-custom-select [data-placeholder="${dropdownTitle}"]`;
    try {
      const el = this.page.locator(selector).first();
      await el.waitFor({ state: 'visible', timeout });
      return el.innerText();
    } catch {
      return null;
    }
  }

  /**
   * Checks whether a dropdown filter selector exists on the page.
   * Replaces checkFilterSelectorExists().
   */
  async checkFilterSelectorExists(dropdownTitle: string, timeout = 3000): Promise<boolean> {
    try {
      await this.page
        .locator(`app-custom-select [data-placeholder="${dropdownTitle}"] + svg`)
        .waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  // ── Search ────────────────────────────────────────────────────────────────

  /**
   * Clears the search input field.
   * Replaces clearSearchInput().
   */
  async clearSearchInput(): Promise<void> {
    const input = (await this.labelSearchInput.count()) > 0
      ? this.labelSearchInput
      : this.searchInput;
    await input.clear();
    // Click the clear (×) icon if still visible
    if (await this.searchClearIcon.isVisible()) {
      await this.searchClearIcon.click();
    }
    await expect(input).toHaveValue('');
  }

  /**
   * Types text into the search input and waits for the value to appear.
   * Replaces enterTextInSearchInput().
   */
  async enterSearchText(text: string): Promise<void> {
    const input = (await this.labelSearchInput.count()) > 0
      ? this.labelSearchInput
      : this.searchInput;
    // await input.fill(text);
    await input.click();
    await input.pressSequentially(text, {delay: 400});
    await expect(input).toHaveValue(text);
  }

  // ── List / item verification ──────────────────────────────────────────────

  /**
   * Asserts that an item with the given text is present and visible in a list.
   * Replaces checkCreateItem().
   */
  async checkItemCreated(locator: Locator, item: string): Promise<void> {
    await expect(locator.filter({ hasText: item })).toBeVisible();
  }

  /**
   * Asserts that an item with the given text is no longer present in a list.
   * Replaces checkDeleteItem().
   */
  async checkItemDeleted(locator: Locator, item: string): Promise<void> {
    await expect(locator.filter({ hasText: item })).toHaveCount(0);
  }

  /**
   * Asserts an item is absent from the list identified by a CSS selector or Locator.
   * Selenium compat — accepts CSS string or Locator.
   */
  async checkDeleteItem(locatorOrCss: Locator | string, item: string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await this.checkItemDeleted(loc, item);
  }

  /**
   * Asserts all elements matching the locator/CSS contain the expected text (case-insensitive).
   * Replaces Selenium checkElementsText().
   */
  async checkElementsText(locatorOrCss: Locator | string, expectedText: string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    const count = await loc.count();
    for (let i = 0; i < count; i++) {
      const text = (await loc.nth(i).innerText()).trim().toLowerCase();
      if (text !== expectedText.trim().toLowerCase()) {
        throw new Error(`Text mismatch at index ${i}: expected "${expectedText}", got "${text}"`);
      }
    }
  }

  /**
   * Asserts that at least one form validation error with the given text is visible.
   * Auto-retries until the element appears (Playwright built-in retry).
   * @param text - The error message to look for.
   * @param css  - CSS selector for error elements (defaults to `.small-error-text-field`).
   */
  async expectFormError(text: string, css = '.small-error-text-field'): Promise<void> {
    await expect(this.page.locator(css).filter({ hasText: text }).first()).toBeVisible();
  }

  async getFormErrors(css = '.small-error-text-field'): Promise<string[]> {
    const locator = this.page.locator(css);
    await locator.first().waitFor({ state: 'visible' });
    return locator.allInnerTexts();
  }

  /**
   * Asserts the exact number of visible form validation errors.
   * @param count - Expected number of error elements.
   * @param css   - CSS selector for error elements (defaults to `.small-error-text-field`).
   */
  async expectFormErrorCount(count: number, css = '.small-error-text-field'): Promise<void> {
    await expect(this.page.locator(css)).toHaveCount(count);
  }

  /**
   * Waits for a modal to appear and optionally asserts its text contains expectedText.
   * Replaces Selenium waitForModalWithTime().
   */
  async waitForModalWithTime(options: {
    modalLocator?: string;
    expectedText?: string;
    timeout?: number;
  } = {}): Promise<void> {
    const { modalLocator, expectedText, timeout = 10000 } = options;
    const modal = modalLocator ? this.page.locator(modalLocator) : this.modal;
    await expect(modal).toBeVisible({ timeout });
    if (expectedText) {
      await expect(modal).toContainText(expectedText.toLowerCase(), { ignoreCase: true });
    }
  }

  /**
   * Returns the locator for the item in the list, or null if not found.
   * Replaces checkIfItemInArray().
   */
  async findItemInList(item: string, locator: Locator): Promise<Locator | null> {
    const match = locator.filter({ hasText: new RegExp(`^\\s*${item}\\s*$`) });
    if (await match.count() > 0) return match.first();
    return null;
  }

  /**
   * Clicks an item by exact text in a list locator.
   * Replaces findAndClickOnLinkInTheList().
   */
  async findAndClickInList(text: string, locatorOrCss: Locator | string): Promise<void> {
    const locator = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    // .and() intersects: finds elements matching both locators (own [title] attr + original selector)
    const byOwnTitle = locator.and(this.page.locator(`[title="${text}"]`));
    const byText     = locator.filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) });
    await byOwnTitle.or(byText).first().click();
  }

  /**
   * Clicks an element identified by a CSS selector string or an existing Locator.
   *
   * @param target - CSS selector (e.g. `'.copy-link-btn'`) or a Playwright `Locator`.
   * @param index  - Zero-based index when multiple elements match (default: `0`).
   *
   * @example
   * await this.clickElement('.area-area-link-icon');
   * await this.clickElement(page.locator('[data-testid="submit"]'), 0);
   */
  async clickElement(target: Locator | string, index = 0): Promise<void> {
    const locator = typeof target === 'string' ? this.page.locator(target) : target;
    await locator.nth(index).click();
  }

  /**
   * Asserts all elements matched by locator have exactly the expected text.
   * Replaces checkElementsText().
   */
  async checkAllElementsHaveText(locator: Locator, expectedText: string): Promise<void> {
    const count = await locator.count();
    for (let i = 0; i < count; i++) {
      await expect(locator.nth(i)).toHaveText(new RegExp(expectedText, 'i'));
    }
  }

  /**
   * Asserts all elements matched by locator contain the expected text.
   * Replaces checkElementsContainText().
   */
  async checkAllElementsContainText(locator: Locator, expectedText: string): Promise<void> {
    const count = await locator.count();
    for (let i = 0; i < count; i++) {
      await expect(locator.nth(i)).toContainText(expectedText);
    }
  }

  /**
   * Asserts the element is not present within timeout.
   * Replaces checkMissingElement() (inverted: returns true if MISSING).
   */
  async checkElementMissing(locator: Locator, timeout = 1000): Promise<void> {
    await expect(locator).toHaveCount(0, { timeout });
  }

  /**
   * Returns true if the element matching the CSS selector is NOT present.
   * Selenium compat — used in ViewerColorBoard tests.
   */
  async checkMissingElement(css: string | undefined, timeout = 1000): Promise<boolean> {
    if (!css) return true;
    const loc = this.page.locator(css);
    try {
      await expect(loc).toHaveCount(0, { timeout });
      return true;
    } catch {
      return false;
    }
  }

  // ── Text / attribute helpers ──────────────────────────────────────────────

  /**
   * Returns the inner text of the element at the given index.
   * Replaces getElementText(locator, true).
   */
  async getLocatorText(locator: Locator, index = 0): Promise<string> {
    return locator.nth(index).innerText();
  }

  /**
   * Returns an attribute value of the element at the given index.
   * Replaces getElementText(locator, false, attr, index).
   */
  async getLocatorAttribute(locator: Locator, attr: string, index = 0): Promise<string | null> {
    return locator.nth(index).getAttribute(attr);
  }

  /**
   * Returns an array of inner-text values for all elements matching the locator.
   * Replaces getLocatorsTextArray() / returnArrayOfItems().
   */
  async getTextArray(locator: Locator): Promise<string[]> {
    return locator.allInnerTexts();
  }

  /**
   * Returns an array of attribute values for all elements matching the locator.
   * Replaces getLocatorsAttributeArray().
   */
  async getAttributeArray(locator: Locator, attributeName: string): Promise<(string | null)[]> {
    const elements = await locator.all();
    return Promise.all(elements.map(el => el.getAttribute(attributeName)));
  }

  /**
   * Returns the `value` attribute of an input field.
   * Replaces returnInputText().
   */
  async getInputValue(locator: Locator, timeout = 2000): Promise<string | null> {
    try {
      await expect(locator).toBeVisible({ timeout });
      return locator.inputValue();
    } catch {
      return null;
    }
  }

  /**
   * Returns the character count of an input field's current value.
   * Replaces checkLenghtOfInputValue().
   */
  async getInputValueLength(locator: Locator): Promise<number> {
    const value = await locator.inputValue();
    return value.length;
  }

  /**
   * Clears an input and waits until the field is actually empty.
   * Replaces clearInputAndWait(). Uses fill('') + assertion instead of polling.
   */
  async clearInputAndWait(inputLocator: Locator): Promise<void> {
    await inputLocator.fill('');
    await expect(inputLocator).toHaveValue('');
  }

  // ── Element state helpers ─────────────────────────────────────────────────

  async isElementDisabled(locatorOrCss: Locator | string): Promise<boolean> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    return loc.first().isDisabled();
  }

  async hasClass(locatorOrCss: Locator | string, className: string): Promise<boolean> {
    const locator = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    const classAttr = await locator.getAttribute('class');
    if (!classAttr) return false;
    return classAttr.split(/\s+/).includes(className);
  }

  /**
   * Asserts the first input inside the given form locator is focused.
   * Replaces isFirstInputFocused().
   */
  async checkFirstInputFocused(formLocator: Locator): Promise<void> {
    const firstInput = formLocator.locator('input').first();
    await expect(firstInput).toBeFocused();
  }

  // ── Scroll / zoom helpers ─────────────────────────────────────────────────

  async scrollToElement(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }

  /**
   * Sets the browser zoom via CSS. Replaces makeWindowsFormLower().
   */
  async setZoom(sizePercent: number): Promise<void> {
    await this.page.evaluate(
      (size: number) => { document.body.style.zoom = `${size}%`; },
      sizePercent
    );
  }

  // ── Popup helpers ─────────────────────────────────────────────────────────

  /**
   * Returns the ID text shown at the top of the currently open item popup.
   * Replaces getItemIdOnPopUp().
   */
  async getItemIdOnPopup(locator?: Locator): Promise<string> {
    const el = locator ?? this.itemPopupIdEl;
    return (await el.innerText()).trim();
  }

  /**
   * Returns the current page header/breadcrumb title text.
   * Replaces getPageBreadcrumb().
   */
  async getPageBreadcrumb(): Promise<string> {
    const text = await this.breadcrumbTitle.innerText();
    return text.replace(/\s+/g, ' ').trim();
  }

  // ── Date utilities ────────────────────────────────────────────────────────

  /** Normalises a Date to midnight 00:00:00 local time. */
  toStartOfDay(d: Date): Date {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  /**
   * Parses a date string in format "MM.DD.YY" (e.g., "09.02.25").
   * Replaces parseShortDate().
   */
  parseShortDate(dateStr: string): Date | null {
    if (typeof dateStr !== 'string') return null;
    const parts = dateStr.split('.');
    if (parts.length !== 3) return null;
    const [mm, dd, yy] = parts.map(p => parseInt(p, 10));
    if (!mm || !dd || !yy) return null;
    return this.toStartOfDay(new Date(2000 + yy, mm - 1, dd));
  }

  /**
   * Parses a date string with configurable format: 'MM.DD.YY', 'DD.MM.YY', or 'auto'.
   * Replaces parseDateString().
   */
  parseDateString(dateStr: string, format: 'MM.DD.YY' | 'DD.MM.YY' | 'auto' = 'MM.DD.YY'): Date | null {
    if (!dateStr || typeof dateStr !== 'string') return null;
    const cleanStr = dateStr.replace(/[^\d.\s/-]/g, '').trim();
    if (format === 'auto') return this.autoDetectDateFormat(cleanStr);
    const parts = cleanStr.split(/[.\s/-]+/).filter(p => p.length > 0);
    if (parts.length < 3) return null;
    let day: number, month: number, year: number;
    if (format === 'DD.MM.YY') {
      [day, month, year] = parts.map(p => parseInt(p, 10));
    } else {
      [month, day, year] = parts.map(p => parseInt(p, 10));
    }
    if (!day || !month || !year) return null;
    if (year < 100) year = year < 50 ? 2000 + year : 1900 + year;
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return date;
  }

  /** Auto-detects date format by trying common patterns. */
  autoDetectDateFormat(dateStr: string): Date | null {
    for (const fmt of ['MM.DD.YY', 'DD.MM.YY'] as const) {
      const date = this.parseDateString(dateStr, fmt);
      if (date !== null) return date;
    }
    return null;
  }

  /** Returns the start and end of the current Monday–Sunday week. */
  getCurrentWeekRange(): { start: Date; end: Date } {
    const today = new Date();
    const start = this.toStartOfDay(new Date(today));
    const day   = today.getDay();
    start.setDate(today.getDate() + (day === 0 ? -6 : 1 - day));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  }

  /** Returns start = first day of month 00:00, end = last day 23:59:59. */
  getCurrentMonthRange(): { start: Date; end: Date } {
    const today = new Date();
    const start = this.toStartOfDay(new Date(today.getFullYear(), today.getMonth(), 1));
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const end = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate(), 23, 59, 59, 999);
    return { start, end };
  }

  /**
   * Returns true if `date` matches the given task-filter scenario.
   * Replaces isDateInScenario().
   */
  isDateInScenario(date: Date, scenario: string): boolean {
    if (!(date instanceof Date) || isNaN(date.getTime())) return false;
    const today = this.toStartOfDay(new Date());
    const { start: weekStart, end: weekEnd } = this.getCurrentWeekRange();
    const { start: monthStart, end: monthEnd } = this.getCurrentMonthRange();
    switch (scenario) {
      case config.pastDue:
        return date <= today;
      case config.dueThisWeek:
        return date >= weekStart && date <= weekEnd;
      case config.dueThisMonth:
        return date >= monthStart && date <= monthEnd;
      default:
        return false;
    }
  }

  // ── Time helper ───────────────────────────────────────────────────────────

  /**
   * Waits until the system clock reaches the specified hour:minute.
   * Replaces waitForSpecificTime(). Pure setTimeout — no Selenium.
   */
  async waitForSpecificTime(hour: number, minute: number): Promise<void> {
    const now    = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    const diff   = target.getTime() - now.getTime();
    if (diff > 0) await new Promise<void>(resolve => setTimeout(resolve, diff));
  }

  // ── File / XLSX helpers ───────────────────────────────────────────────────
  
  /** Types a comment and saves it. */
  async enterAndSaveComment(comment: string): Promise<void> {
    await this.commentEditor.click();
    await this.commentEditor.fill(comment);
    await expect(this.saveCommentBtn).toBeVisible();
    await this.saveCommentBtn.click();
    await expect(this.saveCommentBtn).toBeHidden();
    await this.waitForSuccess();
  }

  /**
   * Returns date formatted as MM-DD-YYYY, adjusted to NY timezone on CI.
   * Replaces getFormattedDate().
   */
  async getFormattedDate(): Promise<string> {
    let today: Date;
    if ((isRunningInTeamCity || isRunningInDocker) && !withoutLambda) {
      today = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
    } else {
      today = new Date();
    }
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day   = String(today.getDate()).padStart(2, '0');
    return `${month}-${day}-${today.getFullYear()}`;
  }

  async generateFileName(baseName: string): Promise<string> {
    return `${baseName}-${await this.getFormattedDate()}.xlsx`;
  }

  async deleteExportFile(name: string): Promise<void> {
    const fileName = await this.generateFileName(name);
    if (!withoutLambda && !isRunningInDocker && !isRunningInTeamCity) {
      const fp = path.join(os.homedir(), 'Downloads', fileName);
      if (fs.existsSync(fp)) { console.log(`Deleting: ${fp}`); fs.unlinkSync(fp); }
    } else if (!(isRunningInTeamCity || isRunningInDocker) || withoutLambda) {
      const fp = path.join('/shared/downloads', fileName);
      if (fs.existsSync(fp)) { console.log(`Deleting: ${fp}`); fs.unlinkSync(fp); }
    }
    // LambdaTest — no local file to delete
  }

  private readXlsx(filePath: string): unknown[] {
    const wb  = XLSX.readFile(filePath);
    const ws  = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(ws);
  }

  async checkFileOnDesktop(name: string): Promise<unknown[]> {
    const fileName = await this.generateFileName(name);
    if (!withoutLambda && !isRunningInDocker && !isRunningInTeamCity) {
      const fp = path.join(os.homedir(), 'Downloads', fileName);
      for (let i = 0; i < 10; i++) {
        if (fs.existsSync(fp)) return this.readXlsx(fp);
        await new Promise<void>(r => setTimeout(r, 1000));
      }
    } else if ((isRunningInTeamCity || isRunningInDocker) && !withoutLambda) {
      for (let attempt = 1; attempt <= 5; attempt++) {
        const content = await this.page.evaluate(
          (fn: string) => (window as unknown as Record<string, unknown>)[`lambda-file-content=${fn}`],
          fileName
        ) as string | null;
        if (content) {
          const buffer = Buffer.from(content, 'base64');
          fs.writeFileSync('downloadedFile.xlsx', buffer);
          return this.readXlsx('downloadedFile.xlsx');
        }
        await new Promise<void>(r => setTimeout(r, 1000));
      }
      throw new Error(`File content not fetched from LambdaTest after 5 attempts`);
    } else {
      const fp = path.join('/shared/downloads', fileName);
      for (let i = 0; i < 10; i++) {
        if (fs.existsSync(fp)) return this.readXlsx(fp);
        await new Promise<void>(r => setTimeout(r, 1000));
      }
    }
    throw new Error(`File ${fileName} not found`);
  }

  /**
   * Clicks the toolbar three-dots export button, removes any existing file,
   * clicks "Export" from the menu, then reads and returns column data.
   * Replaces exportFile().
   */
  async exportFile(name: string, column = 'Materials'): Promise<unknown[]> {
    await this.dotsBtn.click();
    await this.deleteExportFile(name);
    const [download] = await Promise.all([
      this.page.waitForEvent('download'),
      this.dotsMenuItem.filter({ hasText: /export/i }).click(),
    ]);
    const filePath = await download.path();
    if (!filePath) throw new Error(`File ${name} did not download`);
    const file = this.readXlsx(filePath);
    if (!Array.isArray(file)) throw new Error('File data is not an array');
    return (file as Record<string, unknown>[])
      .filter(i => i[column] !== 'ID')
      .map(i => i[column]);
  }

  /**
   * Sets the correct file path per environment and attaches it via setInputFiles().
   * Replaces attachFile() — no sendKeys(), no driver.
   */
  async attachFile(inputLocator: Locator, file: string): Promise<void> {
    let filePath: string;
    if (!withoutLambda && !isRunningInDocker && !isRunningInTeamCity) {
      filePath = path.join(__dirname, '..', 'utils', 'files', file);
    } else if ((isRunningInTeamCity || isRunningInDocker) && !withoutLambda) {
      filePath = `C:\\Users\\ltuser\\Downloads\\${file}`;
    } else {
      filePath = `/home/selenium_files/${file}`;
    }
    console.log('attachFile:', filePath);
    await inputLocator.setInputFiles(filePath);
  }

  /**
   * Attaches multiple files at once via a single setInputFiles() call.
   */
  async attachFiles(inputLocator: Locator, files: string[]): Promise<void> {
    const filePaths = files.map(file => {
      if (!withoutLambda && !isRunningInDocker && !isRunningInTeamCity) {
        return path.join(__dirname, '..', 'utils', 'files', file);
      } else if ((isRunningInTeamCity || isRunningInDocker) && !withoutLambda) {
        return `C:\\Users\\ltuser\\Downloads\\${file}`;
      } else {
        return `/home/selenium_files/${file}`;
      }
    });
    await inputLocator.setInputFiles(filePaths);
  }
// ── Navigation helpers ────────────────────────────────────────────────────

  /**
   * Returns the total item count from "Total: N" in the pagination footer.
   * Returns 0 if no pagination element is present on the page.
   */
  private async getPaginationTotal(): Promise<number> {
    if (await this.paginationWrapper.count() === 0) return 0;
    const text = await this.paginationText.first().innerText().catch(() => '');
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Increases the pagination "Show" dropdown to the largest available option (e.g. 100).
   * No-op if no pagination is present.
   */
  private async trySetMaxPageSize(): Promise<void> {
    if (await this.paginationWrapper.count() === 0) return;
    await this.paginationWrapper.locator('.select-amount [data-placeholder]').click();
    const options = this.dropdownOptions;
    const nums = (await options.allInnerTexts())
      .map(t => parseInt(t.trim(), 10))
      .filter(n => !isNaN(n))
      .sort((a, b) => b - a);
    if (nums.length > 0) {
      await options.filter({ hasText: new RegExp(`^\\s*${nums[0]}\\s*$`) }).first().click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Finds and clicks the first row matching searchText across all pages of a paginated list.
   *
   * Algorithm:
   *  1. Try to find the item on the current page.
   *  2. If not found and "Total" > current "Show" count → increase "Show" to max (e.g. 100).
   *  3. If still not found → iterate through pagination pages via the "next" button.
   *  4. Throw if the item is not found after all pages are exhausted.
   *
   * Use this in subclasses for any paginated list: companies, projects, tasks, users, etc.
   */
  protected async findAndClickPaginatedItem(rowLocator: Locator, searchText: string): Promise<void> {
    const searchLower = searchText.trim().toLowerCase();

    const tryFind = async (): Promise<boolean> => {
      await rowLocator.first().waitFor({ state: 'attached', timeout: 10000 });
      const match = rowLocator.filter({ hasText: new RegExp(`^\\s*${searchLower}\\s*$`, 'i') });
      if (await match.count() > 0) {
        await match.first().click();
        return true;
      }
      return false;
    };

    if (await tryFind()) return;

    const total = await this.getPaginationTotal();
    const showRaw = await this.paginationWrapper
      .locator('.select-amount .preview')
      .innerText()
      .catch(() => '0');
    const currentShow = parseInt(showRaw.trim(), 10) || 0;

    if (total > currentShow) {
      await this.trySetMaxPageSize();
      if (await tryFind()) return;
    }

    // Paginate through remaining pages
    const nextBtn = this.paginationWrapper.locator('.btn-next');
    while ((await nextBtn.count()) > 0 && (await nextBtn.isVisible())) {
      await nextBtn.click();
      if (await tryFind()) return;
    }

    throw new Error(`"${searchText}" not found in paginated list`);
  }

  /**
   * Finds a row that contains a name cell matching `name`, then clicks the
   * three-dots / actions menu button inside that row.
   * Replaces Selenium findItemAndOpenThreeDotsMenu().
   */
  async findItemAndOpenThreeDotsMenu(name: string, nameCss: string): Promise<void> {
    const nameCells = this.page.locator(nameCss);
    await nameCells.first().waitFor({ state: 'visible', timeout: 10000 });

    const count = await nameCells.count();
    for (let i = 0; i < count; i++) {
      const cell = nameCells.nth(i);
      const text  = (await cell.innerText()).trim();
      const title = await cell.getAttribute('title');
      // Match by innerText, title attribute, or innerText of nested [title] element
      const nestedTitle = await cell.locator(`[title="${name}"]`).count() > 0;

      if (text === name || title === name || text.includes(name) || nestedTitle) {
        // Navigate to the closest ancestor row, then click its dots button
        const dotsBtn = cell.locator(
          'xpath=ancestor-or-self::*[contains(@class,"table-document__row") or contains(@class,"item-info-list")][1]'
        ).locator('.dots-actions, .dots-btn, [data-testid="data-actions"]').first();

        if (await dotsBtn.count() > 0) {
          await dotsBtn.click();
          await this.page.waitForTimeout(500);
          return;
        }
      }
    }
    throw new Error(`Cannot find dots menu for item "${name}" (CSS: ${nameCss})`);
  }

  /**
   * Alias for waitForSuccess() — Selenium compat shim.
   */
  async notificationCheck(): Promise<void> {
    await this.waitForSuccess();
  }

  /**
   * Waits until at least `minCount` elements matching the locator/selector are attached.
   * Replaces Selenium waitListDate().
   */
  async waitListDate(locatorOrCss: Locator | string, minCount = 1): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    // Wait for the Nth element (0-based) to be attached — this implies at least minCount exist.
    await expect(loc.nth(minCount - 1)).toBeAttached({ timeout: 15000 });
  }

  /**
   * Returns all inner texts for elements matching the locator or CSS selector.
   * Replaces returnArrayOfItems() / getLocatorsTextArray().
   */
  async returnArrayOfItems(locatorOrCss: Locator | string): Promise<string[]> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    const elements = await loc.all();
    const pairs = await Promise.all(
      elements.map(async el => ({ visible: await el.isVisible(), text: await el.innerText() }))
    );
    return pairs.filter(p => p.visible).map(p => p.text.trim());
  }

  /**
   * Alias for returnArrayOfItems() — accepts CSS string.
   */
  async getLocatorsTextArray(css: string): Promise<string[]> {
    return this.returnArrayOfItems(css);
  }

  /**
   * Returns the count of elements matching the locator/CSS.
   * Replaces numberOfItemsInTheList().
   */
  async numberOfItemsInTheList(locatorOrCss: Locator | string): Promise<number> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    return loc.count();
  }

  /**
   * Returns inner text of the first matching element.
   * Replaces Selenium getElementText().
   */
  async getElementText(locatorOrCss: Locator | string, index = 0): Promise<string> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    return (await loc.nth(index).innerText()).trim();
  }

  /**
   * For each item name in the array: finds its row, opens the
   * "..." (dots-actions) menu in that row, and clicks #selectItem to multi-select it.
   * Replaces Selenium checkElFromArrayInList().
   *
   * Handles custom Angular components (e.g. nested-ellipsis-content) where the
   * name is exposed only via [title] attribute, not as innerText of the cell.
   */
  async checkElFromArrayInList(items: string[], locatorOrCss: Locator | string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await loc.first().waitFor({ state: 'attached', timeout: 15000 });
    const allCells = await loc.all();

    for (const cell of allCells) {
      const text = (await cell.innerText()).trim();

      if (items.some(item => text.includes(item))) {
        await cell.scrollIntoViewIfNeeded();
        // Go up to the parent ul.item-info-list row
        const row = cell.locator('xpath=ancestor::ul[contains(@class,"item-info-list")][1]');
        // Click the dots menu li inside this row
        await row.locator('li.dots-actions, li#dotsMenu').click();
        // Click #selectItem scoped to this row's open menu
        await row.locator('#selectItem').click();
      }
    }
  }

  private _seqOrigFirst  = '';
  private _seqOrigSecond = '';

  /**
   * Drags the first item in the list onto the second item (sequence change).
   * Captures the original texts of both items so checkSequence() can verify the swap.
   * Replaces Selenium sequenceChange().
   */
  async sequenceChange(locatorOrCss: Locator | string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await expect(loc.nth(1)).toBeAttached();
    const src = loc.nth(0);
    const dst = loc.nth(1);
    this._seqOrigFirst  = (await src.innerText()).trim().split('\n')[0].trim();
    this._seqOrigSecond = (await dst.innerText()).trim().split('\n')[0].trim();
    const srcBox = await src.boundingBox();
    const dstBox = await dst.boundingBox();
    if (!srcBox || !dstBox) throw new Error('sequenceChange: elements have no bounding box');
    await this.page.mouse.move(srcBox.x + srcBox.width / 2, srcBox.y + srcBox.height / 2);
    await this.page.mouse.down();
    await this.page.mouse.move(dstBox.x + dstBox.width / 2, dstBox.y + dstBox.height / 2, { steps: 10 });
    await this.page.mouse.up();
    await this.page.waitForTimeout(500);
  }

  /**
   * Verifies that the first two items swapped positions after sequenceChange().
   * Replaces Selenium checkSequence().
   * NOTE: must call sequenceChange() first — it stores the original order.
   */
  async checkSequence(locatorOrCss: Locator | string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await expect(loc.nth(1)).toBeAttached();
    const newFirst  = (await loc.nth(0).innerText()).trim().split('\n')[0].trim();
    const newSecond = (await loc.nth(1).innerText()).trim().split('\n')[0].trim();
    expect(newFirst).toBe(this._seqOrigSecond);
    expect(newSecond).toBe(this._seqOrigFirst);
  }

  /**
   * Sorts a table column and verifies the order.
   * Replaces Selenium sortItems().
   * @param descending - true = click once (desc), false = click twice (asc)
   * @param returnArray - if true, returns the items array rather than asserting
   * @param sortBtnCss - CSS for the sort button to click
   * @param dataCss - CSS for the data cells to read
   * @param numeric - if true, compare as numbers
   */
  async sortItems(
    descending: boolean,
    returnArray: boolean,
    sortBtnCss: string | undefined,
    dataCss: string | undefined,
    numeric = false,
  ): Promise<boolean | string[]> {
    if (!sortBtnCss || !dataCss) return returnArray ? [] : false;
    const sortBtn = this.page.locator(sortBtnCss).first();
    await sortBtn.click();
    if (!descending) await sortBtn.click();
    await this.page.waitForLoadState('networkidle');
    const cells = this.page.locator(dataCss);
    const texts = (await cells.allInnerTexts()).map(t => t.trim()).filter(Boolean);
    console.log(texts, "TESTTS");
    
    if (returnArray) return texts;
    const sorted = [...texts].sort(numeric
      ? (a, b) => Number(a.replace(/\D/g, '')) - Number(b.replace(/\D/g, ''))
      : (a, b) => b.localeCompare(a, undefined, { ignorePunctuation: true })
    );
    if (!descending) {console.log(JSON.stringify(texts), JSON.stringify(sorted.reverse()), "TESTSORTED222"); return JSON.stringify(texts) === JSON.stringify(sorted);}
    console.log(JSON.stringify(texts), JSON.stringify(sorted.reverse()), "TESTSORTED");
    
    return JSON.stringify(texts) === JSON.stringify(sorted.reverse());
  }

  /**
   * Opens a project by searching for it by name in the projects list.
   * For CA/PM/Member/Viewer roles: clicks the sidebar "Projects" nav link.
   * For SA role (company param required): navigates via Companies → company row → project row.
   * Both lists support pagination via findAndClickPaginatedItem().
   *
   * Usage:
   *   await this.openProject({ projectName: 'ColorjobAT' });                          // non-SA
   *   await this.openProject({ projectName: 'ColorjobAT', company: 'Terenbro' });     // SA
   */
  async openProject(options: { projectName: string; company?: string; showAll?: boolean }): Promise<void> {
    const { projectName, company, showAll = true } = options;

    const sidebar            = this.page.locator('app-sidebar');
    const companiesNavLink   = sidebar.getByRole('link', { name: 'Companies' });
    const projectsNavBtn     = sidebar.getByRole('link', { name: 'Projects' });
    const nameCell           = this.page.locator('td[data-testid="data-name"]');
    const toggleVisibilityBtn = this.page.locator('.toolbar-btn.ghost.toolbar-toggle');

    if (company) {
      // SA role: navigate via Companies sidebar link, then find company in (possibly paginated) list
      await companiesNavLink.click();
      await this.page.waitForLoadState('networkidle');
      await this.findAndClickPaginatedItem(nameCell, company);
      // Wait for the company's project page to render (URL changes from /companies to /company/ID/...)
      await this.page.waitForURL(/\/company\/\d+/, { timeout: 15000 });
      await this.page.waitForLoadState('networkidle');
    } else {
      // All other roles: use the Projects nav button
      await projectsNavBtn.click();
      await this.page.waitForLoadState('networkidle');
    }

    // Show all projects (including completed) if the visibility toggle is present
    if (showAll && (await toggleVisibilityBtn.count()) > 0) {
      const title = (await toggleVisibilityBtn.getAttribute('title')) ?? '';
      if (title.toLowerCase().includes('show')) {
        await toggleVisibilityBtn.click();
        await this.page.waitForLoadState('networkidle');
      }
    }

    // Find project in (possibly paginated) list
    await this.findAndClickPaginatedItem(nameCell, projectName);
  }
}
