import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

export class WeightChangePage extends BasePage {
  private readonly weightDropDown: Locator;
  private readonly weightMenuItems: Locator;
  private readonly closeAreaBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.weightDropDown  = page.locator('.area-weight-select, [data-testid="weight-btn"]').first();
    this.weightMenuItems = page.locator('.option .area-weight-option, [data-testid="weight-option"]');
    this.closeAreaBtn   = page.locator('#btnCloseModal, [data-testid="close-modal-btn"]').first();
  }

  /**
   * Finds the weight dropdown, selects the given weight, and optionally checks for a notification.
   * @param weight - Weight option to select ('low', 'medium', 'high', etc.)
   * @param notification - Whether to check for success notification
   */
  async findeWeightAndChangeIt(weight = 'medium', notification = true): Promise<void> {
    await this.weightDropDown.click();
    await this.weightMenuItems.filter({ hasText: new RegExp(`^\\s*${weight}\\s*$`, 'i') }).click();
    if (notification) await this.waitForSuccess();
  }

  /**
   * Closes the area popup and waits for the overlay to disappear.
   */
  async closeAreaAndCheckProgress(): Promise<void> {
    await this.closeAreaBtn.click();
    await this.modal.waitFor({ state: 'detached' });
  }
}
