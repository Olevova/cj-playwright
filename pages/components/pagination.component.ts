import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

export class PaginationComponent extends BasePage {
  private readonly paginationListItem: Locator;
  private readonly paginationBtnNextPage: Locator;
  private readonly paginationSelectAmountItems: Locator;
  private readonly projectNameWrapper: Locator;
  private readonly tableNameCell: Locator;
  private readonly dropDownOptions: Locator;
  private readonly baseTitleTableCompanyText: Locator;

  constructor(page: Page) {
    super(page);
    this.paginationListItem          = page.locator('.pagination-list__item:not(.hidden)');
    this.paginationBtnNextPage       = page.locator('#btnNextPage');
    this.paginationSelectAmountItems = page.locator('.selectAmount');
    this.projectNameWrapper          = page.locator('.project-name__wrapper');
    this.tableNameCell               = page.locator('tr.data-table__row td[data-testid="data-name"]');
    this.dropDownOptions             = page.locator('app-custom-select-option');
    this.baseTitleTableCompanyText   = page.locator('.company-name');
  }

  async waitListAndCheckPagination(firstElName: string, locator?: Locator): Promise<void> {
    let effectiveLocator = locator ?? this.projectNameWrapper;
    try {
      await effectiveLocator.first().waitFor({ state: 'attached', timeout: 2000 });
    } catch {
      effectiveLocator = this.tableNameCell;
      await effectiveLocator.first().waitFor({ state: 'attached', timeout: 2000 });
    }
    let waitTime = 0;
    do {
      await this.waitListDate(effectiveLocator, 1);
      const currentText = await effectiveLocator.first().innerText();
      if (currentText === firstElName) {
        await this.page.waitForTimeout(1000);
        waitTime += 1;
      } else {
        break;
      }
    } while (waitTime < 5);
  }

  async executionOfPagination(locator?: Locator): Promise<void> {
    let effectiveLocator = locator ?? this.tableNameCell;
    try {
      await effectiveLocator.first().waitFor({ state: 'attached', timeout: 10000 });
    } catch {
      try {
        await this.baseTitleTableCompanyText.first().waitFor({ state: 'attached', timeout: 2000 });
        effectiveLocator = this.baseTitleTableCompanyText;
      } catch {
        await this.tableNameCell.first().waitFor({ state: 'attached', timeout: 2000 });
        effectiveLocator = this.tableNameCell;
      }
    }
    const firstElName = await effectiveLocator.first().innerText();
    await this.paginationListItem.nth(0).scrollIntoViewIfNeeded();
    await this.paginationListItem.nth(1).click();
    if (effectiveLocator !== this.tableNameCell) {
      await this.waitListAndCheckPagination(firstElName, effectiveLocator);
    } else {
      await this.waitListAndCheckPagination(firstElName);
    }
  }

  async executionOfArrowPagination(locator?: Locator): Promise<void> {
    let effectiveLocator = locator ?? this.tableNameCell;
    try {
      await effectiveLocator.first().waitFor({ state: 'attached', timeout: 2000 });
    } catch {
      try {
        await this.baseTitleTableCompanyText.first().waitFor({ state: 'attached', timeout: 2000 });
        effectiveLocator = this.baseTitleTableCompanyText;
      } catch {
        await this.tableNameCell.first().waitFor({ state: 'attached', timeout: 2000 });
        effectiveLocator = this.tableNameCell;
      }
    }
    const firstElName = await effectiveLocator.first().innerText();
    let paginationArrow: Locator;
    try {
      await this.paginationBtnNextPage.waitFor({ state: 'attached', timeout: 2000 });
      paginationArrow = this.paginationBtnNextPage;
    } catch {
      paginationArrow = this.page.locator('[class*="btn-next"], [id*="btn-next"]');
    }
    await paginationArrow.scrollIntoViewIfNeeded();
    await paginationArrow.click();
    if (effectiveLocator !== this.tableNameCell) {
      await this.waitListAndCheckPagination(firstElName, effectiveLocator);
    } else {
      await this.waitListAndCheckPagination(firstElName);
    }
  }

  async executionOfMenuPagination(numberofel: number): Promise<void> {
    const optionText = String(numberofel);
    try {
      await this.baseTitleTableCompanyText.first().waitFor({ state: 'attached', timeout: 2000 });
    } catch {
      await this.tableNameCell.first().waitFor({ state: 'attached', timeout: 2000 });
    }
    let startCount = await this.tableNameCell.count();
    if (startCount === 0) {
      startCount = await this.baseTitleTableCompanyText.count();
    }
    let paginationDropDown: Locator;
    try {
      await this.paginationSelectAmountItems.waitFor({ state: 'attached', timeout: 2000 });
      paginationDropDown = this.paginationSelectAmountItems;
    } catch {
      paginationDropDown = this.page.locator('[class*="select-amount"]');
    }
    await paginationDropDown.scrollIntoViewIfNeeded();
    await paginationDropDown.click();
    await this.dropDownOptions
      .filter({ hasText: new RegExp('^\\s*' + optionText + '\\s*$', 'i') })
      .first()
      .click();
    const maxAttempts = 10;
    let attempts = 0;
    let endCount = 0;
    do {
      endCount = await this.tableNameCell.count();
      if (endCount === 0) {
        endCount = await this.baseTitleTableCompanyText.count();
      }
      if (endCount > startCount || endCount >= numberofel) break;
      await this.page.waitForTimeout(1000);
      attempts += 1;
    } while (attempts < maxAttempts);
    if (endCount > startCount && endCount <= numberofel) {
      return;
    }
    throw new Error('Pagination not work');
  }
}
