import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { createMaterial, cleanupMaterial, attachmentFiles } from '../../utils/materialsHelper';

const materialTag = config.randomDate;

test.describe('Materials @S48382f8a', () => {
  test.describe('Super Admin', () => {
    test('Add materials with all required fields @T8fbddcce', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Add materials with all required fields');
      try {
        await createMaterial(createMaterialsPage, createProjectPage, {
          projectName: config.projectDone,
          user: config.superAdmin,
          companyName: config.companyName,
          tag: materialTag,
          unit: config.unit.SF,
          supplier: config.supplier,
          area: config.areaMT,
          submittalStatus: config.SubmittalStatus.Submitted,
          orderStatus: config.OrderStatus.POSubmitted,
        });
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Company Admin', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('Add more than 4 files to Submital section and Purchasing sections @T75529537', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Add more than 4 files to Submital section and Purchasing sections');
      try {
        await createProjectPage.goToView(config.projectDone);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialFormViaThreeDotsMenu({ tag: materialTag });

        for (let i = 0; i < attachmentFiles.length; i++) {
          await createMaterialsPage.fillOrUpdateMaterialsFields({
            notification: false,
            save: i === attachmentFiles.length - 1,
            file: attachmentFiles[i].file,
            fileSecondInput: attachmentFiles[i].fileSecondInput,
            isUpdate: true,
          });
        }

        const errorUpload = await createMaterialsPage.getUploadErrors();
        expect(errorUpload).toContain(config.filesAttachments);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Add up to 4 files to Purchasing and Submital sections @T8e77cef2', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Add up to 4 files to Purchasing and Submital sections');
      try {
        await createProjectPage.goToView(config.projectDone);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialFormViaThreeDotsMenu({ tag: materialTag });

        const attachmentsToUpload = attachmentFiles.slice(0, 3);
        for (let i = 0; i < attachmentsToUpload.length; i++) {
          await createMaterialsPage.fillOrUpdateMaterialsFields({
            notification: false,
            save: i === attachmentsToUpload.length - 1,
            file: attachmentsToUpload[i].file,
            fileSecondInput: attachmentsToUpload[i].fileSecondInput,
            isUpdate: true,
          });
        }
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Delete materials @T4a4efcdc', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Delete materials');
      try {
        await cleanupMaterial(
          createMaterialsPage,
          createProjectPage,
          config.projectDone,
          config.companyUser,
          materialTag
        );
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
