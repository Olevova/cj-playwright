import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area History @S3b0500ce', () => {
  test.use({ storageState: 'auth-storage/sa.json' });
  test('Area. History Log After remove Actual Start/End Dates @T57259c51', async ({
    createAreaPage,
    areaProgressPage,
    areaActualDatesPage,
    areaHistoryPage,
    page,
  }, testInfo) => {
    await lambdaSetName(page, testInfo.title);

    /** Normalises runs of whitespace to a single space — app may render "x  to  y". */
    const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

    try {
      await createAreaPage.goto('/');
      await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
      await createAreaPage.goToTab(config.projectProgress);
      await areaProgressPage.findAreaInTable();
      await createAreaPage.changeAreaStatus(config.inProgress);
      await createAreaPage.changeAreaStatus(config.done);
      await areaActualDatesPage.getActualDates();
      await areaActualDatesPage.deleteActualDateOnPopUp();
      const timeToStart = new Date().getTime();
      const first  = await areaHistoryPage.getHistoryEntryText();
      const second = await areaHistoryPage.getHistoryEntryText(1);
      const firstHistoryTime = new Date(first.timestamp ?? '').getTime();
      const diffFirst = Math.abs(firstHistoryTime - timeToStart) / 1000;
      expect(diffFirst).toBeLessThan(120);
      expect(norm(`${first.initiator}: ${first.changes}`)).toContain(
        norm(`automatic status change by removing start date: ${config.inProgress} to ${config.toDo}`)
      );
      expect(norm(`${second.initiator}: ${second.changes}`)).toContain(
        norm(`automatic status change by removing end date: ${config.done} to ${config.inProgress}`)
      );
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
