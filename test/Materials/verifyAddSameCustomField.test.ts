import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { LoginPage } from '../../pages/auth/login.page';
import { CreateMaterialsPage } from '../../pages/materials/create-materials.page';
import { CreateProjectPage } from '../../pages/project/create-project.page';

const paymentStatus = config.randomDate;
const errorText = 'Payment Status with such name already exists';

test.describe('Materials @S48382f8a', () => {
  test.describe('Company Admin', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('Verify that simultaneous attempts to add the same custom field (e.g., Payment Status) are handled correctly @T8d53b341', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Verify that simultaneous attempts to add the same custom field (e.g., Payment Status) are handled correctly');
      try {
        await createProjectPage.goToView(config.projectNameForUserManager);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialsAddMaterialsForm();
        await createMaterialsPage.addCustomStatusInMaterials(false, false, paymentStatus, false, false);

        const page2 = await page.context().newPage();
        const loginPage2 = new LoginPage(page2);
        const createMaterials2 = new CreateMaterialsPage(page2);
        const createProject2 = new CreateProjectPage(page2);

        await loginPage2.userLogIn(config.emailManager, config.passwordManager, config.mainCompanyPage);
        await createProject2.goToView(config.projectNameForUserManager);
        await createMaterials2.goToTab(config.materials);
        await createMaterials2.openMaterialsAddMaterialsForm();
        await createMaterials2.addCustomStatusInMaterials(false, true, paymentStatus);
        await page2.close();

        await createMaterialsPage.clickElement('#createUnitBtnDesk');
        const errorMsgArray = await createMaterialsPage.getLocatorsTextArray('.small-error-text-field');
        expect(errorMsgArray.length).toBeGreaterThan(0);
        for (const er of errorMsgArray) {
          expect(er).toBe(errorText);
        }
        await createMaterialsPage.clickElement('#btnCloseMobile');
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Super Admin', () => {
    test('Delete custom statuses from Payment status dropdown @T4fd0bfd8', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Delete custom statuses from Payment status dropdown');
      try {
        await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
        await createProjectPage.goToView(config.projectNameForUserManager);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialsAddMaterialsForm();
        await createMaterialsPage.deletCustomStatusInMaterials(false, paymentStatus);
        await createMaterialsPage.clickElement('#btnCancelMobile');
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
