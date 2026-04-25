import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';

export class EmptyTableComponent {
  private readonly page: Page;
  private readonly emptyTable: Locator;
  private readonly emptyTableTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emptyTable = page.locator('.data-table__empty');
    this.emptyTableTitle = page.locator('.data-table__empty .data-table__empty-title');
  }

  /**
   * Returns true if the empty-table placeholder is visible.
   */
  async isEmpty(timeout = 1000): Promise<boolean> {
    try {
      await this.emptyTable.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Returns the trimmed text of the empty-table title paragraph.
   */
  async getEmptyText(timeout = 1000): Promise<string> {
    await this.emptyTableTitle.waitFor({ state: 'visible', timeout });
    return (await this.emptyTableTitle.innerText()).trim();
  }

  /** Asserts the table empty placeholder is visible. */
  async checkTableEmpty(): Promise<void> {
    await expect(this.emptyTable).toBeVisible();
  }
}
