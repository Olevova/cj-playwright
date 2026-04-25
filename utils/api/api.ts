import axios, { AxiosInstance } from 'axios';
import config from '../config';
import { customAlphabet } from 'nanoid';
import { ramdomProjectPayload } from './testData';

console.log(config.baseUrlBackend, config.forceEntityCreation);

const numberNanoid = customAlphabet('1234567890', 10);

const apiClient: AxiosInstance = axios.create({
  baseURL: config.baseUrlBackend,
  headers: {},
  withCredentials: true,
});

function setAuthHeader(jsessionId: string): void {
  const cookie = `JSESSIONID=${jsessionId}`;
  const existingCookies = (apiClient.defaults.headers.common['Cookie'] as string) || '';
  apiClient.defaults.headers.common['Cookie'] = existingCookies
    ? `${existingCookies}; ${cookie}`
    : cookie;
}

function setAuthHeaderCsrfToken(csrfToken: string | undefined, setCookieHeader: string[] | undefined): void {
  if (csrfToken) {
    apiClient.defaults.headers.common['X-XSRF-TOKEN'] = csrfToken;
  }
  if (setCookieHeader) {
    const xsrfCookie = setCookieHeader.find(cookie => cookie.startsWith('XSRF-TOKEN='));
    if (xsrfCookie) {
      console.log('XSRF-TOKEN Cookie:', xsrfCookie);
      apiClient.defaults.headers.common['Cookie'] = xsrfCookie;
    } else {
      console.error('XSRF-TOKEN cookie not found in Set-Cookie header.');
    }
  }
}

export async function getCsrfToken(): Promise<{ csrfToken: string; setCookieHeader: string[] | undefined }> {
  try {
    const csrfResponse = await apiClient.get<{ token: string }>('/csrf/token', {
      withCredentials: true,
    });
    const csrfToken = csrfResponse.data.token;
    const setCookieHeader = csrfResponse.headers['set-cookie'];
    console.log('Set-Cookie Header:', setCookieHeader);
    setAuthHeaderCsrfToken(csrfToken, setCookieHeader);
    return { csrfToken, setCookieHeader };
  } catch (error: unknown) {
    const err = error as { response?: { data: unknown }; message: string };
    console.error('Failed to fetch CSRF token:', err.response ? err.response.data : err.message);
    throw error;
  }
}

export async function login(
  email: string,
  password: string
): Promise<{ jsessionId: string | undefined; versionOfSU: unknown } | undefined> {
  const url = `${config.baseUrlBackend}/login`;
  console.log('url', url);
  const formData = new FormData();
  formData.append('email', email);
  formData.append('password', password);
  formData.append('remember_me', 'off');
  try {
    const response = await apiClient.post<{ version: unknown }>(url, formData, {
      headers: { Accept: 'application/json, text/plain, */*' },
      withCredentials: true,
    });
    const versionOfSU = response.data.version;
    const setCookieHeader = response.headers['set-cookie'];
    console.log('Set-Cookie Header:', setCookieHeader);
    let jsessionId: string | undefined;
    if (setCookieHeader) {
      const jsessionCookie = setCookieHeader.find(cookie => cookie.startsWith('JSESSIONID='));
      if (jsessionCookie) {
        jsessionId = jsessionCookie.split(';')[0].split('=')[1];
        console.log('Extracted JSESSIONID Token:', jsessionId);
        setAuthHeader(jsessionId);
      } else {
        console.error('JSESSIONID cookie not found in Set-Cookie header.');
      }
    } else {
      console.error('Set-Cookie header is missing in response.');
    }
    return { jsessionId, versionOfSU };
  } catch (error: unknown) {
    const err = error as Error;
    console.log(error);
    console.error('Error:', err.message);
  }
}

interface UserData {
  user: {
    id: number;
    email: string;
    [key: string]: unknown;
  };
  id: number;
  role?: string;
  [key: string]: unknown;
}

export async function checkUser(userMail: string): Promise<UserData | false> {
  try {
    const response = await apiClient.get<{ content: UserData[] }>('/api/user/list');
    const data = response.data;
    const userExists = data.content.find(user => user.user.email === userMail);
    return userExists || false;
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error:', err.message);
    return false;
  }
}

export async function firstUserByRole(role: string): Promise<UserData | false> {
  try {
    const response = await apiClient.get<{ content: UserData[] }>('/api/user/list');
    const data = response.data;
    const firstUserExist = data.content.find(user => user.role === role);
    console.log(firstUserExist, 'userExists');
    return firstUserExist || false;
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error:', err.message);
    return false;
  }
}

export async function createSAUser(
  userEmail: string,
  createData: Record<string, unknown>,
  version: unknown
): Promise<unknown> {
  const user = await checkUser(userEmail);
  if (!user) {
    try {
      const userData = { ...createData, version };
      const userResponse = await apiClient.put<unknown>('/api/user', userData);
      return userResponse.data;
    } catch (error: unknown) {
      console.error('Error:', error);
    }
  }
  return user;
}

export async function createUser(
  userEmail: string,
  createData: Record<string, unknown>,
  companyId: number,
  userName: string,
  projectId: number | null = null,
  password: boolean = config.forceEntityCreation
): Promise<unknown> {
  const user = await checkUser(userEmail);
  console.log(user, 'user in');

  const userId = user ? user.id : undefined;
  console.log(userId, 'userId');

  if (!userId) {
    const userData = { ...createData, projectId, companyId };
    console.log(userData, 'for create');
    try {
      await apiClient.post(
        password ? '/api/user/invite?lrgjndhcjk=true' : '/api/user/invite',
        userData
      );
      const newUser = await checkUser(userEmail);
      console.log(newUser, 'user after invite');

      if (newUser) {
        const userEditPayload = {
          ...newUser.user,
          name: userName,
          countryCode: '+380',
          phone: `${numberNanoid(10)}`,
        };
        console.log('user for update', userEditPayload);
        const userResponse = await apiClient.put<unknown>('/api/user', userEditPayload);
        console.log((userResponse.data as Record<string, unknown>), 'last res');
        return userResponse.data;
      }
    } catch (error: unknown) {
      const err = error as Error;
      console.error('Error:', err.message);
    }
  }
  return userId;
}

export async function addUserMemberViewerToProject(
  projectId: number,
  userEmail: string,
  subRole: string
): Promise<unknown> {
  try {
    const user = await checkUser(userEmail);
    if (!user) throw new Error(`User ${userEmail} not found`);
    const userId = user.user.id;
    console.log('user id:', userId);
    const userResponse = await apiClient.post<unknown>(
      `/api/project/${projectId}/employees`,
      [userId],
      { params: { subRole } }
    );
    console.log(userResponse.data, 'last res');
    return userResponse.data;
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error:', err.message);
  }
}

export async function checkCompanyExists(companyName: string): Promise<number | false> {
  try {
    const response = await apiClient.get<{ content: Array<{ name: string; id: number }> }>('/api/company/list');
    const data = response.data;
    const companyExists = data.content.find(company => company.name === companyName);
    return companyExists ? companyExists.id : false;
  } catch (error: unknown) {
    console.error('List companies error:', error);
    return false;
  }
}

export async function checkProjectExists(projectName: string): Promise<number | false> {
  try {
    const response = await apiClient.get<{ content: Array<{ name: string; id: number }> }>(
      '/api/project/list',
      { params: { pageSize: 100 } }
    );
    const data = response.data;
    const projectExists = data.content.find(project => project.name === projectName);
    console.log(projectExists, 'id');
    return projectExists ? projectExists.id : false;
  } catch (error: unknown) {
    console.error('List projects error:', error);
    return false;
  }
}

export async function checkColorBoardExists(companyId: number, colorBoardCheck: string): Promise<number | false> {
  try {
    const response = await apiClient.get<{ content: Array<{ name: string; id: number }> }>(
      `/api/colorBoard/list?companyId=${companyId}`,
      { params: { pageSize: 100 } }
    );
    const data = response.data;
    const colorBoardExist = data.content.find(colorBoard => colorBoard.name === colorBoardCheck);
    console.log(colorBoardExist, 'id');
    return colorBoardExist ? colorBoardExist.id : false;
  } catch (error: unknown) {
    console.error('List boards error:', error);
    return false;
  }
}

export async function createCompany(companyData: Record<string, unknown>): Promise<number | undefined> {
  try {
    const companyId = await checkCompanyExists(companyData.name as string);
    console.log('companyId:', companyId);
    if (!companyId) {
      const response = await apiClient.post<{ id: number }>('/api/company', companyData);
      return response.data.id;
    }
    return companyId;
  } catch (error: unknown) {
    console.log(error, 'error');
  }
}

export async function createProject(companyId: number, projectData: Record<string, unknown>): Promise<number | undefined> {
  try {
    const projectId = await checkProjectExists(projectData.name as string);
    if (!projectId) {
      const response = await apiClient.post<{ id: number }>(
        `/api/project?companyId=${companyId}`,
        projectData
      );
      return response.data.id;
    }
    return projectId;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function createColorBoard(companyId: number, colorBoard: string): Promise<number | undefined> {
  try {
    const colorBoardId = await checkColorBoardExists(companyId, colorBoard);
    if (!colorBoardId) {
      const response = await apiClient.post<{ id: number }>(
        `/api/colorBoard?companyId=${companyId}&boardName=${colorBoard}`
      );
      return response.data.id;
    }
    return colorBoardId;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function createFloorInProject(projectId: number, floor: string): Promise<number | undefined> {
  try {
    const response = await apiClient.post<{ id: number }>(
      `/api/floor?projectId=${projectId}&floorName=${floor}`
    );
    return response.data.id;
  } catch (error: unknown) {
    console.log(error, 'error');
  }
}

export async function unitCreate(floorId: number, unit: string): Promise<number | undefined> {
  try {
    const response = await apiClient.post<{ id: number }>(
      `/api/unit?floorId=${floorId}&unitName=${unit}`
    );
    console.log(response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function getTemplatesByProjectId(projectId: number): Promise<unknown[]> {
  try {
    const response = await apiClient.get<unknown[]>(
      `/api/template/short?projectId=${projectId}`,
      {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      }
    );
    return response.data || [];
  } catch (error: unknown) {
    console.error(`Error fetching templates for project ${projectId}:`, error);
    throw error;
  }
}

export async function templateCreate(
  unitId: number,
  templateName: string,
  templatePayload: Record<string, unknown>,
  templateId: number | null = null
): Promise<Record<string, unknown> | undefined> {
  try {
    const url = templateId
      ? `/api/room?unitId=${unitId}&templateName=${templateName}&templateId=${templateId}`
      : `/api/room?unitId=${unitId}&templateName=${templateName}`;
    const payLoad = { ...templatePayload, name: templateName };
    const response = await apiClient.post<Record<string, unknown>>(url, payLoad);
    console.log(response.data);
    return response.data;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function roomCreate(unitId: number, roomPayload: Record<string, unknown>): Promise<Record<string, unknown> | undefined> {
  try {
    const response = await apiClient.post<Record<string, unknown>>(
      `/api/room?unitId=${unitId}`,
      roomPayload
    );
    console.log(response.data);
    return response.data;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function taskCreate(projectId: number, taskPayload: Record<string, unknown>): Promise<number | undefined> {
  try {
    const formData = new FormData();
    formData.append('task', JSON.stringify(taskPayload));
    const response = await apiClient.post<{ id: number }>(
      `/api/task?projectId=${projectId}`,
      formData
    );
    console.log(response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function createGeneralTask(
  taskPayload: Record<string, unknown>,
  user: { id: number } | number | null = null
): Promise<number> {
  try {
    const finalPayload = { ...taskPayload };
    if (user) {
      (finalPayload as Record<string, unknown>).member =
        typeof user === 'object' ? { id: (user as { id: number }).id } : { id: user };
    }

    const formData = new FormData();
    formData.append('task', JSON.stringify(finalPayload));

    const response = await apiClient.post<{ id: number }>('/api/task', formData, {
      withCredentials: true,
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    console.log('General task created:', response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.error('Error creating general task:', error);
    throw error;
  }
}

export async function drawingCreate(projectId: number, drawingPayload: Record<string, string>): Promise<number | undefined> {
  try {
    const queryString = new URLSearchParams(drawingPayload).toString();
    const response = await apiClient.post<{ id: number }>(
      `/api/project/${projectId}/drawing?${queryString}`
    );
    console.log(response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function documentCreate(projectId: number, documentPayload: Record<string, string>): Promise<number | undefined> {
  try {
    const queryString = new URLSearchParams(documentPayload).toString();
    const response = await apiClient.post<{ id: number }>(
      `/api/project/${projectId}/document?${queryString}`
    );
    console.log(response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function materialCreate(projectId: number, materialPayload: Record<string, unknown>): Promise<number | undefined> {
  try {
    const formData = new FormData();
    formData.append('material', JSON.stringify(materialPayload));
    const response = await apiClient.post<{ id: number }>(
      `/api/material?projectId=${projectId}`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    console.log(response.data);
    return response.data.id;
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function getMaterialUnits(projectId: number): Promise<unknown[]> {
  try {
    const response = await apiClient.get<unknown[]>(`/api/material/units?projectId=${projectId}`);
    return response.data;
  } catch (error: unknown) {
    console.log(error);
    return [];
  }
}

export async function getMaterialPaymentStatuses(projectId: number): Promise<unknown[]> {
  try {
    const response = await apiClient.get<unknown[]>(`/api/material/paymentStatus?projectId=${projectId}`);
    return response.data;
  } catch (error: unknown) {
    console.log(error);
    return [];
  }
}

export async function getMaterialStoredLocations(projectId: number): Promise<unknown[]> {
  try {
    const response = await apiClient.get<unknown[]>(`/api/material/storedLocation?projectId=${projectId}`);
    return response.data;
  } catch (error: unknown) {
    console.log(error);
    return [];
  }
}

function pickDefaultByName(list: unknown[], name: string): Record<string, unknown> | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  return (list as Record<string, unknown>[]).find(item => item['name'] === name) || (list[0] as Record<string, unknown>);
}

export async function addTasksToProject(
  projectId: number,
  taskPayload: Record<string, unknown>,
  number: number,
  userId: number,
  name: string | null = null
): Promise<void> {
  console.log(userId, 'userId');
  for (let i = 0; i < number; i++) {
    let payload: Record<string, unknown> = {
      ...taskPayload,
      name: `Task${i}`,
      member: { ...(taskPayload.member as Record<string, unknown>), id: userId },
    };
    if (name) {
      payload = {
        ...taskPayload,
        name: `${name}`,
        member: { ...(taskPayload.member as Record<string, unknown>), id: userId },
      };
    }
    await taskCreate(projectId, payload);
  }
}

export async function addDrawingToProject(
  projectId: number,
  drawingPayload: Record<string, string>,
  number: number
): Promise<void> {
  for (let i = 0; i < number; i++) {
    const payload = { ...drawingPayload, name: `Drawings${i}` };
    console.log('payload', payload);
    await drawingCreate(projectId, payload);
  }
}

export async function addDocumentToProject(
  projectId: number,
  drawingPayload: Record<string, string>,
  number: number
): Promise<void> {
  for (let i = 0; i < number; i++) {
    const payload = { ...drawingPayload, name: `Documents${i}` };
    console.log('payload', payload);
    await documentCreate(projectId, payload);
  }
}

export async function addMaterialToProject(
  projectId: number,
  materialPayload: Record<string, unknown>,
  number: number
): Promise<void> {
  const [units, paymentStatuses, storedLocations] = await Promise.all([
    getMaterialUnits(projectId),
    getMaterialPaymentStatuses(projectId),
    getMaterialStoredLocations(projectId),
  ]);

  const defaultUnit           = pickDefaultByName(units, 'No Unit');
  const defaultPaymentStatus  = pickDefaultByName(paymentStatuses, 'No Status');
  const defaultStoredLocation = pickDefaultByName(storedLocations, 'No Location');

  if (!defaultUnit || !defaultPaymentStatus || !defaultStoredLocation) {
    throw new Error('Material defaults are missing for this project');
  }

  for (let i = 0; i < number; i++) {
    const baseTag = (materialPayload.tag as string) || 'Material';
    const selectedUnit           = (materialPayload.unit as Record<string, unknown>)?.id ? materialPayload.unit as Record<string, unknown> : defaultUnit;
    const selectedPaymentStatus  = (materialPayload.paymentStatus as Record<string, unknown>)?.id ? materialPayload.paymentStatus as Record<string, unknown> : defaultPaymentStatus;
    const selectedStoredLocation = (materialPayload.storedLocation as Record<string, unknown>)?.id ? materialPayload.storedLocation as Record<string, unknown> : defaultStoredLocation;
    const payload = {
      ...materialPayload,
      tag: `${baseTag}${i}`,
      unit:            { id: selectedUnit['id'] },
      paymentStatus:   { id: selectedPaymentStatus['id'] },
      storedLocation:  { id: selectedStoredLocation['id'] },
    };
    console.log('payload', payload);
    await materialCreate(projectId, payload);
  }
}

interface ProjectStatuses {
  currentConfig: Record<string, unknown>;
  lastStatus: Record<string, unknown>;
}

export async function getProjectStatuses(projectId: number): Promise<ProjectStatuses> {
  try {
    const res = await apiClient.get<Record<string, unknown>>(
      `/api/project/${projectId}/areaStatus`,
      { withCredentials: true, headers: { 'Content-Type': 'application/json' } }
    );
    const currentConfig = res.data;
    if (!currentConfig['areaStatuses'] || !Array.isArray(currentConfig['areaStatuses'])) {
      throw new Error('No areaStatuses found in project config');
    }
    const areaStatuses = currentConfig['areaStatuses'] as Record<string, unknown>[];
    const lastStatus = areaStatuses[areaStatuses.length - 1];
    return { currentConfig, lastStatus };
  } catch (err: unknown) {
    const e = err as Error;
    console.error('Error fetching project statuses:', e.message);
    throw err;
  }
}

export async function addStatusToProject(projectId: number, newStatus: Record<string, unknown>): Promise<unknown> {
  try {
    const { currentConfig } = await getProjectStatuses(projectId);
    const updatedStatuses = [...(currentConfig['areaStatuses'] as Record<string, unknown>[])];
    updatedStatuses.push(newStatus);
    const payload = {
      id: currentConfig['id'],
      version: currentConfig['version'],
      areaStatuses: updatedStatuses,
    };
    const response = await apiClient.put<unknown>(`/api/project/${projectId}/areaStatus`, payload);
    return response.data;
  } catch (err: unknown) {
    const e = err as { message: string; response?: { status: number; statusText: string; data: unknown; headers: unknown }; stack?: string };
    console.error('Full error details:', {
      message: e.message,
      status: e.response?.status,
      statusText: e.response?.statusText,
      data: e.response?.data,
      headers: e.response?.headers,
      stack: e.stack,
    });
    throw err;
  }
}

export async function changeAreaStatus(areaId: number, statusNumber: number | string = '12387'): Promise<void> {
  try {
    const timestamp = Date.now();
    const response = await apiClient.put<unknown>(
      `/api/area/${areaId}/status?timestamp=${timestamp}&statusId=${statusNumber}`
    );
    console.log(response.data);
  } catch (error: unknown) {
    console.log(error);
  }
}

export async function processUnit(
  unitId: number,
  name: string,
  templatePayload: Record<string, unknown>,
  roomPayload: Record<string, unknown>
): Promise<void> {
  await templateCreate(unitId, name, templatePayload);
  await roomCreate(unitId, roomPayload);
}

export async function createMultipleProjects(companyId: number, numProjects: number): Promise<void> {
  for (let i = 0; i < numProjects; i++) {
    const projectData = ramdomProjectPayload();
    try {
      const projectId = await createProject(companyId, projectData as Record<string, unknown>);
      if (projectId) {
        console.log(`Create ${i + 1} project with ID: ${projectId}`);
      } else {
        console.log(`Project ${i + 1} exist.`);
      }
    } catch (error: unknown) {
      console.error(`Error with project ${i + 1}:`, error);
    }
  }
}

export async function createMultipleBoards(companyId: number, numberOfBoard: number): Promise<void> {
  for (let i = 0; i < numberOfBoard; i++) {
    const board = 'board' + i;
    try {
      const boardId = await createColorBoard(companyId, board);
      if (boardId) {
        console.log(`Create ${i + 1} board with ID: ${boardId}`);
      } else {
        console.log(`Board ${i + 1} exist.`);
      }
    } catch (error: unknown) {
      console.error(`Error with boards ${i + 1}:`, error);
    }
  }
}

interface ProjectDetails {
  projectId: number;
  floorIds: (number | undefined)[];
  unitIds: (number | undefined)[];
  templates: (Record<string, unknown> | undefined)[];
  rooms: (Record<string, unknown> | undefined)[];
}

export async function createProjectWithDetails(
  companyId: number,
  projectPayload: Record<string, unknown>,
  floorPayload: Partial<Record<string, string>>[],
  unitPayloads: string[],
  templatePayload: Record<string, unknown> | null = null,
  roomPayloads: Record<string, unknown> | null = null,
  userPayload: Record<string, unknown> | null = null,
  userName: string | null = null,
  taskPayload: Record<string, unknown> | null = null,
  numOfTasks = 0,
  specifiedFloorIndex: number | null = null,
  statusCreatePayload: Record<string, unknown> | null = null,
  changeAreaStatusNumber: number | null = null
): Promise<ProjectDetails> {
  try {
    const projectId = await createProject(companyId, projectPayload);
    if (!projectId) throw new Error('Failed to create project');
    console.log(`Project created: ${projectId}`);

    let userId: unknown;
    const unitIds: (number | undefined)[] = [];
    const floorIds: (number | undefined)[] = [];
    const templates: (Record<string, unknown> | undefined)[] = [];
    const rooms: (Record<string, unknown> | undefined)[] = [];

    for (let i = 0; i < floorPayload.length; i++) {
      const floorName = Object.values(floorPayload[i])[0] as string;
      const floorId = await createFloorInProject(projectId, floorName);
      console.log(`Floor created in project ${projectId}: ${floorId}`);
      floorIds.push(floorId);
    }

    if (specifiedFloorIndex !== null) {
      if (specifiedFloorIndex < 0 || specifiedFloorIndex >= floorIds.length + 1) {
        throw new Error(`Specified floor index ${specifiedFloorIndex} is out of bounds.`);
      }
      console.log(specifiedFloorIndex, 'specifiedFloorIndex');
      const specifiedFloorId = floorIds[specifiedFloorIndex - 1];
      console.log(specifiedFloorId, 'specifiedFloorId', floorIds);

      for (let i = 0; i < unitPayloads.length; i++) {
        console.log(specifiedFloorId, 'specifiedFloorId');
        const unitId = await unitCreate((specifiedFloorId as number) - 1, unitPayloads[i]);
        const unitIdSecond = await unitCreate(specifiedFloorId as number, unitPayloads[i]);
        console.log(`Unit created in floor ${specifiedFloorIndex + 1}: ${unitId}`);
        unitIds.push(unitId);
        unitIds.push(unitIdSecond);

        if (templatePayload) {
          const templateCreated = await templateCreate(unitId as number, `Bedroom ${i + 1}`, templatePayload);
          console.log(`Template created: ${templateCreated}`, ':DDDD', templateCreated?.['id']);
          templates.push(templateCreated);
        }
        if (roomPayloads) {
          const roomId = await roomCreate(unitId as number, roomPayloads);
          await roomCreate(unitIdSecond as number, roomPayloads);
          rooms.push(roomId);
        }
      }
    }

    if (userPayload) {
      userId = await createUser(
        userPayload.email as string,
        userPayload,
        companyId,
        userName as string,
        projectId
      );
      console.log(`User created: ${userId}`);
    }

    if (taskPayload && numOfTasks > 0) {
      console.log(userId, 'userId', numOfTasks, 'numOfTasks');
      let userIdForTask = userId as { id: number } | undefined;
      if (!userIdForTask) {
        const firstUser = await firstUserByRole('ROLE_COMPANY_ADMIN');
        userIdForTask = firstUser || undefined;
      }
      await addTasksToProject(projectId, taskPayload, numOfTasks, (userIdForTask as { id: number }).id);
      console.log(`Tasks added to project ${projectId}`);
    }

    let statusId: Record<string, unknown> | undefined;
    if (templates.length > 0) {
      console.log(templates, 'templates');
      statusId = (templates[0] as Record<string, unknown[]>)?.['areas']?.[0] as Record<string, unknown>;
    } else if (rooms.length > 0 && !statusId) {
      console.log(rooms, 'rooms');
      statusId = (rooms[0] as Record<string, unknown[]>)?.['areas']?.[0] as Record<string, unknown>;
    }

    if (statusCreatePayload) {
      await addStatusToProject(projectId, statusCreatePayload);
    }

    if (changeAreaStatusNumber && statusId) {
      const { lastStatus } = await getProjectStatuses(projectId);
      if (!lastStatus['id']) {
        throw new Error('No last status found for this project');
      }
      console.log('Using last status:', lastStatus['id'], statusId['id']);
      await changeAreaStatus(statusId['id'] as number, lastStatus['id'] as number);
    }

    return { projectId, floorIds, unitIds, templates, rooms };
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error during project creation:', err.message);
    throw error;
  }
}
