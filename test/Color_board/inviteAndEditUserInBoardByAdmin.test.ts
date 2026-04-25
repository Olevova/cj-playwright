import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { customAlphabet } from 'nanoid';

const numberNanoid = customAlphabet('1234567890', 10);

test.describe('Color Board, @S38b4b39a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const userEditChange = 'AdminToUser';
  const phone = numberNanoid(10);

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Admin Create a New Color Board and Column', async ({ colorBoardPage }) => {
    await colorBoardPage.goToCreateColorBoardForm();
    await colorBoardPage.fillColorBoardTitle({ title: config.userColorBoard, notification: true });
  });

  test('Admin Invites Manager (Including Existing Email Check) to the board  @T628c48ba', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.goToInviteUsersForm();
    await inviteUserPage.fillInviteForm({ email: config.emailCA, systemRole: config.systemRoleUser, projectRole: config.projectRoleManager });
    await inviteUserPage.expectFormError(config.userValidation, '#userEmailError');
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTest });
    await inviteUserPage.checkCreateNewUser(config.emailUseForTest);
  });

  test('Admin Invites Member (Including Existing Email Check) to the board @T6b7ee0b1', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.openInviteUserFormInProject();
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTest, systemRole: config.systemRoleUser, projectRole: config.projectRoleMember });
    await inviteUserPage.expectFormError(config.userValidation, '#userEmailError');
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTestMember });
    await inviteUserPage.checkCreateNewUser(config.emailUseForTest);
  });

  test('Admin Invites Viewer (Including Existing Email Check) to the board  @Tb68f3066', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.openInviteUserFormInProject();
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTestMember, systemRole: config.systemRoleUser, projectRole: config.projectRoleViewer });
    await inviteUserPage.expectFormError(config.userValidation, '#userEmailError');
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTestViewer });
    await inviteUserPage.checkCreateNewUser(config.emailUseForTest);
  });

  test('Admin Invites Admin(Including Existing Email Check) to the board @Ted05a152', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.openInviteUserFormInProject();
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTestViewer, systemRole: config.systemRoleAdmin });
    await inviteUserPage.expectFormError(config.userValidation, '#userEmailError');
    await inviteUserPage.fillInviteForm({ email: config.emailUseForTestCA });
    await inviteUserPage.checkCreateNewUser(config.emailUseForTest);
  });

  test('Admin can Change User Role through "Edit User" form on the board @T3f1e5b60', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard();
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.findUser(config.emailUseForTestCA, '', true);
    await inviteUserPage.updateAndCheck({ user: userEditChange, closeForm: true, phone: phone, systemRole: config.systemRoleUser, projectRole: config.projectRoleManager });
    const user = await inviteUserPage.checkUserRoleAndSubRole({ email: config.emailUseForTestCA, role: config.systemRoleUser, subrole: config.projectRoleManager });
    expect(user['role']).toBe(config.systemRoleUser);
    expect(user['subrole']).toBe(config.projectRoleManager);
  });

  test('Admin can remove a user from a color board within Profile @Tf60937c1', async ({ colorBoardPage, inviteUserPage }) => {
    await colorBoardPage.goToColorBoard(config.userAdminName);
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.openUserByClick(false, userEditChange);
    await inviteUserPage.removeUserFromProjectOrBordFromProfile(config.userColorBoard);
    await colorBoardPage.goToColorBoard(config.userAdminName);
    await colorBoardPage.goToExistColorBoard(config.userColorBoard);
    await colorBoardPage.goToTab(config.users);
    await inviteUserPage.checkIfUserRemove(config.emailUseForTestCA, false);
  });

  test('Delete user from company @Tc2677be5', async ({ inviteUserPage }) => {
    await inviteUserPage.goToUserList(config.systemRoleAdmin);
    await inviteUserPage.findUser(config.emailUseForTest);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailUseForTest);
    await inviteUserPage.findUser(config.emailUseForTestViewer);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailUseForTestViewer);
    await inviteUserPage.findUser(config.emailUseForTestMember);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailUseForTestMember);
    await inviteUserPage.findUser(config.emailUseForTestCA);
    await inviteUserPage.removefindUser();
    await inviteUserPage.checkIfUserRemove(config.emailUseForTestCA);
  });

  test('Admin can Delete a Color Board @Ta674b10c', async ({ colorBoardPage }) => {
    await colorBoardPage.goToColorBoard(config.userAdminName);
    await colorBoardPage.deleteColorBoard(config.userColorBoard);
    await colorBoardPage.notificationCheck();
    await colorBoardPage.checkColorBoardDeleted(config.userColorBoard);
  });
});
