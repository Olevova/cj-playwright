import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class FilterComponent extends BasePage {
  private readonly filterPanelBtn: Locator;
  private readonly filterPanelForm: Locator;
  private readonly clearFiltersBtn: Locator;
  private readonly filterDropdownOptions: Locator;
  private readonly filterClearIcon: Locator;

  constructor(page: Page) {
    super(page);
    this.filterPanelBtn = page.locator('.filters-btn');
    this.filterPanelForm = page.locator('.filters-form, app-filters-panel .filters-panel');
    this.clearFiltersBtn = page.locator('.filters-icon.close-icon-forCheck, .clear-filters-btn');
    this.filterDropdownOptions = page.locator('app-custom-select-option .option');
    this.filterClearIcon       = page.locator('.filters-icon.close-icon-forCheck');
  }

  /** Opens the filter panel. */
  async openFilterPanel(): Promise<void> {
    await this.filterPanelBtn.click();
    await expect(this.filterPanelForm.first()).toBeVisible();
  }

  /** Closes the filter panel. */
  async closeFilterPanel(): Promise<void> {
    await this.filterPanelBtn.click();
    await expect(this.filterPanelForm.first()).toBeHidden();
  }

  /**
   * Clears all active filters via the clear-all button.
   */
  async clearAllFilters(): Promise<void> {
    await this.clearFiltersBtn.waitFor({ state: 'visible' });
    await this.clearFiltersBtn.click();
    await this.clearFiltersBtn.waitFor({ state: 'detached' });
  }

  /**
   * Selects an option in a filter dropdown.
   * @param dropdownTitle - Placeholder text identifying the dropdown.
   * @param item - Option text to select.
   */
  async selectFilterOption(dropdownTitle: string, item: string): Promise<void> {
    await this.selectFromDropdown(dropdownTitle, item);
  }

  /**
   * Waits for a filter selector (identified by placeholder) to disappear.
   */
  async waitForFilterSelectorDisappear(placeholder: string, timeout = 10000): Promise<void> {
    const locator = this.page.locator(
      `app-custom-select [data-placeholder="${placeholder}"] + svg`
    );
    try {
      await locator.waitFor({ state: 'visible', timeout });
      await locator.waitFor({ state: 'detached', timeout });
    } catch {
      // Already gone or never appeared
    }
  }

  /**
   * Clears all active filters and waits for a minimum number of rows to appear.
   * Replaces clearFilterForm() from base.js.
   */
  async clearFilterForm(rowLocator?: string, minRows = 1): Promise<void> {
    await this.clearAllFilters();
    if (rowLocator) {
      await this.page.locator(rowLocator).nth(minRows - 1).waitFor({ state: 'visible' });
    }
  }

  /**
   * Clicks the filter clear icon (the X badge on the filter button) and waits for it to disappear.
   * Replaces clearFilterFormByIcon() from base.js.
   * @returns true if the icon was found and clicked, false if not present
   */
  async clearFilterFormByIcon(timeout = 5000): Promise<boolean> {
    const visible = await this.filterClearIcon.isVisible().catch(() => false);
    if (!visible) return false;
    await this.filterClearIcon.click();
    await this.filterClearIcon.waitFor({ state: 'detached', timeout }).catch(() => {});
    return true;
  }

  /**
   * Clears a single filter dropdown by clicking its clear (X) icon.
   * Replaces clearFilterFormInput() from base.js.
   * @param dropdownTitle - placeholder text of the dropdown to clear
   */
  async clearFilterFormInput(dropdownTitle: string): Promise<void> {
    const clearIcon = this.page.locator(
      `app-custom-select [data-placeholder="${dropdownTitle}"] + svg`
    );
    await clearIcon.waitFor({ state: 'visible' });
    await clearIcon.click();
    await this.page.waitForFunction(
      (placeholder: string) => {
        const el = document.querySelector<HTMLElement>(
          `app-custom-select [data-placeholder="${placeholder}"]`
        );
        return !el || !el.getAttribute('data-has-content');
      },
      dropdownTitle,
      { timeout: 5000 }
    );
  }
}
