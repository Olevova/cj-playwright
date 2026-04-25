import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';

export class TableComponent {
  private readonly page: Page;

  // ── Row / cell locators ───────────────────────────────────────────────────
  private readonly rows:            Locator;
  /** Three-dots trigger inside a row */
  private readonly rowActionsMenu:  Locator;
  /** Menu items revealed after opening a row three-dots menu */
  private readonly menuItems:       Locator;
  /** Menu option buttons with known data-testids */
  private readonly menuDeleteBtn:   Locator;
  private readonly menuEditBtn:     Locator;
  private readonly menuArchiveBtn:  Locator;
  private readonly menuUnarchiveBtn:Locator;
  private readonly menuSelectBtn:   Locator;

  // ── Pagination locators ───────────────────────────────────────────────────
  private readonly paginationCtrl:    Locator;
  private readonly paginationTotal:   Locator;
  private readonly dropdownOptions:   Locator;

  // ── Multi-select / bulk-action locators ───────────────────────────────────
  private readonly headerCheckbox:  Locator;
  private readonly rowCheckboxes:   Locator;
  /** Bulk-delete button — identified by data-testid */
  private readonly bulkDeleteBtn:   Locator;
  /** Bulk-cancel button — identified by data-testid */
  private readonly bulkCancelBtn:   Locator;
  /** Bulk counter element */
  private readonly bulkCounter:     Locator;

  // ── Table state locators ──────────────────────────────────────────────────
  private readonly emptyTable:     Locator;
  private readonly emptyTableTitle:Locator;
  private readonly confirmDeleteBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    // Rows
    this.rows           = page.locator('tr.data-table__row');
    this.rowActionsMenu = page.getByTestId('data-actions');
    this.menuItems      = page.locator('.editMenuList__item, .dots-btn-menu__item');

    // Menu buttons with data-testid (preferred over CSS)
    this.menuDeleteBtn    = page.getByTestId('menu-delete-btn');
    this.menuEditBtn      = page.getByTestId('menu-edit-btn');
    this.menuArchiveBtn   = page.getByTestId('menu-archive-btn');
    this.menuUnarchiveBtn = page.getByTestId('menu-unArchive-btn');
    this.menuSelectBtn    = page.getByTestId('menu-select-btn');

    // Pagination
    this.paginationCtrl  = page.locator('.selectAmount');
    this.paginationTotal = page.locator('.total-item-text');
    this.dropdownOptions = page.locator('app-custom-select-option .option');

    // Multi-select / bulk-actions with data-testid
    this.headerCheckbox   = page.locator('th.data-table__header-checkbox input[type="checkbox"]');
    this.rowCheckboxes    = page.locator('td.data-table__row-checkbox input[type="checkbox"]');
    this.bulkDeleteBtn    = page.getByTestId('bulk-delete-btn');
    this.bulkCancelBtn    = page.getByTestId('bulk-cancel-btn');
    this.bulkCounter      = page.locator('app-bulk-actions-bar span');

    // Empty state
    this.emptyTable       = page.locator('.data-table__empty');
    this.emptyTableTitle  = page.locator('.data-table__empty .data-table__empty-title');
    this.confirmDeleteBtn = page.locator('app-confirm-action-modal .btn-delete');
  }

  // ── Row count ─────────────────────────────────────────────────────────────

  async getRowCount(): Promise<number> {
    return this.rows.count();
  }

  /** Asserts the table is currently empty. */
  async checkTableEmpty(): Promise<void> {
    await expect(this.emptyTable).toBeVisible();
  }

  // ── Pagination ────────────────────────────────────────────────────────────

  /**
   * Ensures the pagination page-size dropdown is set to `target` when total > threshold.
   * Replaces ensurePaginationSize() from base.js.
   * @returns true if pagination was changed, false if control absent or not needed.
   */
  async ensurePaginationSize(target = '100', threshold = 20): Promise<boolean> {
    if (await this.paginationCtrl.count() === 0) return false;
    const totalText = await this.paginationTotal.innerText();
    const total     = Number(totalText.trim().split(' ').at(-1));
    if (total <= threshold) return false;
    await this.paginationCtrl.click();
    await this.dropdownOptions.filter({ hasText: target }).click();
    return true;
  }

  /**
   * Returns the total count from the pagination counter, or DOM row count when
   * no pagination control is present. Expands to 100 rows per page automatically.
   * Replaces getCountAndVerify() + numberOfItems() from base.js.
   */
  async getCountAndVerify(): Promise<number> {
    if (await this.paginationTotal.count() === 0) {
      return this.rows.count();
    }
    const totalText    = await this.paginationTotal.innerText();
    const counterTotal = Number(totalText.trim().split(' ').pop());
    let rowCount       = await this.rows.count();

    if (rowCount < counterTotal) {
      await this.ensurePaginationSize('100');
      rowCount = await this.rows.count();
    }
    if (rowCount < counterTotal) return counterTotal; // still paginated
    await expect(this.rows).toHaveCount(counterTotal);
    return counterTotal;
  }

  /**
   * Simpler version: reads total from pagination text (or row count if absent).
   * Replaces numberOfItems() from base.js.
   */
  async getTotalCount(): Promise<number> {
    if (await this.paginationTotal.count() === 0) {
      return this.rows.count();
    }
    const text = await this.paginationTotal.innerText();
    return Number(text.trim().split(' ').pop());
  }

  // ── Row menu ──────────────────────────────────────────────────────────────

  /**
   * Opens the three-dots actions menu of the row containing `rowText`.
   * Replaces findItemAndOpenThreeDotsMenuInTable().
   */
  async openRowMenu(rowText: string): Promise<void> {
    const row = this.rows.filter({ hasText: rowText });
    await row.getByTestId('data-actions').click();
  }

  /**
   * Clicks a known menu option using semantic data-testid locators.
   * Falls back to text matching for custom/unknown options.
   * Replaces selectRowMenuOption().
   */
  async selectMenuOption(optionText: string): Promise<void> {
    const key = optionText.trim().toLowerCase();
    const map: Record<string, Locator> = {
      delete:    this.menuDeleteBtn,
      edit:      this.menuEditBtn,
      select:    this.menuSelectBtn,
      archive:   this.menuArchiveBtn,
      unarchive: this.menuUnarchiveBtn,
    };
    if (map[key]) {
      await expect(map[key]).toBeVisible();
      await map[key].click();
    } else {
      await this.menuItems.filter({ hasText: new RegExp(`^\\s*${optionText}\\s*$`, 'i') }).click();
    }
  }

  /** Convenience: open the row menu and click the desired option. */
  async openRowMenuAndSelect(rowText: string, optionText: string): Promise<void> {
    await this.openRowMenu(rowText);
    await this.selectMenuOption(optionText);
  }

  /**
   * Opens the three-dots menu for a row, collects all menu-item texts, and returns them.
   * Optionally closes the menu afterwards.
   * Replaces openItemMenuAndGetOptions() from base.js.
   */
  async getRowMenuOptions(rowText: string, closeAfter = false): Promise<string[]> {
    await this.openRowMenu(rowText);
    await expect(this.menuItems.first()).toBeVisible();
    const texts = await this.menuItems.allInnerTexts();
    if (closeAfter) {
      // Re-click the actions trigger to close the menu
      await this.rows.filter({ hasText: rowText }).getByTestId('data-actions').click();
    }
    return texts.map(t => t.trim()).filter(Boolean);
  }

  // ── Multi-select / bulk actions ───────────────────────────────────────────

  /**
   * Clicks the header checkbox to select all visible rows.
   * Returns the number of now-selected rows.
   * Replaces selectAllItemsInColumn() from base.js.
   */
  async selectAllItems(): Promise<number> {
    await this.headerCheckbox.click();
    const count = await this.rowCheckboxes.count();
    await expect(this.rowCheckboxes.first()).toBeChecked();
    return count;
  }

  /**
   * Clicks the bulk-delete button and confirms in the modal.
   * Replaces bulkDeleteSelected() from base.js.
   */
  async bulkDeleteSelected(): Promise<void> {
    await this.bulkDeleteBtn.click();
    // Confirm in the confirmation modal
    await this.confirmDeleteBtn.click();
  }

  /** Cancels the current multiselect state. Replaces cancelMultiSelect(). */
  async cancelMultiSelect(): Promise<void> {
    await this.bulkCancelBtn.click();
  }

  /**
   * Reads the number shown in the bulk-actions counter bar.
   * Asserts it equals `expected` if provided.
   * Replaces checkCounter() from base.js.
   */
  async getBulkCounter(): Promise<number> {
    const text  = await this.bulkCounter.innerText();
    const parts = text.split(':');
    if (parts.length < 2) throw new Error(`Unexpected counter text: "${text}"`);
    return Number(parts[1].trim());
  }

  async checkBulkCounter(expected: number): Promise<void> {
    const actual = await this.getBulkCounter();
    expect(actual).toBe(expected);
  }

  // ── Row data extraction ───────────────────────────────────────────────────

  /**
   * Finds the row whose `searchColumnTestId` cell matches `searchValue` and
   * returns an object with all requested column values keyed by testid-without-prefix.
   * Replaces getRowDataByValue() from tableComponent.js.
   */
  async getRowDataByColumn(
    searchValue: string,
    searchColumnTestId: string,
    columnTestIds: string[]
  ): Promise<Record<string, string>> {
    const searchCells = this.page.locator(
      `tr.data-table__row td[data-testid="${searchColumnTestId}"]`
    );
    await expect(searchCells.first()).toBeVisible();
    const count = await searchCells.count();

    for (let i = 0; i < count; i++) {
      const cellText = (await searchCells.nth(i).innerText()).trim();
      if (cellText === searchValue.trim()) {
        const row    = searchCells.nth(i).locator('xpath=./ancestor::tr');
        const result: Record<string, string> = {};
        for (const testId of columnTestIds) {
          const key = testId.replace(/^data-/, '');
          try {
            result[key] = (await row.locator(`td[data-testid="${testId}"]`).innerText()).trim();
          } catch {
            result[key] = '';
          }
        }
        return result;
      }
    }
    throw new Error(`No row found with "${searchValue}" in column "${searchColumnTestId}"`);
  }

  /**
   * Returns the value of a single cell identified by its data-testid in the row
   * that contains `rowText`.
   */
  async getCellText(rowText: string, columnTestId: string): Promise<string> {
    const row = this.rows.filter({ hasText: rowText });
    return (await row.locator(`td[data-testid="${columnTestId}"]`).innerText()).trim();
  }

  /**
   * Selects items from the list by opening each row menu and clicking "Select".
   * Replaces checkElFromArrayInListNewTable() from tableComponent.js.
   */
  async selectItemsFromList(items: string[], rowCellLocator: Locator): Promise<void> {
    const remaining   = [...items];
    const maxIterations = items.length;
    let iterations    = 0;

    while (remaining.length > 0 && iterations < maxIterations) {
      iterations++;
      const cells = await rowCellLocator.all();
      let found = false;

      for (const [index, cell] of cells.entries()) {
        let text: string;
        try { text = (await cell.innerText()).trim(); } catch { continue; }
        if (!remaining.includes(text)) continue;

        // Click three-dots for this row index
        await this.rowActionsMenu.nth(index).click();
        await this.menuSelectBtn.click();

        const idx = remaining.indexOf(text);
        if (idx > -1) remaining.splice(idx, 1);
        found = true;
        break;
      }
      if (!found) break;
    }
    if (remaining.length > 0) {
      throw new Error(`Items not found in table: ${remaining.join(', ')}`);
    }
  }

  // ── Column header / sort ──────────────────────────────────────────────────

  /**
   * Clicks a sortable column header identified by `data-testid`.
   */
  async clickColumnHeader(columnTestId: string): Promise<void> {
    await this.page.locator(`th[data-testid="${columnTestId}"]`).click();
  }

  /**
   * Clicks the sort icon inside a column header identified by `data-testid`.
   */
  async clickSortIcon(columnTestId: string): Promise<void> {
    await this.page.locator(`th[data-testid="${columnTestId}"] svg.sort-icon`).click();
  }

  // ── Scroll helpers ────────────────────────────────────────────────────────

  /**
   * Returns true if the element identified by cssSelector has a vertical scrollbar.
   */
  async hasVerticalScroll(cssSelector: string): Promise<boolean> {
    const el = this.page.locator(cssSelector).first();
    await el.waitFor({ state: 'visible' });
    return this.page.evaluate((sel: string) => {
      const node = document.querySelector(sel);
      if (!node) return false;
      return node.scrollHeight > node.clientHeight;
    }, cssSelector);
  }

  /**
   * Scrolls an infinite-scroll table to the bottom by repeating incremental
   * scrollTop increments until the position stops changing.
   */
  async scrollTableToEnd(cssSelector: string): Promise<void> {
    const el = this.page.locator(cssSelector).first();
    await el.waitFor({ state: 'visible' });
    const containerSel = `${cssSelector} .ng-native-scrollbar-hider, ${cssSelector}`;
    let previousHeight = -1;
    let currentHeight = 0;

    while (previousHeight !== currentHeight) {
      previousHeight = currentHeight;
      const nextScroll = Math.floor((currentHeight * 110) / 100);
      currentHeight = await this.page.evaluate(
        ({ sel, scrollTo }: { sel: string; scrollTo: number }) => {
          const node = document.querySelector(sel);
          if (!node) return 0;
          node.scrollTop = scrollTo;
          return node.scrollTop;
        },
        { sel: containerSel, scrollTo: nextScroll }
      );
      await this.page.waitForTimeout(500);
    }
  }

  /**
   * Selenium compat alias for selectItemsFromList.
   * Iterates items in the array, finds each row by text in the given locator/CSS, and
   * opens its three-dots menu → clicks "Select" to add it to the multi-select batch.
   */
  async checkElFromArrayInListNewTable(items: string[], locatorOrCss: Locator | string): Promise<void> {
    const loc = typeof locatorOrCss === 'string' ? this.page.locator(locatorOrCss) : locatorOrCss;
    await this.selectItemsFromList(items, loc);
  }
}
