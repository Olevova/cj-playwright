import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { AreaPopupBase } from './area-popup.base';

/**
 * Page object for the Design Settings popup in the Project Progress view.
 * Extends AreaPopupBase (not AreaProgressPage) — composition over inheritance.
 * Tests that need both progress and design settings should inject both fixtures.
 */
export class AreaDesignSettingsPage extends AreaPopupBase {
  // ── Design settings locators ──────────────────────────────────────────────
  private readonly areaDesignSwitcherItem: Locator;
  private readonly areaSettingsSwitcher: Locator;
  private readonly closePopupBtn: Locator;
  /** Percentage overlay on each area cube — visible only when "Show Percentage" is enabled. */
  readonly percentageEl: Locator;

  constructor(page: Page) {
    super(page);
    this.areaDesignSwitcherItem = page.locator('.design-switcher-item');
    this.areaSettingsSwitcher   = page.locator('.design-switcher-item .ng-toggle-switch');
    this.closePopupBtn          = page.locator('.close-modal-icon');
    this.percentageEl           = page.locator('.area-cube-inner-content-wrapper sup').first();
  }

  // ── Public methods ────────────────────────────────────────────────────────

  /** Opens Design Settings and waits for the switchers to appear. */
  async openDesignSettingsPopUp(): Promise<void> {
    await this.openThreeDotsMenuInTab('Design Settings');
    await expect(this.areaSettingsSwitcher.first()).toBeVisible();
  }

  /** Closes the Design Settings popup. */
  async closeDesignSettingsPopUp(): Promise<void> {
    await this.closePopupBtn.click();
  }

  /** Opens Design Settings and returns an array of switcher names with their checked state. */
  async getDesignSettingsSwitchers(): Promise<Array<{ name: string; value: boolean }>> {
    await this.openThreeDotsMenuInTab('Design Settings');
    await expect(this.page.locator('.backdrop .modal')).toBeVisible();
    await expect(this.areaDesignSwitcherItem.first()).toBeVisible();
    const count = await this.areaDesignSwitcherItem.count();
    const result: Array<{ name: string; value: boolean }> = [];
    for (let i = 0; i < count; i++) {
      const s     = this.areaDesignSwitcherItem.nth(i);
      const name  = await s.locator('.design-text').innerText();
      const value = await s.locator('.ng-toggle-switch-input[type="checkbox"]').isChecked();
      result.push({ name, value });
    }
    return result;
  }

  /** Returns true if the given switcher (or all switchers) is enabled. */
  checkSwitcherOn(
    switcherArray: Array<{ name: string; value: boolean }>,
    switcher: string | false = false
  ): boolean {
    if (switcher) {
      return switcherArray.some(item => item.name === switcher && item.value === true);
    }
    return switcherArray.every(item => item.value === true);
  }

  /**
   * Toggles one or all switchers in Design Settings.
   *
   * @param options.switcher   - Label of the switcher to toggle, or `false` (default) to toggle all.
   * @param options.save       - Whether to click Save after toggling (default `false`).
   * @param options.targetState - Desired checked state (`true` = on, `false` = off).
   *   When set, each switcher is only clicked if it is NOT already in the target state.
   *   When omitted, every matched switcher is clicked unconditionally (plain toggle).
   *
   * @example
   * // Toggle all switchers regardless of current state, then save
   * await page.toggleSwitchersInDesignSettingsMenu({ save: true });
   *
   * @example
   * // Turn OFF "Show Percentage" only if it is currently ON, then save
   * await page.toggleSwitchersInDesignSettingsMenu({ switcher: 'Show Percentage', targetState: false, save: true });
   *
   * @example
   * // Ensure all switchers are ON (skip any that are already checked), then save
   * await page.toggleSwitchersInDesignSettingsMenu({ targetState: true, save: true });
   */
  async toggleSwitchersInDesignSettingsMenu(options: {
    switcher?: string | false;
    save?: boolean;
    targetState?: boolean;
  } = {}): Promise<void> {
    const { switcher = false, save = false, targetState } = options;

    await this.openDesignSettingsPopUp();

    let changed = false;

    if (!switcher) {
      // Act on every switcher item
      const items = await this.areaDesignSwitcherItem.all();
      for (const item of items) {
        const cb = item.locator('.ng-toggle-switch-input[type="checkbox"]');
        if (targetState !== undefined) {
          const isChecked = await cb.isChecked();
          if (isChecked === targetState) continue; // already in desired state — skip
        }
        await item.locator('.ng-toggle-switch').click();
        changed = true;
      }
    } else {
      // Act on a single named switcher
      const target = this.areaDesignSwitcherItem.filter({ hasText: new RegExp(`^${switcher}$`, 'i') });
      await expect(target.first()).toBeVisible();
      const cb = target.first().locator('.ng-toggle-switch-input[type="checkbox"]');
      if (targetState !== undefined) {
        const isChecked = await cb.isChecked();
        if (isChecked !== targetState) {
          await target.first().locator('.ng-toggle-switch').click();
          changed = true;
        }
      } else {
        await target.first().locator('.ng-toggle-switch').click();
        changed = true;
      }
    }

    if (!changed) {
      // Nothing was toggled — close popup without saving (no notification would appear)
      await this.closeDesignSettingsPopUp();
      return;
    }

    if (save) {
      await this.saveBtn.click();
      await this.waitForSuccess();
    }
  }

  /**
   * Enables every switcher that is currently OFF and optionally saves.
   * Switchers already ON are skipped.
   */
  async enableAllDisabledSwitchers(save = true): Promise<void> {
    await this.toggleSwitchersInDesignSettingsMenu({ targetState: true, save });
  }
}
