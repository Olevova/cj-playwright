import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';

export class CreateTradePage extends BasePage {
  readonly table: TableComponent;

  private readonly tradesLink: Locator;
  private readonly createTradeBtn: Locator;
  private readonly tradeNameInput: Locator;
  private readonly tradeAddressInput: Locator;
  private readonly tradeAppInput: Locator;
  private readonly tradeCityInput: Locator;
  private readonly tradeZipInput: Locator;
  private readonly tradePhoneInput: Locator;
  private readonly tradeEmailInput: Locator;
  private readonly submitBtn: Locator;
  private readonly tradeNameCells: Locator;
  private readonly tradeIdCells: Locator;
  private readonly tradeDetailsPage: Locator;
  private readonly tradeSettingsTab: Locator;
  private readonly tradeDeleteBtn: Locator;
  private readonly settingsEditBtn: Locator;
  private readonly emptyTable: Locator;
  private readonly confirmDeleteBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.table            = new TableComponent(page);
    this.tradesLink       = page.getByRole('link', { name: /trades/i });
    this.createTradeBtn   = page.getByTestId('create-trade-btn').or(page.locator('.create-trade-btn, #createTradeBtn')).first();
    this.tradeNameInput   = page.locator('#tradeName, [name="name"]').first();
    this.tradeAddressInput = page.locator('#address, [name="address"]').first();
    this.tradeAppInput    = page.locator('#address2, [name="address2"]').first();
    this.tradeCityInput   = page.locator('#city, [name="city"]').first();
    this.tradeZipInput    = page.locator('#zipCode, [name="zipCode"]').first();
    this.tradePhoneInput  = page.locator('#phone, [name="phone"]').first();
    this.tradeEmailInput  = page.locator('#email, [name="email"]').first();
    this.submitBtn        = page.locator('[type="submit"], #btnSubmit').first();
    this.tradeNameCells   = page.locator('td[data-testid="data-name"]');
    this.tradeIdCells     = page.locator('td[data-testid="data-publicId"]');
    this.tradeDetailsPage = page.locator('app-trade-details, .trade-details');
    this.tradeSettingsTab = page.getByTestId('trade-settings-tab').or(page.getByRole('link', { name: /settings/i })).first();
    this.tradeDeleteBtn   = page.getByTestId('delete-trade-btn').or(page.locator('.delete-trade-btn')).first();
    this.settingsEditBtn  = page.getByTestId('settings-edit-btn').or(page.locator('.settings-wrapper__btn-edit')).first();
    this.emptyTable       = page.locator('.data-table__empty');
    this.confirmDeleteBtn = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
  }

  /** Navigates to the trades list. */
  async goToTradesList(): Promise<void> {
    await this.tradesLink.click();
    try {
      await this.emptyTable.waitFor({ state: 'visible', timeout: 1000 });
      return; // Empty list
    } catch {
      // List has items
    }
    await this.table.ensurePaginationSize('100');
  }

  /** Clicks the Create Trade button. */
  async goToCreateTradeForm(): Promise<void> {
    await this.createTradeBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Fills the trade creation/edit form.
   * @returns The trade name that was used.
   */
  async fillTradeForm(obj: {
    name?: string;
    type?: string;
    address?: string;
    app?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    phone?: string;
    email?: string;
  } = {}): Promise<string> {
    const {
      name = `Trade_${Date.now()}`,
      type, address, app, city, state, zipcode, phone, email,
    } = obj;

    await this.tradeNameInput.fill(name);
    if (type)    { await this.selectFromDropdown('Type', type); }
    if (address) { await this.tradeAddressInput.fill(address); }
    if (app)     { await this.tradeAppInput.fill(app); }
    if (city)    { await this.tradeCityInput.fill(city); }
    if (state)   { await this.selectFromDropdown('State', state); }
    if (zipcode) { await this.tradeZipInput.fill(zipcode); }
    if (phone)   { await this.tradePhoneInput.fill(phone); }
    if (email)   { await this.tradeEmailInput.fill(email); }

    return name;
  }

  /** Clicks the submit button on the trade form. */
  async clickCreateTradeBtn(): Promise<void> {
    await this.submitBtn.click();
  }

  /**
   * Fills the form and submits to create a trade.
   * @returns The trade name used.
   */
  async fillCreateTrade(obj: Parameters<CreateTradePage['fillTradeForm']>[0] = {}, notificationCheck = true): Promise<string> {
    const tradeName = await this.fillTradeForm(obj);
    await this.clickCreateTradeBtn();
    if (notificationCheck) await this.waitForSuccess();
    return tradeName;
  }

  /**
   * Edits a trade via the three-dots menu.
   */
  async editTradeViaThreeDotsMenu(tradeName: string, obj: Parameters<CreateTradePage['fillTradeForm']>[0] = {}, notification = true): Promise<string> {
    await this.table.openRowMenuAndSelect(tradeName, 'edit');
    await this.modal.waitFor({ state: 'visible' });
    const newName = await this.fillTradeForm(obj);
    await this.clickCreateTradeBtn();
    if (notification) await this.waitForSuccess();
    return newName;
  }

  /**
   * Edits a trade via the settings page.
   */
  async editTradeViaSettingsPage(tradeName: string, obj: Parameters<CreateTradePage['fillTradeForm']>[0] = {}, notification = true): Promise<string> {
    await this.findAndClickInList(tradeName, this.tradeNameCells);
    await this.tradeDetailsPage.waitFor({ state: 'visible' });
    await this.tradeSettingsTab.click();
    await this.settingsEditBtn.click();
    await this.modal.waitFor({ state: 'visible' });
    const newName = await this.fillTradeForm(obj);
    await this.clickCreateTradeBtn();
    if (notification) await this.waitForSuccess();
    return newName;
  }

  /**
   * Deletes a trade via the three-dots menu.
   */
  async deleteTradeViaThreeDotsMenu(tradeName: string, confirm = true): Promise<void> {
    await this.table.openRowMenuAndSelect(tradeName, 'delete');
    await this.modal.waitFor({ state: 'visible' });
    if (confirm) {
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
      await this.checkItemDeleted(this.tradeNameCells, tradeName);
    }
  }

  /**
   * Deletes a trade via the settings page.
   */
  async deleteTradeViaSettingsPage(tradeName: string, confirm = true): Promise<void> {
    await this.findAndClickInList(tradeName, this.tradeNameCells);
    await this.tradeDetailsPage.waitFor({ state: 'visible' });
    await this.tradeSettingsTab.click();
    await this.tradeDeleteBtn.click();
    if (confirm) {
      await this.modal.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Verifies a trade exists in the table. */
  async verifyTradeExists(tradeName: string): Promise<void> {
    await this.checkItemCreated(this.tradeNameCells, tradeName);
  }

  /** Verifies a trade was deleted. */
  async checkDeleteTrade(tradeName: string, notificationCheck = true): Promise<void> {
    if (notificationCheck) await this.waitForSuccess();
    await this.checkItemDeleted(this.tradeNameCells, tradeName);
  }

  /**
   * Returns all column data for a trade row.
   */
  async getTradeRowData(searchValue: string, searchBy: 'name' | 'id' = 'name'): Promise<Record<string, string>> {
    const searchColumn = searchBy === 'id' ? 'data-publicId' : 'data-name';
    const columns = ['data-publicId', 'data-name', 'data-type', 'data-address1', 'data-phoneNumber', 'data-email', 'data-usersCount'];
    return this.table.getRowDataByColumn(searchValue, searchColumn, columns);
  }
}
