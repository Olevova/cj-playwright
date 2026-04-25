import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Invite users tests @S22695f61', () => {
  test('Select Add all Users on Add existing user form and unselect the user @T5c9e78b3 @regression', async ({ createProjectPage, inviteUserPage, page }) => {
    await lambdaSetName(page, 'Select Add all Users on Add existing user form and unselect the user');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectNameForUserMember);
      await inviteUserPage.goToTab(config.users);
      await inviteUserPage.removeUserFromProject(config.taskTestUserPM);
      await inviteUserPage.addAllExistingUser(config.projectRoleManager, false);
      await inviteUserPage.unselectUser(config.taskTestUserPM);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Adding all Users on Add existing user form and click "Cancel" @T31cc6057 @regression', async ({ createProjectPage, inviteUserPage, page }) => {
    await lambdaSetName(page, 'Adding all Users on Add existing user form and click "Cancel"');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectNameForUserMember);
      await inviteUserPage.goToTab(config.users);
      const startNumberUser = await inviteUserPage.numberOfItemsInTheList('.company-id');
      await inviteUserPage.addAllExistingUser(config.projectRoleManager, false);
      await inviteUserPage.clickElement('#btnCancel');
      const endNumberUser = await inviteUserPage.numberOfItemsInTheList('.company-id');
      expect(endNumberUser).toBe(startNumberUser);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Add all Users on Add existing user form @T497ff47f @regression', async ({ createProjectPage, inviteUserPage, page }) => {
    await lambdaSetName(page, 'Add all Users on Add existing user form');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectNameForUserMember);
      await inviteUserPage.goToTab(config.users);
      await inviteUserPage.checkUserRoleAndSubRole({
        email: config.emailManagerParallel,
        role: config.systemRoleUser,
        subrole: config.projectRoleManager,
      });
      await inviteUserPage.addAllExistingUser(config.projectRoleManager, true);
      await expect(
        inviteUserPage.addAllExistingUser(config.projectRoleManager, true)
      ).rejects.toThrow();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
