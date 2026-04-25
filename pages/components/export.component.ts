import path from 'path';
import os from 'os';
import type { Page } from 'playwright';
import { BasePage } from '../base.page';

const isRunningInTeamCity = process.env.RUNNING_IN_TEAMCITY === 'true';
const isRunningInDocker   = process.env.RUNNING_IN_DOCKER   === 'true';
const withoutLambda       = process.env.RUNNING_WITHOUT_VIDEO === 'true';

export class ExportComponent extends BasePage {
  private readonly toolbarMenuBtn: import('playwright').Locator;
  private readonly toolbarMenuItems: import('playwright').Locator;

  constructor(page: Page) {
    super(page);
    this.toolbarMenuBtn = page.getByTestId('menu-btn').first();
    this.toolbarMenuItems = page.locator('.toolbar-menu .toolbar-menu-item, .dots-btn-menu__item');
  }

  /**
   * Exports table data: clicks toolbar menu, deletes existing file, clicks export, reads file.
   * For local runs, intercepts the Playwright download event and saves to ~/Downloads so that
   * checkFileOnDesktop can find it (Playwright stores downloads in a temp dir by default).
   * @param name - Base file name (used for generateFileName / deleteExportFile)
   * @param column - Column name to extract from the XLSX
   */
  async exportTableData(name: string, column = 'Materials'): Promise<unknown[]> {
    await this.toolbarMenuBtn.click();
    await this.deleteExportFile(name);

    const isLocalRun = !withoutLambda && !isRunningInDocker && !isRunningInTeamCity;
    if (isLocalRun) {
      const fileName = await this.generateFileName(name);
      const downloadPath = path.join(os.homedir(), 'Downloads', fileName);
      const [download] = await Promise.all([
        this.page.waitForEvent('download'),
        this.toolbarMenuItems.filter({ hasText: /export/i }).click(),
      ]);
      await download.saveAs(downloadPath);
    } else {
      await this.toolbarMenuItems.filter({ hasText: /export/i }).click();
    }

    const file = await this.checkFileOnDesktop(name);
    if (!Array.isArray(file)) throw new Error('File data is not an array');
    return (file as Record<string, unknown>[])
      .filter(i => i[column] !== 'ID')
      .map(i => i[column]);
  }
}
