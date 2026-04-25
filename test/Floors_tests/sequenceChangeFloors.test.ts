import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Floors tests @S85063df9', () => {
  let urlProjectBuilder = '';

  test('units @T3b4b3792 @regression', async ({ createUnitPage, page }) => {
    await lambdaSetName(page, 'units sequence change @T3b4b3792');

    try {
      await createUnitPage.goto('/');
      await createUnitPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
      await (createUnitPage as any).sequenceChange('.unit-name-with-btn-wrapper');
      await (createUnitPage as any).checkSequence('.unit-name-with-btn-wrapper');
      await (createUnitPage as any).sequenceChange('.unit-name-with-btn-wrapper');
      await (createUnitPage as any).checkSequence('.unit-name-with-btn-wrapper');
      urlProjectBuilder = page.url();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('floor @Tad86aea3', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'floor sequence change @Tad86aea3');

    try {
      await page.goto(urlProjectBuilder);
      await (createFloorPage as any).sequenceChange('.cdk-drag .floor-item');
      await (createFloorPage as any).checkSequence('.cdk-drag .floor-item');
      await (createFloorPage as any).sequenceChange('.cdk-drag .floor-item');
      await (createFloorPage as any).checkSequence('.cdk-drag .floor-item');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('SA Can Rearrange Rooms @Tf144a382 @regression', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'Floors tests @S85063df9:(@T3b4b3792,@Tad86aea3,@Tf144a382)');

    try {
      await page.goto(urlProjectBuilder);
      await (createFloorPage as any).sequenceChange('app-room-block');
      await (createFloorPage as any).checkSequence('app-room-block');
      await (createFloorPage as any).sequenceChange('app-room-block');
      await (createFloorPage as any).checkSequence('app-room-block');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
