import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Floors tests @S85063df9', () => {
  let urlProjectBuilder = '';

  test('Add a floor with valid name @T15e94306', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'Add a floor with valid name @T15e94306');

    try {
      await createFloorPage.goto('/');
      await createFloorPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
      await (createFloorPage as any).createFloor(config.newFloorName);
      await (createFloorPage as any).checkFloorCreation(config.newFloorName);
      urlProjectBuilder = page.url();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Edit floor name @Tb9d255a2', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'Edit floor name @Tb9d255a2');

    try {
      await page.goto(urlProjectBuilder);
      await (createFloorPage as any).editFloor(config.newFloorName, config.editFloorName);
      await (createFloorPage as any).checkFloorCreation(config.editFloorName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Cancel floor name update @Ta89d3306', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'Cancel floor name update @Ta89d3306');

    try {
      await page.goto(urlProjectBuilder);
      await (createFloorPage as any).editFloor(config.editFloorName, config.newFloorName, false);
      await (createFloorPage as any).clickElement('.cansel-create-btn');
      await (createFloorPage as any).checkFloorCreation(config.editFloorName, false);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete floor in case this is not the last one @T7cdfbba6', async ({ createFloorPage, page }) => {
    await lambdaSetName(page, 'Floors tests @S85063df9:(@T15e94306, @Ta89d3306,@Tb9d255a2,@T7cdfbba6)');

    try {
      await page.goto(urlProjectBuilder);
      await (createFloorPage as any).deleteFloor(config.editFloorName);
      await (createFloorPage as any).checkDeleteFloor(config.editFloorName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
