import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { AreaPopupBase } from './area-popup.base';

export class AreaHistoryPage extends AreaPopupBase {
  // ── History locators ──────────────────────────────────────────────────────
  private readonly areaTopLine: Locator;
  private readonly areaHistoryItem: Locator;
  private readonly areaChangesBold: Locator;
  private readonly areaChangesText: Locator;

  constructor(page: Page) {
    super(page);
    this.areaTopLine            = page.locator('.top-line');
    this.areaHistoryItem        = page.locator('.history-item');
    this.areaChangesBold        = page.locator('.changes p b');
    this.areaChangesText        = page.locator('.changes p');
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private dateCreator(dataString: string, time: number): boolean {
    const monthNames: Record<string, number> = {
      Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
    };
    const parts  = dataString.split(/[\s,:]+/);
    const month  = monthNames[parts[0]];
    const day    = parseInt(parts[1], 10);
    const year   = parseInt(parts[2], 10);
    let hour     = parseInt(parts[3], 10);
    const minute = parseInt(parts[4], 10);
    const ampm   = parts[5];
    if (hour === 12 && ampm === 'AM') hour = 0;
    else if (hour !== 12 && ampm === 'PM') hour += 12;
    const date = new Date(year, month, day, hour, minute);
    return (time - date.getTime()) / (1000 * 60) <= 2;
  }

  // ── Public methods ────────────────────────────────────────────────────────

  /** Navigates to the History tab and verifies the most recent entry matches status/weight. */
  async checkHistory(status: string | false = false, weight: string | false = false): Promise<void> {
    const changingTime = new Date();
    await this.findAndClickInList('History', this.areaDetailsTabListLink);
    await expect(this.areaHistoryItem.first()).toBeVisible();
    const firstEntry = this.areaHistoryItem.first();
    const time       = await firstEntry.locator('.timestamp').innerText();
    const comparison = status ? status : (weight as string);
    const textLocator = status
      ? firstEntry.locator('.changes p b')
      : firstEntry.locator('.changes p');
    await expect(textLocator.first()).toHaveText(new RegExp(comparison, 'i'));
    expect(
      this.dateCreator(time, changingTime.getTime()),
      'History timestamp is more than 2 minutes old'
    ).toBe(true);
  }

  /** Returns structured data for the history entry at the given index. */
  async getHistoryEntryText(
    index = 0,
    includeTimestamp = true
  ): Promise<{
    timestamp: string | null;
    fullText: string;
    changes: string;
    initiator: string;
    changeDetails: {
      type: string;
      from: { status: string; color: string | null } | null;
      to:   { status: string; color: string | null } | null;
    };
  }> {
    try {
      await this.findAndClickInList('History', this.areaDetailsTabListLink);
    } catch {
      // tab already open
    }
    await expect(this.areaHistoryItem.first()).toBeVisible();
    const entries = await this.areaHistoryItem.all();
    expect(entries.length, 'No history entries found').toBeGreaterThan(0);
    expect(index, `History entry index ${index} out of range (${entries.length} entries)`).toBeLessThan(entries.length);
    const entry     = entries[index];
    const timestamp = await entry.locator('.timestamp').innerText();
    const initiatorEl = entry.locator('.initiator');
    const initiator = (await initiatorEl.count() > 0)
      ? (await initiatorEl.innerText()).replaceAll('\n', ' ').trim()
      : '';
    const changesEl = entry.locator('.changes');
    let changes = '';
    let changeDetails: {
      type: string;
      from: { status: string; color: string | null } | null;
      to:   { status: string; color: string | null } | null;
    } = { type: 'unknown', from: null, to: null };
    if (await changesEl.count() > 0) {
      changes = (await changesEl.innerText()).replaceAll('\n', ' ').trim();
      try {
        const htmlEls = changesEl.locator('.innerHtmlText');
        if (await htmlEls.count() >= 2) {
          const fromEl    = htmlEls.nth(0);
          const toEl      = htmlEls.nth(1);
          const fromColor = await fromEl.locator('.color-box').count() > 0
            ? await fromEl.locator('.color-box').getAttribute('style')
            : null;
          const toColor   = await toEl.locator('.color-box').count() > 0
            ? await toEl.locator('.color-box').getAttribute('style')
            : null;
          changeDetails = {
            type: 'status_change',
            from: { status: (await fromEl.innerText()).trim(), color: fromColor },
            to:   { status: (await toEl.innerText()).trim(),   color: toColor   },
          };
        }
      } catch {
        changeDetails.type = 'text_only';
      }
    }
    return {
      timestamp: includeTimestamp ? timestamp : null,
      initiator,
      fullText:  (await entry.innerText()).trim(),
      changes,
      changeDetails,
    };
  }
}
