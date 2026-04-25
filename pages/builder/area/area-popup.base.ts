import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../../base.page';

/**
 * Base class for all area popup page objects.
 *
 * Centralises the three-dots customise menu and the locators that appear on
 * every area popup tab so child classes do not duplicate them.
 */
export class AreaPopupBase extends BasePage {
  /** Button that opens the "…" customise menu (Design Settings, Weight Settings, etc.). */
  protected readonly customizeStatusBtn: Locator;
  /** Items inside the customise "…" menu. */
  protected readonly customizeMenuItems: Locator;
  /** Tab navigation links at the top of the area popup (Comments, History, Files …). */
  protected readonly areaDetailsTabListLink: Locator;
  /** Area items in the Builder unit tree. */
  protected readonly areaListItem: Locator;

  constructor(page: Page) {
    super(page);
    this.customizeStatusBtn     = page.locator('.customize-status-btn');
    this.customizeMenuItems     = page.locator('.customize-menu__item');
    this.areaDetailsTabListLink = page.locator('.area-details-tabs-list__link');
    this.areaListItem           = page.locator('.room-areas-list__item.ng-star-inserted');
  }

  /** Opens the "…" customise menu and clicks the given item. */
  protected async openThreeDotsMenuInTab(menuItem: string): Promise<void> {
    await this.customizeStatusBtn.click();
    await expect(this.customizeMenuItems.first()).toBeVisible();
    await this.findAndClickInList(menuItem, this.customizeMenuItems);
  }
}
