import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

/**
 * Builder / Project Progress tab page object.
 * Handles three-dots menus, room editing, sequence drag-drop,
 * unit/room manipulation and template-selection menus.
 */
export class BuilderPage extends BasePage {
  // ── Three-dots / customize menu ───────────────────────────────────────────
  private readonly customizeStatusBtn:   Locator;
  private readonly customizeMenu:        Locator;
  private readonly customizeMenuItems:   Locator;
  private readonly editMenuListOpen:     Locator;
  private readonly menuItemsSelector:    Locator;

  // ── Room locators ─────────────────────────────────────────────────────────
  private readonly roomNames:            Locator;
  private readonly menuListDotsWrapper:  Locator;
  private readonly editRoomBtn:          Locator;

  // ── Unit locators ─────────────────────────────────────────────────────────
  private readonly appUnitBlocks:        Locator;
  private readonly unitNameWithBtnWrapper: Locator;
  private readonly unitNameText:         Locator;
  private readonly unitNameWrapper:      Locator;

  // ── Add-room menu ─────────────────────────────────────────────────────────
  private readonly addRoomMenu:          Locator;
  private readonly createRoomBtn:        Locator;

  // ── Visibility / show-all toggle ─────────────────────────────────────────
  private readonly showAllBtn:           Locator;

  constructor(page: Page) {
    super(page);

    this.customizeStatusBtn    = page.locator('.customize-status-btn');
    this.customizeMenu         = page.locator('.customize-menu');
    this.customizeMenuItems    = page.locator('.customize-menu__item');
    this.editMenuListOpen      = page.locator('.dots-actions[editmenuopen]');
    this.menuItemsSelector     = page.locator('.editMenuList__item');

    this.roomNames             = page.locator('.room-name');
    this.menuListDotsWrapper   = page.locator('.menu-list-dots-wrapper');
    this.editRoomBtn           = page.locator('#editRoomBtn');

    this.appUnitBlocks         = page.locator('app-unit-block');
    this.unitNameWithBtnWrapper = page.locator('.unit-name-with-btn-wrapper');
    this.unitNameText          = page.locator('.unit-name-wrapper p');
    this.unitNameWrapper       = page.locator('.unit-name-wrapper');

    this.addRoomMenu           = page.locator('.add-floor-menu.add-room-menu');
    this.createRoomBtn         = page.locator('#createNewRoom');

    this.showAllBtn            = page.locator('.toolbar-btn.ghost.toolbar-toggle');
  }

  // ── Customize / three-dots menus ─────────────────────────────────────────

  /**
   * Opens the three-dots (Customize Status) menu in Builder or Project Progress tab.
   * Returns the menu item locators.
   */
  async openThreeDotsMenuInBuilderOrProgress(): Promise<Locator> {
    await this.customizeStatusBtn.click();
    await this.customizeMenu.waitFor({ state: 'visible' });
    return this.customizeMenuItems;
  }

  /**
   * Opens the customize menu and clicks the first item (typically "Customize Status").
   * Used to navigate to the custom status creation form.
   */
  async goToCustomStatusCreateForm(): Promise<void> {
    const items = await this.openThreeDotsMenuInBuilderOrProgress();
    await items.first().waitFor({ state: 'visible' });
    await items.first().click();
    await this.page.locator('.backdrop app-create-form, .backdrop .form-create').waitFor({ state: 'visible' });
  }

  /**
   * Opens the tab-level three-dots menu and selects the given menu item.
   * @param menuItem - text of the menu item to click
   */
  async openThreeDotsMenuInTab(menuItem: string): Promise<void> {
    await this.customizeStatusBtn.click();
    const items = this.page.locator('.customize-menu__item, .modification-customize__item');
    await items.first().waitFor({ state: 'visible' });
    await items.filter({ hasText: new RegExp(`^\\s*${menuItem}\\s*$`, 'i') }).click();
  }

  /**
   * Clicks a sub-menu option inside an already-open row actions dropdown.
   * @param menuOption - text of the option to click (e.g. 'edit', 'delete', 'select')
   */
  async clickSubMenuOption(menuOption: string): Promise<void> {
    await this.editMenuListOpen.waitFor({ state: 'visible' });
    await this.menuItemsSelector.first().waitFor({ state: 'visible' });
    await this.menuItemsSelector.filter({ hasText: new RegExp(`^\\s*${menuOption}\\s*$`, 'i') }).click();
  }

  // ── Room editing ──────────────────────────────────────────────────────────

  /**
   * Finds a room by name, opens its three-dots menu, and clicks Edit.
   */
  async openEditRoomFormViaThreeDots(room: string): Promise<void> {
    await this.roomNames.first().waitFor({ state: 'visible' });
    const rooms = await this.roomNames.all();
    let found = false;
    for (const roomEl of rooms) {
      if ((await roomEl.innerText()).trim() === room) {
        await roomEl.locator('.menu-list-dots-wrapper').click();
        found = true;
        break;
      }
    }
    if (!found) throw new Error(`Room "${room}" not found`);
    await this.editMenuListOpen.waitFor({ state: 'visible' });
    await this.editRoomBtn.click();
  }

  /**
   * Finds a unit by name, then within it finds a room by name and opens its Edit form.
   */
  async openEditRoomFormViaThreeDotsInSelectUnit(unit: string, room: string): Promise<void> {
    await this.appUnitBlocks.first().waitFor({ state: 'visible' });
    const unitBlocks = await this.appUnitBlocks.all();
    for (const unitEl of unitBlocks) {
      const unitName = (await unitEl.locator('.unit-name-wrapper').getAttribute('title') ?? '').trim();
      if (unitName === unit) {
        const rooms = await unitEl.locator('.room-name').all();
        for (const roomEl of rooms) {
          if ((await roomEl.innerText()).trim() === room) {
            await roomEl.locator('.menu-list-dots-wrapper').click();
            await this.editMenuListOpen.waitFor({ state: 'visible' });
            await this.editRoomBtn.click();
            return;
          }
        }
        throw new Error(`Room "${room}" not found in unit "${unit}"`);
      }
    }
    throw new Error(`Unit "${unit}" not found`);
  }

  // ── Sequence (drag-drop) ──────────────────────────────────────────────────

  /**
   * Drags the first item in the list onto the second, swapping their positions.
   * Stores original texts so checkSequence() can verify the swap.
   */
  async sequenceChange(cssSelector: string): Promise<void> {
    const items = this.page.locator(cssSelector);
    await items.nth(1).waitFor({ state: 'visible' });

    const first = items.nth(0);
    const second = items.nth(1);

    this._seqFirst  = (await first.innerText()).trim();
    this._seqSecond = (await second.innerText()).trim();

    const firstBox  = await first.boundingBox();
    const secondBox = await second.boundingBox();
    if (!firstBox || !secondBox) throw new Error('sequenceChange: bounding box not found');

    await this.page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height / 2);
    await this.page.mouse.down();
    await this.page.mouse.move(secondBox.x + secondBox.width / 2, secondBox.y + secondBox.height / 2, { steps: 10 });
    await this.page.mouse.up();
    await this.page.waitForTimeout(500);
  }
  private _seqFirst  = '';
  private _seqSecond = '';

  /**
   * Verifies that the first and second items have swapped positions.
   */
  async checkSequence(cssSelector: string): Promise<void> {
    const items = this.page.locator(cssSelector);
    const newFirst  = (await items.nth(0).innerText()).trim();
    const newSecond = (await items.nth(1).innerText()).trim();
    expect(newFirst).toBe(this._seqSecond);
    expect(newSecond).toBe(this._seqFirst);
  }

  // ── Unit button helper ────────────────────────────────────────────────────

  /**
   * Finds a unit by name and clicks the specified button inside it.
   * @param unit - unit display name
   * @param buttonSelector - CSS selector for the button inside the unit row (default: #addRoom)
   * @returns true if the unit was found and button clicked, false otherwise
   */
  async clickButtonInUnit(unit: string, buttonSelector = '#addRoom'): Promise<boolean> {
    await this.unitNameWithBtnWrapper.first().waitFor({ state: 'visible' });
    const units = await this.unitNameWithBtnWrapper.all();
    for (const unitEl of units) {
      const name = (await unitEl.locator('.unit-name-wrapper p').innerText()).trim();
      if (name === unit) {
        const btn = unitEl.locator(buttonSelector);
        await btn.waitFor({ state: 'visible' });
        await btn.click();
        return true;
      }
    }
    return false;
  }

  /**
   * After clicking "Add" in a unit, handles the template-selection menu if it appears.
   * Clicks "Create New" when the menu shows. Does nothing if the form opened directly.
   */
  async handleAddMenuIfPresent(): Promise<void> {
    try {
      await this.addRoomMenu.waitFor({ state: 'visible', timeout: 1000 });
      await this.createRoomBtn.click();
    } catch {
      // Menu did not appear — form opened directly, nothing to do
    }
  }

  // ── Not-found page ────────────────────────────────────────────────────────

  /**
   * Asserts the browser navigated to the "not-found" error page.
   */
  async checkNotFoundPage(): Promise<void> {
    await this.page.waitForURL(/not-found/);
    await expect(this.page.locator('app-system-error-page')).toBeVisible();
    await expect(this.page.locator('app-system-error-page #linkToHomepage')).toBeVisible();
  }
}
