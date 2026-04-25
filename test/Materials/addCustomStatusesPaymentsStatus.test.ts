import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newStatus = config.randomDate;
const errorText = 'Payment Status with such name already exists';

test.describe('Materials @S48382f8a', () => {
  test('Add custom statuses to Payments Status dropdown @T9f7ea7e9 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add custom statuses to Payments Status dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(false, true, newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('It is not possible to add duplicated name in Payment Statuses dropdown @T0570266c @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'It is not possible to add duplicated name in Payment Statuses dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(false, false, newStatus);
      const errorMsgArray = await createMaterialsPage.getLocatorsTextArray('.small-error-text-field');
      expect(errorMsgArray.length).toBeGreaterThan(0);
      for (const er of errorMsgArray) {
        expect(er).toBe(errorText);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete custom statuses from Payments status dropdown @T37877111 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Delete custom statuses from Payments status dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.deletCustomStatusInMaterials(false, newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
