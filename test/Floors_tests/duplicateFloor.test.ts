import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Floors tests @S85063df9', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  let duplicateFloorName = '';

  test('duplicate floor @Ta32b9177', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'duplicate floor @Ta32b9177');

    try {
      await createFloorPage.goto('/');
      await createFloorPage.openProject({ projectName: config.projectNameMain });
      duplicateFloorName = await (createFloorPage as any).duplicateFloor();
      await (createFloorPage as any).deleteFloor(duplicateFloorName);
      await (createFloorPage as any).checkDeleteFloor(duplicateFloorName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Progress Bar Update After Floor Duplication and Deletion @T0db20201', async ({ createFloorPage, createAreaPage, page }) => {
    await lambdaSetName(page, 'Floors tests @S85063df9:(@T0db20201,@T0db20201)');

    try {
      await createAreaPage.goto('/');
      await createAreaPage.openProject({ projectName: config.projectDone });
      const startProgress = await (createAreaPage as any).getProjectProgress();
      duplicateFloorName = await (createFloorPage as any).duplicateFloor();
      const projectProgress = await (createAreaPage as any).getProjectProgress();
      if (startProgress < projectProgress || projectProgress !== 50) throw new Error('Test failed');
      await (createFloorPage as any).deleteFloor(duplicateFloorName);
      await (createFloorPage as any).checkDeleteFloor(duplicateFloorName);
      const projectProgressAfterDelete = await (createAreaPage as any).getProjectProgress();
      if (startProgress !== projectProgressAfterDelete) throw new Error('Test failed');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
