import 'dotenv/config';
import config from '../config';

import {
  getCsrfToken,
  login,
  createCompany,
  createUser,
  createMultipleProjects,
  createProjectWithDetails,
  createSAUser,
  addTasksToProject,
  addDrawingToProject,
  addUserMemberViewerToProject,
  addDocumentToProject,
  checkProjectExists,
  createMultipleBoards,
  checkUser,
  createGeneralTask,
  addStatusToProject,
  addMaterialToProject,
  templateCreate,
  getTemplatesByProjectId,
} from './api';

import {
  email,
  password,
  companyPayload,
  companyPayloadPlan,
  randomCompanyPayload,
  projectPayloadMain,
  projectPayloadDoneStatus,
  projectPayloadUnitEdit,
  projectPayloadCA,
  projectPayloadPM,
  projectPayloadSU,
  floor,
  floor2,
  unit,
  templatePayload,
  templatePayloadSecond,
  roomPayload,
  roomPayloadSecond,
  taskPayload,
  taskPayloadDone,
  superUserPayload,
  userAdminName,
  adminUserPayload,
  userAdminNameParallel,
  adminUserParallelPayload,
  userUserManagerName,
  userUserManagerNameParallel,
  userParallelPayloadMember,
  userUserMemberName,
  userUserMemberNameParallel,
  userUserMemberNameTask,
  statusPayload,
  projectPayloadDone,
  drawingPayload,
  documentsPayload,
  projectPayloadPharallel,
  userParalleTestManagerName,
  userParalleTestManager,
  userParallelMemberName,
  userParallelMember,
  userMemberTaskPayload,
  userManagerMainPayload,
  userMainPayloadMember,
  userserParallelPayloadMember,
  subRole,
  userViewerName,
  viewerUserPayload,
  userViewerName2,
  viewerUserPayload2,
  generalTask,
  randomMaterialPayload,
} from './testData';

const baseUrl    = config.baseUrl;
const baseUrlDev = config.baseUrlDev;

const firstCompany = randomCompanyPayload();

console.log(
  config.password,
  baseUrl,
  'baseUrl',
  config.forceEntityCreation,
  'forceEntityCreation',
  baseUrl !== baseUrlDev || config.forceEntityCreation
);

if (baseUrl !== baseUrlDev || config.forceEntityCreation) {
  (async () => {
    try {
      const csrfToken = await getCsrfToken();
      console.log(csrfToken, 'csrfToken');

      const loginRes = await login(email, password);
      const jsessionId = loginRes;
      console.log(
        'Session ID:', loginRes,
        'Super User version', loginRes?.versionOfSU,
        'jsessionId', loginRes?.jsessionId
      );

      if (baseUrl !== baseUrlDev) {
        const su = await createSAUser(email, superUserPayload, loginRes?.versionOfSU);
        console.log('SU data:', su);
      }

      if (jsessionId) {
        await createCompany(companyPayload as unknown as Record<string, unknown>);
        const firstCompanyId = await createCompany(firstCompany);
        console.log(firstCompanyId, 'firstCompanyId');

        const idForPagination = await createCompany(companyPayloadPlan as unknown as Record<string, unknown>);
        await createMultipleProjects(idForPagination as number, 55);
        const companyId = await createCompany(companyPayload as unknown as Record<string, unknown>);
        console.log(companyId, 'companyId');
        console.log('start create and fill projects');

        const mainProjectId = await createProjectWithDetails(
          companyId as number,
          projectPayloadMain as unknown as Record<string, unknown>,
          floor,
          unit,
          templatePayload,
          roomPayloadSecond,
          userMemberTaskPayload as unknown as Record<string, unknown>,
          userUserMemberNameTask,
          taskPayload,
          3,
          1,
          null,
          null
        );

        const templatesIds = await getTemplatesByProjectId(mainProjectId.projectId) as Array<{ name: string; id: number }>;
        await templateCreate(mainProjectId.unitIds[1] as number, templatesIds[0].name, templatePayload, templatesIds[0].id);
        await templateCreate(mainProjectId.unitIds[3] as number, templatesIds[1].name, templatePayload, templatesIds[1].id);

        const projectDone = await createProjectWithDetails(
          companyId as number,
          projectPayloadDone as unknown as Record<string, unknown>,
          floor2,
          unit.slice(0, 1),
          templatePayloadSecond,
          null,
          null, null, null, 0,
          1, null, 2
        );

        const projectDoneStatusId = await createProjectWithDetails(
          companyId as number,
          projectPayloadDoneStatus as unknown as Record<string, unknown>,
          floor2,
          unit.slice(0, 1),
          templatePayloadSecond,
          null,
          adminUserPayload as unknown as Record<string, unknown>,
          userAdminName,
          taskPayload,
          51,
          1, null, 2
        );

        const projectUnitEditId = await createProjectWithDetails(
          companyId as number,
          projectPayloadUnitEdit as unknown as Record<string, unknown>,
          floor2,
          unit,
          null,
          roomPayload,
          null, null, null, 0,
          1,
          statusPayload,
          3
        );

        const projectCAId = await createProjectWithDetails(
          companyId as number,
          projectPayloadCA as unknown as Record<string, unknown>,
          floor2,
          unit,
          templatePayload,
          null,
          adminUserParallelPayload as unknown as Record<string, unknown>,
          userAdminNameParallel,
          null, 0, 1, null, null
        );

        const projectPMId = await createProjectWithDetails(
          companyId as number,
          projectPayloadPM as unknown as Record<string, unknown>,
          floor2,
          unit,
          templatePayload,
          roomPayload,
          userManagerMainPayload as unknown as Record<string, unknown>,
          userUserManagerName,
          taskPayload,
          3, 1, null, null
        );

        const projectSUId = await createProjectWithDetails(
          companyId as number,
          projectPayloadSU as unknown as Record<string, unknown>,
          floor2,
          unit,
          templatePayload,
          null,
          userMainPayloadMember as unknown as Record<string, unknown>,
          userUserMemberName,
          taskPayload,
          2, 1, null, null
        );

        const parallelId = await createProjectWithDetails(
          companyId as number,
          projectPayloadPharallel as unknown as Record<string, unknown>,
          floor,
          unit,
          templatePayload,
          roomPayloadSecond,
          null, null, null, 3, 1, null, null
        );

        await createUser(
          userserParallelPayloadMember.email,
          userserParallelPayloadMember as unknown as Record<string, unknown>,
          companyId as number,
          userUserMemberNameParallel,
          projectSUId.projectId
        );

        await addUserMemberViewerToProject(projectSUId.projectId,     userManagerMainPayload.email,        subRole.MANAGER);
        await addUserMemberViewerToProject(projectDone.projectId,      userserParallelPayloadMember.email,  subRole.MEMBER);
        await addUserMemberViewerToProject(mainProjectId.projectId,    userserParallelPayloadMember.email,  subRole.MEMBER);
        await addUserMemberViewerToProject(projectCAId.projectId,      userserParallelPayloadMember.email,  subRole.MEMBER);
        await addUserMemberViewerToProject(projectUnitEditId.projectId, userMainPayloadMember.email,        subRole.MEMBER);
        await addUserMemberViewerToProject(parallelId.projectId,       userMainPayloadMember.email,         subRole.MEMBER);
        await addUserMemberViewerToProject(mainProjectId.projectId,    userMainPayloadMember.email,         subRole.MEMBER);

        await createUser(
          userParallelPayloadMember.email,
          userParallelPayloadMember as unknown as Record<string, unknown>,
          companyId as number,
          userUserManagerNameParallel
        );

        await addUserMemberViewerToProject(projectSUId.projectId,  userParallelPayloadMember.email, subRole.MANAGER);
        await addUserMemberViewerToProject(parallelId.projectId,   userParallelPayloadMember.email, subRole.MEMBER);
        await addUserMemberViewerToProject(mainProjectId.projectId, userParallelPayloadMember.email, subRole.MEMBER);
        await addUserMemberViewerToProject(projectSUId.projectId,  userParallelPayloadMember.email, subRole.MANAGER);
        await addUserMemberViewerToProject(projectPMId.projectId,  userParallelPayloadMember.email, subRole.MEMBER);

        const caRes = await checkUser(adminUserPayload.email);
        if (caRes) {
          await addTasksToProject(mainProjectId.projectId, taskPayloadDone, 1, caRes.user.id);
          await addTasksToProject(projectPMId.projectId,   taskPayloadDone, 1, caRes.user.id, 'Filter');
        }

        await addDrawingToProject(projectDoneStatusId.projectId, drawingPayload, 51);
        await addDocumentToProject(projectDoneStatusId.projectId, documentsPayload, 51);
        await addMaterialToProject(projectDoneStatusId.projectId, randomMaterialPayload, 51);

        await addUserMemberViewerToProject(projectDone.projectId, userMemberTaskPayload.email, subRole.MEMBER);
        await addUserMemberViewerToProject(projectSUId.projectId, userMemberTaskPayload.email, subRole.MEMBER);

        await createUser(
          userParalleTestManager.email,
          userParalleTestManager as unknown as Record<string, unknown>,
          companyId as number,
          userParalleTestManagerName,
          parallelId.projectId
        );
        await createUser(
          userParallelMember.email,
          userParallelMember as unknown as Record<string, unknown>,
          companyId as number,
          userParallelMemberName,
          parallelId.projectId
        );
        await createUser(
          viewerUserPayload.email,
          viewerUserPayload as unknown as Record<string, unknown>,
          companyId as number,
          userViewerName,
          mainProjectId.projectId
        );

        const viewerUserId1 = await addUserMemberViewerToProject(
          projectDone.projectId,
          userMemberTaskPayload.email,
          subRole.VIEWER
        );

        const viewerUserId2 = await createUser(
          viewerUserPayload2.email,
          viewerUserPayload2 as unknown as Record<string, unknown>,
          companyId as number,
          userViewerName2,
          mainProjectId.projectId
        );

        await createMultipleBoards(companyId as number, 4);

        await addUserMemberViewerToProject(projectSUId.projectId,       viewerUserPayload2.email,     subRole.VIEWER);
        await addUserMemberViewerToProject(projectDoneStatusId.projectId, userManagerMainPayload.email, subRole.MEMBER);

        console.log(viewerUserId2, 'viewerUserId2');

        await login(userMemberTaskPayload.email, config.passwordManagerParallel);
        await createGeneralTask(generalTask, viewerUserId1 as { id: number });

        await login(viewerUserPayload2.email, config.passwordManagerParallel);
        await createGeneralTask(generalTask, viewerUserId2 as { id: number });
      }
    } catch (error: unknown) {
      const err = error as { response?: { data: unknown }; message: string };
      console.error('Error:', err.response ? err.response.data : err.message);
    }
  })();
}
