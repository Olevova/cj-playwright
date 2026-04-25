import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { AreaPopupBase } from './area-popup.base';

export class AreaProgressPage extends AreaPopupBase {
  // ── Progress / status locators ─────────────────────────────────────────────
  private readonly areaProgressListWithStatus: Locator;
  private readonly areaProgressList: Locator;
  private readonly areaHasComments: Locator;
  private readonly areaHasAttachment: Locator;
  private readonly areaProgresListStatusToDo: Locator;
  private readonly areaStatusBtnEl: Locator;
  private readonly areaStatusProgressItems: Locator;
  private readonly areaBtnConfirm: Locator;
  private readonly areaDetailsProgress: Locator;
  private readonly projectProgressEl: Locator;
  private readonly floorStatusProgressEl: Locator;
  private readonly areaPageCreateBtn: Locator;
  private readonly areaModalMini: Locator;
  private readonly statusScaleItems: Locator;
  private readonly changeStatusProgressBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.areaProgressListWithStatus  = page.locator('.area-progress-list-areas__item[status]');
    this.areaProgressList            = page.locator('.area-progress-list-areas__item');
    this.areaHasComments             = page.locator('.area-progress-list-areas__item [hascomments="true"]');
    this.areaHasAttachment           = page.locator('.area-progress-list-areas__item [hasattachments="true"]');
    this.areaProgresListStatusToDo   = page.locator('.area-progress-list-areas__item[status-name="To Do"]');
    this.areaStatusBtnEl             = page.locator('.area__status-btn');
    this.areaStatusProgressItems     = page.locator('.area-status-progress-list__item');
    this.areaBtnConfirm              = page.locator('.btn-confirm').first();
    this.areaDetailsProgress         = page.locator('.area-details-progress');
    this.projectProgressEl           = page.locator('.project-status-wrapper span');
    this.floorStatusProgressEl       = page.locator('.status-progress-percent');
    this.areaPageCreateBtn           = page.locator('.create-item-btn');
    this.areaModalMini               = page.locator('.area-modal-mini');
    this.statusScaleItems            = page.locator('.view-area-status__item');
    this.changeStatusProgressBtn     = page.locator('.change-status-progress-btn');
  }

  /** Finds and clicks the first area matching the given status in the progress list. */
  async findAreaInTable(status?: string): Promise<void> {
    const areaElements = status
      ? this.page.locator(`.area-progress-list-areas__item[status-name="${status}"]`)
      : this.areaProgressListWithStatus;
    await expect(areaElements.first()).toBeVisible();
    await areaElements.first().click();
    await expect(this.areaStatusBtnEl).toBeVisible();
  }

  /** Finds and opens an area by its areastatus attribute value. */
  async findAreaInView(status = '-3'): Promise<void> {
    await expect(this.areaListItem.first()).toBeVisible();
    await this.page.locator(`[areastatus='${status}']`).first().click();
    await expect(this.areaStatusBtnEl).toBeVisible();
  }

  /** Hovers over the first area that has a status and returns the mini popup locator, or null. */
  async hoverOnElementAndWaitPopup(): Promise<Locator | null> {
    await expect(this.areaProgressListWithStatus.first()).toBeVisible();
    const firstArea = this.areaProgressListWithStatus.first();
    await firstArea.hover();
    const popup = firstArea.locator('.area-modal-mini');
    try {
      await popup.waitFor({ state: 'visible', timeout: 5000 });
      return popup;
    } catch {
      return null;
    }
  }

  /** Clicks the 5th progress segment (≈50%) and confirms, then asserts 50% is shown. */
  async changeColorProgressStatusByClick(inareaPage = false): Promise<void> {
    await expect(this.areaDetailsProgress).toBeVisible();
    const fifthEl = this.areaStatusProgressItems.nth(4);
    await expect(fifthEl).toBeVisible();
    await fifthEl.click();
    const confirmBtn = inareaPage ? this.areaPageCreateBtn : this.areaBtnConfirm;
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();
    await this.waitForSuccess();
    await expect(this.floorStatusProgressEl).toHaveText('50%');
  }

  /** Clicks the minus progress button (≈90%) and confirms, then asserts 90% is shown. */
  async changeColorProgressStatusByBtn(): Promise<void> {
    await expect(this.areaDetailsProgress).toBeVisible();
    await this.changeStatusProgressBtn.first().click();
    await this.areaBtnConfirm.click();
    await this.waitForSuccess();
    await expect(this.floorStatusProgressEl).toHaveText('90%');
  }

  /** Returns the current project progress value as a number. */
  async getProjectProgress(): Promise<number> {
    await expect(this.projectProgressEl).toBeVisible();
    return parseInt(await this.projectProgressEl.innerText(), 10);
  }

  /** Returns the style attribute of the first area element's color span in the Project Progress list. */
  async checkColorOfFirstElInProjectProgress(): Promise<string | null> {
    await expect(this.areaProgressListWithStatus.first()).toBeVisible();
    return this.areaProgressListWithStatus.first().locator('.area-color-container').first().getAttribute('style');
  }

  /** Returns a map of status-name → count for all areas in the Project Progress tab. */
  async getAllDefaultAreaStatusesInProjectProgressTab(): Promise<Record<string, number>> {
    await expect(this.areaProgressListWithStatus.first()).toBeVisible();
    const areas = await this.areaProgressListWithStatus.all();
    const statuses: Record<string, number> = {};
    for (const area of areas) {
      const s = await area.getAttribute('status-name');
      if (s) statuses[s] = (statuses[s] ?? 0) + 1;
    }
    return statuses;
  }

  /** Returns a map of status-name → percentage from the status scale filter. */
  async getAllStatusesOfFilterStatusScale(): Promise<Record<string, number>> {
    await expect(this.statusScaleItems.first()).toBeVisible();
    const items = await this.statusScaleItems.all();
    const percentages: Record<string, number> = {};
    for (const item of items) {
      const text  = await item.innerText();
      const match = text.match(/^(.+?)\s*\((\d+(?:\.\d+)?)%\)$/);
      if (match) percentages[match[1].trim()] = parseFloat(match[2]);
    }
    return percentages;
  }

  /** Asserts the displayed status percentages are consistent with actual area counts. */
  async verifyStatusPercentageConsistency(): Promise<void> {
    const areaStatuses   = await this.getAllDefaultAreaStatusesInProjectProgressTab();
    const totalAreas     = Object.values(areaStatuses).reduce((s, c) => s + c, 0);
    const statusPercents = await this.getAllStatusesOfFilterStatusScale();
    for (const status in areaStatuses) {
      const calc   = parseFloat(((areaStatuses[status] / totalAreas) * 100).toFixed(1));
      const actual = statusPercents[status];
      expect(actual, `Status "${status}" missing from scale`).toBeDefined();
      expect(Math.abs(calc - actual!), `Status "${status}": ${calc}% vs ${actual}%`).toBeLessThanOrEqual(0.1);
    }
  }
}
