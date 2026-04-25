import type { Page, Locator } from 'playwright';
import { BasePage } from '../../base.page';

export class CreateRoomPage extends BasePage {
  private readonly roomItems: Locator;
  private readonly roomTitles: Locator;
  private readonly addRoomBtn: Locator;
  private readonly roomNameInput: Locator;
  private readonly submitBtn: Locator;
  private readonly templateItems: Locator;
  private readonly templateNames: Locator;
  private readonly roomMenuBtn: Locator;
  private readonly roomDeleteBtn: Locator;
  private readonly roomEditBtn: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly createNewRoomBtn: Locator;
  private readonly addAreaFieldBtn: Locator;
  private readonly areaNameInputs: Locator;

  constructor(page: Page) {
    super(page);
    this.roomItems        = page.locator('.room-item, [data-testid="room-item"]');
    this.roomTitles       = page.locator('.room-name, .room-name-wrapper, [data-testid="room-title"]');
    this.addRoomBtn       = page.locator('[data-testid="add-room-btn"], .add-room-btn').first();
    this.roomNameInput    = page.locator('[data-testid="room-name-input"], [name="roomName"], #roomName').first();
    this.submitBtn        = page.locator('[type="submit"], #btnSubmit, #btnSave, #btnInvite').first();
    this.templateItems    = page.locator('.duplicate-floor-variants__item.rooms-variants__item');
    this.templateNames    = page.locator('.duplicate-floor-variants__item.rooms-variants__item .room-list-item-name, [data-testid="room-template-name"]');
    this.roomMenuBtn      = page.locator('.room-menu-btn, [data-testid="room-menu-btn"]').first();
    this.roomDeleteBtn    = page.locator('[data-testid="delete-room-btn"], .delete-room-btn').first();
    this.roomEditBtn      = page.locator('[data-testid="edit-room-btn"], .edit-room-btn').first();
    this.confirmDeleteBtn = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
    this.createNewRoomBtn = page.locator('#createNewRoom, [data-testid="create-new-room-btn"]').first();
    this.addAreaFieldBtn  = page.locator('#addAreaField, [data-testid="add-area-field-btn"]').first();
    this.areaNameInputs   = page.locator('input[forminput="ROOM_AREA_NAME"]');
  }

  /**
   * Compares two arrays of objects (room → areas).
   */
  compareArraysOfObjects(arr1: Record<string, string[]>[], arr2: Record<string, string[]>[]): boolean {
    for (const obj1 of arr1) {
      const key  = Object.keys(obj1)[0];
      const obj2 = arr2.find(o => Object.prototype.hasOwnProperty.call(o, key));
      if (!obj2) return false;
      if (JSON.stringify(obj1[key].sort()) !== JSON.stringify(obj2[key].sort())) return false;
    }
    return true;
  }

  /**
   * Adds a room inside a specific unit. Falls back to the first add-room button if unit not found.
   */
  async addRoomInUnit(unitName: string): Promise<void> {
    if (!unitName) throw new Error("No unit provided to create a room");
    const unit = this.page.locator('.unit-item, [data-testid="unit-item"]').filter({ hasText: unitName });
    const count = await unit.count();
    if (count > 0) {
      await unit.locator('[data-testid="add-room-btn"], .add-room-btn').click();
    } else {
      await this.addRoomBtn.click();
    }
  }

  /**
   * Finds a room template by name and clicks its action icon by index.
   */
  async findAndClickTemplateIcon(roomName: string, iconIndex: number): Promise<void> {
    await this.templateItems.first().waitFor({ state: 'visible' });
    const templates = await this.templateItems.all();
    for (const template of templates) {
      const name = (await template.innerText()).trim().toLowerCase();
      if (name === roomName.toLowerCase()) {
        const icons = await template.locator('.room-edit-icon, [data-testid="room-edit-icon"]').all();
        await icons[iconIndex].click();
        return;
      }
    }
    throw new Error(`Template "${roomName}" not found`);
  }

  /**
   * Creates a room. If unit is provided, opens Add Room on that unit; otherwise uses the first Add Room button.
   * Pass '_' as unit to target the first unit without an exact name match.
   */
  async createRoom(unit: string | null = null, name: string, notification = true): Promise<void> {
    if (unit) {
      await this.addRoomInUnit(unit);
    } else {
      await this.addRoomBtn.click();
    }
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.fill(name);
    await this.submitBtn.click();
    if (notification) await this.waitForSuccess();
  }

  /** Verifies a room exists. */
  async checkRoomCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.roomTitles, name);
  }

  /** Alias for checkRoomCreated. */
  async checkCreateNewRoom(name: string): Promise<void> {
    await this.checkRoomCreated(name);
  }

  /** Verifies a room was deleted. */
  async checkRoomDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.roomTitles, name);
  }

  /** Returns all room titles. */
  async getRoomNames(): Promise<string[]> {
    return this.roomTitles.allInnerTexts();
  }

  /**
   * Deletes a room via the three-dots menu.
   */
  async deleteRoom(roomName: string, confirm = true): Promise<void> {
    await this.page.locator('.room-name').first().waitFor({ state: 'visible' });
    const rooms = await this.page.locator('.room-name').all();
    for (const roomEl of rooms) {
      const text = (await roomEl.innerText()).trim();
      if (text === roomName) {
        await roomEl.locator('.menu-list-dots-wrapper').click();
        break;
      }
    }
    await this.page.locator('.editMenuList[editmenuroomopen] #deleteRoomBtn').click();
    if (confirm) {
      await this.modal.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Opens the room edit form via the three-dots menu. */
  async openEditRoomFormViaThreeDots(roomName: string): Promise<void> {
    await this.page.locator('.room-name').first().waitFor({ state: 'visible' });
    const rooms = await this.page.locator('.room-name').all();
    for (const roomEl of rooms) {
      const text = (await roomEl.innerText()).trim();
      if (text === roomName) {
        await roomEl.locator('.menu-list-dots-wrapper').click();
        await this.page.locator('.editMenuList[editmenuroomopen] #editRoomBtn').click();
        await this.modal.waitFor({ state: 'visible' });
        return;
      }
    }
    throw new Error(`Room "${roomName}" not found`);
  }

  /** Fills the room name in the open edit modal and optionally saves. */
  async changeRoomTitle(title: string, save = false): Promise<void> {
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.fill(title);
    if (save) {
      await this.submitBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Waits for success notification and checks room is deleted. */
  async checkDeleteRoom(room: string): Promise<void> {
    await this.waitForSuccess();
    await this.checkRoomDeleted(room);
  }

  /**
   * Creates a room with the specified number of areas.
   * @param unit - Unit name (or any string to trigger fallback to first add-room button).
   * @param room - Room name.
   * @param first - If true, skips the "Create New Room" menu step (first room in unit).
   * @param areasNumber - Number of areas to add.
   */
  async createUniqueRoomWithAreas(unit: string | null = null, room: string, first = false, areasNumber = 1): Promise<void> {
    if (unit) {
      await this.addRoomInUnit(unit);
    } else {
      await this.addRoomBtn.click();
    }
    if (!first) {
      await this.createNewRoomBtn.waitFor({ state: 'visible' });
      await this.createNewRoomBtn.click();
    }
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.fill(room);
    for (let i = 0; i < areasNumber; i++) {
      const lastInput = this.areaNameInputs.last();
      await lastInput.fill(i + 'area');
      await this.addAreaFieldBtn.click();
    }
    await this.submitBtn.click();
    await this.waitForSuccess();
  }
}
