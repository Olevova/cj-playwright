import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';

export class SearchComponent {
  private readonly page: Page;
  private readonly searchInput: Locator;
  private readonly clearIcon: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByTestId('query-search').locator('input')
      .or(page.locator('.search-input'));
    this.clearIcon = page.locator('.clear-icon');
  }

  /**
   * Clears the search input using the clear (×) icon if present.
   */
  async clearInputByIcon(): Promise<void> {
    if (await this.clearIcon.isVisible()) {
      await this.clearIcon.click();
      await expect(this.searchInput).toHaveValue('');
    }
  }

  /**
   * Enters text into the search input and waits for the value to appear.
   */
  async enter(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await expect(this.searchInput).toHaveValue(text);
  }

  /**
   * Searches for text and returns matching row locators.
   */
  async searchAndGetRows(text: string, rowLocator: string): Promise<Locator[]> {
    await this.enter(text);
    const rows = this.page.locator(rowLocator);
    await rows.first().waitFor({ state: 'visible' });
    return rows.all();
  }
}
