import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class ItemPopupPage extends BasePage {
  private readonly floorListItems: Locator;
  private readonly floorListTitles: Locator;
  private readonly unitListTitles: Locator;
  private readonly startDateInput: Locator;
  private readonly endDateInput: Locator;
  private readonly applyBtn: Locator;
  private readonly statusWrapper: Locator;
  private readonly parentPeriodText:    Locator;
  private readonly itemIdEl:            Locator;
  private readonly navigateToPageLink:  Locator;
  private readonly backBtn:             Locator;
  private readonly elementsTableIdCells: Locator;

  constructor(page: Page) {
    super(page);
    this.floorListItems      = page.locator('.floor-list__item, [data-testid="floor-item"]');
    this.floorListTitles     = page.locator('.floor-list__item-title, [data-testid="floor-title"]');
    this.unitListTitles      = page.locator('.unit-list__item-title, [data-testid="unit-title"]');
    this.startDateInput      = page.locator('[data-testid="start-date-input"], [name="startDate"]').first();
    this.endDateInput        = page.locator('[data-testid="end-date-input"], [name="endDate"]').first();
    this.applyBtn            = page.locator('[data-testid="apply-btn"], .btn-submit').first();
    this.statusWrapper       = page.locator('.item-popup__status-wrapper, [data-testid="item-status-wrapper"]');
    this.parentPeriodText    = page.locator('.parent-period-text, [data-testid="parent-period-text"]');
    this.itemIdEl            = page.locator('.element-details-way.element-code');
    this.navigateToPageLink  = page.locator('[data-testid="navigate-to-page-link"], .navigate-to-page-link').first();
    this.backBtn             = page.locator('.go-back-btn');
    this.elementsTableIdCells = page.locator('td[data-testid="data-id"]');
  }

  /**
   * Opens a floor popup from the Project Progress tab by floor name.
   */
  async openFloorPopUpInProjectProgress(name?: string): Promise<void> {
    await this.goToTab('Progress');
    if (name) {
      await this.findAndClickInList(name, this.floorListTitles);
    } else {
      await this.floorListTitles.first().click();
    }
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Opens a floor page from Project Progress: opens popup, gets ID, navigates to page.
   */
  async openFloorPageFromProjectProgress(name?: string): Promise<void> {
    await this.openFloorPopUpInProjectProgress(name);
    const id = await this.getItemIdOnPopup(this.itemIdEl);
    await this.navigateToPageLink.click();
    await this.page.waitForURL(new RegExp(id));
  }

  /**
   * Opens a unit popup inside a specific floor from the Project Progress tab.
   */
  async openUnitPopUpInProjectProgress(name?: string, floor = 'Floor 1'): Promise<void> {
    await this.goToTab('Progress');
    await this.floorListItems.first().waitFor({ state: 'visible' });
    const floorEls = await this.floorListItems.all();
    let matchedFloor: Locator | null = null;
    for (const floorEl of floorEls) {
      const titleEl = floorEl.locator('.floor-list__item-title, [data-testid="floor-title"]');
      const text = (await titleEl.innerText()).trim();
      if (text === floor) { matchedFloor = floorEl; break; }
    }
    if (!matchedFloor) throw new Error(`Floor "${floor}" not found`);

    const unitEls = await matchedFloor.locator('.unit-list__item-title, [data-testid="unit-title"]').all();
    if (!unitEls.length) throw new Error(`No units found inside floor "${floor}"`);

    if (name) {
      let found = false;
      for (const unit of unitEls) {
        const text = (await unit.innerText()).trim().toLowerCase();
        if (text === name.toLowerCase()) { await unit.click(); found = true; break; }
      }
      if (!found) throw new Error(`Unit "${name}" not found in floor "${floor}"`);
    } else {
      await unitEls[0].click();
    }
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Changes dates on the item popup and optionally applies/saves.
   */
  async changeDataOnItemPopUp(options: {
    startDate?: string;
    endDate?: string;
    apply?: boolean;
    save?: boolean;
    cancel?: boolean;
    notification?: boolean;
    child?: boolean;
  } = {}): Promise<void> {
    const { startDate, endDate, apply = true, save = true, cancel = false, notification = false, child = false } = options;

    if (startDate) { await this.clearInputAndWait(this.startDateInput); await this.startDateInput.fill(startDate); }
    if (endDate)   { await this.clearInputAndWait(this.endDateInput);   await this.endDateInput.fill(endDate); }

    if (apply) {
      await this.applyBtn.click();
      if (child) {
        if (save)   { await this.saveBtn.click(); }
        if (cancel) { await this.cancelBtn.click(); }
      }
      if (notification) await this.waitForSuccess();
    }
  }

  /**
   * Returns the status text and status attribute from the popup.
   */
  async checkItemStatusOnOpenPopUp(): Promise<{ statusText: string; status: string | null } | false> {
    try {
      await this.statusWrapper.waitFor({ state: 'visible', timeout: 5000 });
      const statusText = await this.statusWrapper.innerText();
      const status     = await this.statusWrapper.locator('[status]').getAttribute('status');
      return { statusText, status };
    } catch {
      return false;
    }
  }

  /** Clicks the back arrow on the item details page and optionally verifies the resulting URL or that the given ID appears in the elements table. */
  async goBackByBackArrow(id: string | false = false, url: string | false = false): Promise<void> {
    await this.backBtn.click();
    if (url) {
      await expect(this.page).toHaveURL(url);
    }
    if (id) {
      await expect(this.elementsTableIdCells.filter({ hasText: id })).toBeVisible();
    }
  }

  /**
   * Returns the parent period text from the popup.
   */
  async getParentPeriod(): Promise<string | false> {
    try {
      await this.parentPeriodText.waitFor({ state: 'visible', timeout: 2000 });
      return this.parentPeriodText.innerText();
    } catch {
      return false;
    }
  }
}
