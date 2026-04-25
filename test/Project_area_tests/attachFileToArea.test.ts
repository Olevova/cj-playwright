import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe.serial('Project area tests @S2687e915', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Add attachment to the area comment field @Td1c6313c @regression', async ({ areaCommentsPage }) => {
    await areaCommentsPage.addFileToComment('photo');
    const hasAttachment = await areaCommentsPage.checkAttachmentInComments(config.attachmentFilePhoto);
    if (!hasAttachment) throw new Error('Test failed');
  });

  test('Verify Multimedia File Uploads in Comments and Separate Sections @Ta9c33c11 @regression', async ({ areaCommentsPage }) => {
    await areaCommentsPage.addFileToComment('media', config.attachmentFileVideo);
    const hasVideo = await areaCommentsPage.checkAttachmentInComments(config.attachmentFileVideo);
    if (!hasVideo) throw new Error('Test failed');
    await areaCommentsPage.addFile(config.attachmentFileVideo);
    await areaCommentsPage.checkAttachment(config.attachmentFileVideo);
  });

  test('Behavior for .zip/.rar and .exe File Uploads in Comments and Separate Sections @T8b0b94b2 @regression', async ({ areaCommentsPage }) => {
    await areaCommentsPage.addFileToComment('zip', config.attachmentFileZip);
    const hasZip = await areaCommentsPage.checkAttachmentInComments(config.attachmentFileZip);
    if (!hasZip) throw new Error('Test failed');
    await areaCommentsPage.addFile(config.attachmentFileZip);
    await areaCommentsPage.checkAttachment(config.attachmentFileZip);
  });

  test('Behavior for Document File Uploads in Comments and Separate Sections @Td84c1c49 @regression', async ({ areaCommentsPage }) => {
    await areaCommentsPage.addFileToComment('document', config.attachmentFileDoc);
    const hasDoc = await areaCommentsPage.checkAttachmentInComments(config.attachmentFileDoc);
    if (!hasDoc) throw new Error('Test failed');
    await areaCommentsPage.addFile(config.attachmentFileDoc);
    await areaCommentsPage.checkAttachment(config.attachmentFileDoc);
  });

  test('Delete attachment from the area @T630f4341 @regression', async ({ areaCommentsPage, elementsTabPage: areaTabPage }) => {
    await areaCommentsPage.openAreasWithComment();
    await areaCommentsPage.deleteComment('document');
    if (await areaCommentsPage.checkAttachmentInComments(config.attachmentFileDoc)) throw new Error('Test failed');
    await areaCommentsPage.deleteComment('zip');
    if (await areaCommentsPage.checkAttachmentInComments(config.attachmentFileZip)) throw new Error('Test failed');
    await areaCommentsPage.deleteComment('media');
    if (await areaCommentsPage.checkAttachmentInComments(config.attachmentFileVideo)) throw new Error('Test failed');
    await areaCommentsPage.deleteComment('photo');
    if (await areaCommentsPage.checkAttachmentInComments(config.attachmentFilePhoto)) throw new Error('Test failed');
    await areaCommentsPage.findAndClickInList('Files', '.area-details-tabs-list__link');
    await areaCommentsPage.deleteFile(config.attachmentFileDoc);
    await areaCommentsPage.deleteFile(config.attachmentFileZip);
    await areaCommentsPage.deleteFile(config.attachmentFileVideo);
    await areaTabPage.checkFileAreaTabEmpty();
  });
});
