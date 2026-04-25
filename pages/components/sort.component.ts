import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

export class SortComponent extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Clicks the sort icon in a table column header by data-testid.
   */
  async clickTableHeaderSort(columnTestId: string): Promise<void> {
    const sortIcon = this.page.locator(`th[data-testid="${columnTestId}"] svg.sort-icon`);
    await sortIcon.waitFor({ state: 'visible' });
    await sortIcon.click();
  }

  /**
   * Clicks a sort icon (by testid string or CSS locator string), collects cell texts,
   * and checks whether they are sorted in ascending or descending order.
   *
   * @param descending - true = descending order expected
   * @param returnArray - if true, returns the raw array of texts
   * @param sortIconLocator - data-testid string for the column header
   * @param locatorElements - CSS selector for the cells to collect
   * @param numberPart - if true, compare only the numeric part of each string
   */
  async sortTableItems(
    descending = true,
    returnArray = false,
    sortIconLocator: string,
    locatorElements: string,
    numberPart = false
  ): Promise<boolean | string[]> {
    await this.clickTableHeaderSort(sortIconLocator);

    const cells = this.page.locator(locatorElements);
    await cells.first().waitFor({ state: 'visible' });
    const items = await cells.allInnerTexts();

    if (returnArray) return items;

    const isNumber = items.every(item => !isNaN(Number(item)));

    if (isNumber) {
      const numbers = items.map(Number);
      return descending
        ? numbers.every((v, i, a) => i === 0 || v <= a[i - 1])
        : numbers.every((v, i, a) => i === 0 || v >= a[i - 1]);
    }

    if (numberPart) {
      const getNum = (s: string) => parseInt((s.match(/\d+/) ?? ['0'])[0], 10);
      return items.every((v, i, a) =>
        i === 0 || (descending ? getNum(v) <= getNum(a[i - 1]) : getNum(v) >= getNum(a[i - 1]))
      );
    }

    return descending
      ? items.every((v, i, a) => i === 0 || v.toLowerCase() <= a[i - 1].toLowerCase())
      : items.every((v, i, a) => i === 0 || v.toLowerCase() >= a[i - 1].toLowerCase());
  }

  /**
   * Sorts items where values contain strings with trailing numbers.
   */
  async sortTableItemsWithStringAndNumber(
    max = true,
    returnArray = false,
    sortIconLocator: string,
    locatorElements: string,
    regex = /-[a-zA-Z](\d+)$/
  ): Promise<boolean | string[]> {
    await this.clickTableHeaderSort(sortIconLocator);

    const cells = this.page.locator(locatorElements);
    await cells.first().waitFor({ state: 'visible' });
    const items = await cells.allInnerTexts();

    if (returnArray) return items;

    const extractNumber = (id: string): number => {
      const match = id.trim().match(regex);
      return match ? Number(match[1]) : NaN;
    };

    return max
      ? items.every((v, i, a) => i === 0 || extractNumber(v) <= extractNumber(a[i - 1]))
      : items.every((v, i, a) => i === 0 || extractNumber(v) >= extractNumber(a[i - 1]));
  }

  /**
   * Sorts items by date and checks the order.
   */
  async sortTableByDate(
    descending = true,
    returnArray = false,
    sortIconLocator: string,
    locatorElements: string,
    dateFormat: 'MM.DD.YY' | 'DD.MM.YY' | 'auto' = 'MM.DD.YY'
  ): Promise<boolean | string[]> {
    await this.clickTableHeaderSort(sortIconLocator);

    const cells = this.page.locator(locatorElements);
    await cells.first().waitFor({ state: 'visible' });
    const items = (await cells.allInnerTexts()).map(t => t.trim());

    if (returnArray) return items;

    const dates = items.map(d => this.parseDateString(d, dateFormat)).filter((d): d is Date => d !== null);

    if (dates.length === 0) return false;

    return descending
      ? dates.every((v, i, a) => i === 0 || v.getTime() <= a[i - 1].getTime())
      : dates.every((v, i, a) => i === 0 || v.getTime() >= a[i - 1].getTime());
  }
}
