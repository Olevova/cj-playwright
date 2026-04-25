import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

interface PeriodCheckResult {
  exists: boolean;
  text: string;
  startDateButtonEnabled: boolean;
  endDateButtonEnabled: boolean;
}

export class ScheduleTabPage extends BasePage {
  private readonly scheduleElements: Locator;
  private readonly projectPeriodEl: Locator;
  private readonly projectPeriodText: Locator;
  private readonly usePeriodBtn: Locator;
  private readonly cancelPeriodBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.scheduleElements  = page.locator('.schedule-element-name, [data-testid="schedule-element"]');
    this.projectPeriodEl   = page.locator('.schedule-set-project-period, [data-testid="set-project-period"]');
    this.projectPeriodText = page.locator('.schedule-period-text, [data-testid="period-text"]');
    this.usePeriodBtn      = page.locator('[data-testid="use-period-btn"], .use-period-btn').first();
    this.cancelPeriodBtn   = page.locator('[data-testid="cancel-period-btn"], .cancel-period-btn').first();
  }

  /** Opens the Schedule tab. */
  async openScheduleTab(): Promise<void> {
    await this.goToTab('Schedule');
    await this.scheduleElements.first().waitFor({ state: 'visible' });
  }

  /** Converts date slashes to dots (MM/DD/YYYY → MM.DD.YYYY). */
  convertDateSlashesToDot(dateString: string): string {
    return dateString.replace(/\//g, '.');
  }

  /**
   * Calculates the difference in days between two date strings.
   * @param startDate - Date in dd.mm.yyyy or yyyy-mm-dd format
   * @param endDate   - Date in the same format
   */
  getDateDifferenceInDays(startDate: string, endDate: string): number | null {
    if (!startDate || !endDate) return null;

    const parseDate = (dateStr: string): Date => {
      if (dateStr.includes('.')) {
        const [day, month, year] = dateStr.split('.').map(Number);
        return new Date(year, month - 1, day);
      }
      return new Date(dateStr);
    };

    const start = parseDate(startDate);
    const end   = parseDate(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Checks the schedule "Set Project Period" notification element.
   */
  async checkScheduleSetProjectPeriod(timeout = 5000): Promise<PeriodCheckResult | null> {
    try {
      await this.projectPeriodEl.waitFor({ state: 'visible', timeout });
      const text                = await this.projectPeriodText.innerText();
      const startDateBtnEnabled = await this.usePeriodBtn.isEnabled().catch(() => false);
      const endDateBtnEnabled   = await this.cancelPeriodBtn.isEnabled().catch(() => false);
      return { exists: true, text, startDateButtonEnabled: startDateBtnEnabled, endDateButtonEnabled: endDateBtnEnabled };
    } catch {
      return null;
    }
  }

  /**
   * Returns all schedule element names.
   */
  async getScheduleElementNames(): Promise<string[]> {
    return this.scheduleElements.allInnerTexts();
  }

  /**
   * Returns the count of schedule elements.
   */
  async getScheduleElementCount(): Promise<number> {
    return this.scheduleElements.count();
  }
}
