import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class ActivityTabPage extends BasePage {
  private readonly activityItems: Locator;
  private readonly activityIdElements: Locator;
  private readonly activityTextElements: Locator;
  private readonly activityTimeElements: Locator;
  private readonly showMoreBtn: Locator;
  private readonly dateInput: Locator;
  private readonly activityEmptyText: Locator;
  private readonly clearDateBtn: Locator;
  private readonly dateStripe: Locator;
  private readonly dateNextElements: Locator;

  constructor(page: Page) {
    super(page);
    this.activityItems        = page.locator('.activity-item');
    this.activityIdElements   = page.locator('.activity-item__id');
    this.activityTextElements = page.locator('.activity-item__text');
    this.activityTimeElements = page.locator('.activity-item__time');
    this.showMoreBtn          = page.locator('.show-more-btn');
    this.dateInput            = page.locator('.activity-date-input input');
    this.activityEmptyText    = page.locator('.empty-list-text');
    this.clearDateBtn         = page.locator('.clear-date-btn');
    this.dateStripe           = page.locator('.date-dividing-stripe');
    this.dateNextElements     = page.locator('.date-next-element');
  }

  /** Navigates to the Activity tab. */
  async goToActivityTab(): Promise<void> {
    await this.goToTab('Activity');
    await expect(this.activityItems.first()).toBeVisible();
  }

  /**
   * Clicks an element in the Activity tab by ID or the first element.
   */
  async clickElementInActivityTab(id: string | false = false): Promise<void> {
    await expect(this.activityItems.first()).toBeVisible();
    if (id) {
      const items = await this.activityItems.all();
      for (const item of items) {
        const idEl = item.locator('.activity-id, [data-testid="activity-id"]');
        const text = (await idEl.innerText()).trim();
        if (text === id) { await idEl.click(); return; }
      }
      throw new Error(`Activity element with ID "${id}" not found`);
    }
    await this.activityItems.first().locator('.activity-id, [data-testid="activity-id"]').click();
  }

  /** Returns the count of activity items. */
  async getActivityCount(): Promise<number> {
    await expect(this.activityItems.first()).toBeVisible();
    return this.activityItems.count();
  }

  /**
   * Returns activity text or time for an item identified by ID or order.
   */
  async checkActivityTextOrTime(options: {
    id?: string | false;
    text?: boolean;
    time?: boolean;
    order?: number;
  } = {}): Promise<string> {
    const { id = false, text = false, time = false, order = 1 } = options;
    await expect(this.activityItems.first()).toBeVisible();

    let item: Locator;
    if (!id) {
      item = this.activityItems.nth(order - 1);
    } else {
      const items = await this.activityItems.all();
      let found = false;
      for (const el of items) {
        const idText = (await el.locator('.activity-item__id, [data-testid="activity-id"]').innerText()).trim();
        if (idText === id) { item = el; found = true; break; }
      }
      if (!found) throw new Error(`Activity element with ID "${id}" not found`);
    }

    if (text) {
      return item!.locator('.activity-item__text, [data-testid="activity-text"]').innerText();
    }
    if (time) {
      return item!.locator('.activity-item__time, [data-testid="activity-time"]').innerText();
    }
    return item!.innerText();
  }

  /**
   * Verifies the "Show more" button exists and loads more items.
   */
  async checkActivityElementAndClickShowMoreBtn(): Promise<void> {
    await expect(this.activityItems.first()).toBeVisible();
    await expect(this.activityItems).toHaveCount(10);
    await expect(this.showMoreBtn).toBeVisible();
    await this.showMoreBtn.click();
    await expect(this.activityItems.nth(10)).toBeVisible();
  }

  /**
   * Enters a date in the filter input and optionally presses Enter.
   */
  async enterDateInInput(date: string, pressEnter = true): Promise<void> {
    await this.dateInput.fill(date);
    if (pressEnter) await this.dateInput.press('Enter');
  }

  /** Verifies the activity list shows the empty state. */
  async checkNotActivitiesFound(): Promise<void> {
    await expect(this.activityEmptyText).toHaveText('No Activities found');
  }

  /**
   * Returns a date string in MM.DD.YY format for today minus N days.
   */
  getDateMinusSomeDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day   = String(d.getDate()).padStart(2, '0');
    const year  = String(d.getFullYear()).slice(-2);
    return `${month}.${day}.${year}`;
  }

  /** Clears the date input using the clear button. */
  async clearActivityDateInput(): Promise<void> {
    await this.clearDateBtn.click();
    await expect(this.activityItems.first()).toBeVisible();
  }

  /**
   * Checks that the date stripe and following elements are displayed correctly.
   */
  async checkDateElementsList(date: string): Promise<void> {
    await expect(this.dateStripe).toBeVisible();
    await expect(this.dateNextElements.first()).toBeVisible();
  }
}
