import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { AreaPopupBase } from './area-popup.base';
import config from '../../../utils/config';

export class AreaCommentsPage extends AreaPopupBase {
  // ── Comments / file locators ──────────────────────────────────────────────
  private readonly areaCommentsList: Locator;
  private readonly areaFileItem: Locator;
  private readonly areaCommentInnerItem: Locator;
  private readonly areaEditor: Locator;
  private readonly areaSaveCommentBtn: Locator;
  private readonly areaFileNameTime: Locator;
  private readonly areaFileContainerNg: Locator;
  private readonly areaFileListItem: Locator;
  private readonly areaEditMenuList: Locator;
  private readonly filePreviewModal: Locator;
  private readonly filePreviewTitle: Locator;
  private readonly filePreviewImage: Locator;
  private readonly commentToolbarFileInput: Locator;
  private readonly fileInputMobile: Locator;
  private readonly areaFormBackdrop: Locator;

  // ── User mention locators ──────────────────────────────────────────────────
  private readonly areaQlFormats: Locator;
  private readonly areaMentionList: Locator;
  private readonly areaMentionMark: Locator;
  private readonly userSettingsTitle: Locator;
  private readonly areaIdEl: Locator;

  constructor(page: Page) {
    super(page);

    // Comments / files
    this.areaCommentsList      = page.locator('.comments-list__item');
    this.areaFileItem          = page.locator('.file-item');
    this.areaCommentInnerItem  = page.locator('.comments-list__item--inner');
    this.areaEditor            = page.locator('.ql-editor.ql-blank');
    this.areaSaveCommentBtn    = page.locator('.btn-save-comment');
    this.areaFileNameTime      = page.locator('.fileName-with-timeLeft');
    this.areaFileContainerNg   = page.locator('.files-container .ng-star-inserted');
    this.areaFileListItem      = page.locator('.files-container .comments-items > .ng-star-inserted');
    this.areaEditMenuList      = page.locator('.editMenuList[editmenucommentopen]');
    this.filePreviewModal      = page.locator('app-file-preview');
    this.filePreviewTitle      = page.locator('.modal-preview-title');
    this.filePreviewImage      = page.locator('app-file-preview .tui-image-editor-canvas-container');
    this.commentToolbarFileInput = page.locator('.toolbar-wrapper .input-file').first();
    this.fileInputMobile       = page.locator('#fileInputMobile');
    this.areaFormBackdrop      = page.locator('app-area-form .backdrop');

    // User mentions
    this.areaQlFormats         = page.locator('.ql-formats');
    this.areaMentionList       = page.locator('#quill-mention-list');
    this.areaMentionMark       = page.locator('.mention[data-denotation-char="@"]');
    this.userSettingsTitle     = page.locator('.userName-settings-title');
    this.areaIdEl              = page.locator('.area-details-way.area-code');
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private async enterAndSaveComment(comment: string): Promise<void> {
    await this.areaEditor.click();
    await this.page.keyboard.type(comment);
    await expect(this.areaSaveCommentBtn.first()).toBeVisible();
    await this.areaSaveCommentBtn.first().click();
    await this.areaSaveCommentBtn.first().waitFor({ state: 'detached' });
    await this.waitForSuccess();
  }

  private async editCommentInPopUp(oldcomment: string, newcomment: string): Promise<void> {
    const firstComment = this.areaCommentInnerItem.first();
    await expect(firstComment.locator('p')).toHaveText(oldcomment);
    await firstComment.locator('#menuListEditCommentOpen').click();
    await expect(this.areaEditMenuList).toBeVisible();
    await this.areaEditMenuList.locator('#editUnitBtn').click();
    const editInput = this.page.locator('.ql-editor[contenteditable="true"]').nth(1);
    await editInput.fill(newcomment);
    const activeForm = this.page.locator('.editorWrapper[open="true"]');
    await activeForm.locator('.btn-save-comment').first().click();
  }

  private async deleteCommentFromPopUp(commentsdel: string): Promise<boolean> {
    const hasAny = await this.areaCommentInnerItem.first().isVisible({ timeout: 2000 }).catch(() => false);
    if (!hasAny) return false;
    const target = this.areaCommentInnerItem.filter({ hasText: new RegExp(commentsdel.trim(), 'i') });
    const exists = await target.first().isVisible({ timeout: 2000 }).catch(() => false);
    if (!exists) return false;
    await target.first().locator('#menuListEditCommentOpen').click();
    await expect(this.areaEditMenuList).toBeVisible();
    await this.areaEditMenuList.locator('#deleteUnitBtn').click();
    return true;
  }

  private async deleteFileInPopUp(file: string): Promise<void> {
    await expect(this.areaFileContainerNg.first()).toBeVisible();
    const target = this.areaFileListItem.filter({ hasText: new RegExp(file.trim(), 'i') });
    await expect(target.first()).toBeVisible();
    await target.first().locator('#menuListEditCommentOpen').click();
    await expect(this.areaEditMenuList).toBeVisible();
    await this.areaEditMenuList.locator('#deleteUnitBtn').click();
  }

  // ── Public methods ────────────────────────────────────────────────────────

  /** Opens the first area in the list (optional) then saves a comment. */
  async addComment(comment: string, areaPopUpClose = true): Promise<void> {
    if (areaPopUpClose) {
      await this.areaListItem.first().click();
    }
    await this.enterAndSaveComment(comment);
  }

  /** Verifies the comment save button is disabled when no text is entered. */
  async checkSaveBtnForCommentDisabled(): Promise<void> {
    await this.areaListItem.first().click();
    await this.areaEditor.click();
    await expect(this.areaSaveCommentBtn).toBeDisabled();
  }

  /** Edits a comment and optionally waits for the success notification. */
  async editComment(oldcomment: string, newcomment: string, notification = true): Promise<void> {
    await this.editCommentInPopUp(oldcomment, newcomment);
    if (notification) await this.waitForSuccess();
  }

  /** Deletes a comment and optionally waits for the success notification. If comment not found, skips silently. */
  async deleteComment(commentsdel: string, notification = true): Promise<void> {
    const deleted = await this.deleteCommentFromPopUp(commentsdel);
    if (deleted && notification) await this.waitForSuccess();
  }

  /** Clicks a file attachment and verifies the preview modal shows the correct image. */
  async checkImagePreview(imageName: string, isComment = true): Promise<void> {
    const checkModalContent = async (): Promise<void> => {
      await expect(this.filePreviewModal).toBeVisible();
      await expect(this.filePreviewTitle).toHaveText(imageName);
      await expect(this.filePreviewImage).toBeVisible();
    };
    if (isComment) {
      const target = this.areaCommentInnerItem
        .filter({ has: this.page.locator('.file-item') })
        .filter({ hasText: new RegExp(imageName, 'i') });
      await expect(target.first()).toBeVisible();
      await target.first().locator('.file-img').click();
    } else {
      await expect(this.areaFileContainerNg.first()).toBeVisible();
      const target = this.areaFileItem.filter({ hasText: new RegExp(imageName, 'i') });
      await expect(target.first()).toBeVisible();
      await target.first().locator('.file-img').click();
    }
    await checkModalContent();
  }

  /** Deletes a file attachment and waits for the success notification. */
  async deleteFile(file: string): Promise<void> {
    await this.deleteFileInPopUp(file);
    await this.waitForSuccess();
  }

  /** Opens the first area in the list and waits for comments to load. */
  async openAreasWithComment(): Promise<void> {
    await this.areaListItem.first().click();
    await expect(this.areaEditor).toBeVisible();
    await expect(this.areaCommentInnerItem.first()).toBeVisible();
  }

  /** Opens an area (optional), attaches a file to the comment toolbar, and saves. */
  async addFileToComment(
    comment?: string,
    file = 'JavaScript.png',
    notification = true,
    areaPopUpClose = true
  ): Promise<void> {
    if (areaPopUpClose) {
      await this.areaListItem.first().click();
    }
    await expect(this.areaEditor).toBeVisible();
    await this.areaEditor.click();
    if (comment !== undefined) {
      await this.page.keyboard.type(comment);
    }
    await this.attachFile(this.commentToolbarFileInput, file);
    await expect(this.areaSaveCommentBtn.first()).toBeVisible();
    if (notification) {
      await this.areaSaveCommentBtn.first().click();
      await this.waitForSuccess();
    }
  }

  /** Attaches a general file to the area and optionally waits for notification. */
  async addFile(
    file: string = config.attachmentFilePhoto,
    notification = true
  ): Promise<void> {
    await this.attachFile(this.fileInputMobile, file);
    if (notification) await this.waitForSuccess();
  }

  /** Clicks the Files tab and verifies the given filename is present. */
  async checkAttachment(filename: string): Promise<void> {
    await this.findAndClickInList('Files', this.areaDetailsTabListLink);
    await expect(this.areaFileNameTime.first()).toBeVisible({ timeout: 5000 });
    await expect(this.areaFileNameTime.filter({ hasText: filename })).toBeVisible();
  }

  /** Returns true if the given file is found as an attachment in the comments list. */
  async checkAttachmentInComments(filename: string): Promise<boolean> {
    const visible = await this.areaCommentsList.first().isVisible().catch(() => false);
    if (!visible) return false;
    const comments = await this.areaCommentsList.all();
    for (const el of comments) {
      const fileNameEl = el.locator('.fileName-with-timeLeft');
      if (await fileNameEl.count() === 0) continue;
      if ((await fileNameEl.innerText()) === filename) return true;
    }
    return false;
  }

  /** Counts comments and file attachments inside the open area form. */
  async checkNumberCommentsAndAttachments(): Promise<{ comments: number; attachment: number }> {
    await expect(this.areaFormBackdrop).toBeVisible();
    const items = await this.areaCommentsList.all();
    let commentsCounter = 0;
    let attachmentCounter = 0;
    for (const item of items) {
      if (await item.locator('.comments-list__comment-text p').count() > 0) commentsCounter++;
      if (await item.locator('.file-item').count() > 0) attachmentCounter++;
    }
    return { comments: commentsCounter, attachment: attachmentCounter };
  }

  /** Attaches alternating doc/photo files to comments for the specified number of iterations. */
  async addingCertainNumberOfFilesToComments(iterations = 5): Promise<void> {
    for (let i = 0; i < iterations; i++) {
      const fileForAttach = i % 2 === 0 ? config.attachmentFileDoc : config.attachmentFilePhoto;
      await this.addFileToComment(undefined, fileForAttach, false, false);
    }
  }

  /** Opens the first area, adds a user @mention in the comment field, and saves. */
  async addUser(username: string): Promise<void> {
    await this.areaListItem.first().click();
    await expect(this.areaEditor).toBeVisible();
    await this.areaEditor.click();
    await expect(this.areaSaveCommentBtn.first()).toBeVisible();
    await this.areaQlFormats.click();
    await expect(this.areaMentionList).toBeVisible();
    await this.areaMentionList.locator('p').filter({ hasText: username }).first().click();
    await expect(this.areaSaveCommentBtn.first()).toBeVisible();
    await this.areaSaveCommentBtn.first().click();
    await this.waitForSuccess();
  }

  /** Clicks the @mention link in the first comment and verifies the user settings page. */
  async goToUserList(): Promise<string> {
    const firstComment = this.areaCommentInnerItem.first();
    const mentionSpan  = firstComment.locator('p span.mention');
    const userName     = await mentionSpan.getAttribute('data-value');
    const areaName     = await this.areaIdEl.innerText();
    await mentionSpan.click();
    await expect(this.userSettingsTitle).toBeVisible();
    await expect(this.userSettingsTitle).toHaveText(userName ?? '');
    return areaName;
  }

  /** Opens the first area, finds the @mention comment, and deletes it. */
  async deleteUserFromComment(commentsdel: string): Promise<void> {
    await this.areaListItem.first().click();
    await expect(this.areaMentionMark).toBeVisible();
    const firstComment = this.areaCommentInnerItem.first();
    const commentTextEl = firstComment.locator('.mention span[contenteditable="false"]');
    await expect(commentTextEl).toHaveText(commentsdel);
    await firstComment.locator('#menuListEditCommentOpen').click();
    await expect(this.areaEditMenuList).toBeVisible();
    await this.areaEditMenuList.locator('#deleteUnitBtn').click();
    await this.waitForSuccess();
  }
}
