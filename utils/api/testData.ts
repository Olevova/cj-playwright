import 'dotenv/config';
import config from '../config';
import { nanoid, customAlphabet } from 'nanoid';

const numberNanoid = customAlphabet('1234567890', 10);
const nanoidCode   = customAlphabet('abcdefgclmnprst', 4);

export const email    = config.email;
export const password = config.password;

export const superUserPayload = {
  id: 1,
  systemRole: 'ROLE_SUPER_ADMIN',
  name: 'Ben',
  email: 'ben@colorjob.com',
  countryCode: '+380',
  phone: '2222222222',
  company: null,
  projects: [],
  boards: [],
  version: 1,
  currentCountryCode: 'UA',
};

export const companyPayload = {
  projects: [],
  name: config.companyName,
  address1: 'test street',
  address2: '12',
  state: config.newCompanyState,
  city: config.newCompanyCity,
  zipCode: config.newCompanyZip,
  countryCode: '+380',
  phoneNumber: `1214457991`,
  email: config.emailCA,
  subdomain: 'autotests',
  type: 'FLOORING',
  projectsNumberAllowed: 15,
  tradeUsersNumberAllowed: 30,
  style: 'TRADES',
  tradeUsersCount: 0,
  companyPlan: {
    id: 2,
    planName: config.newCompanyPlan,
    maxUsers: 10000,
    minUsers: 1,
    orderNumber: 1,
  },
};

export const companyPayloadPlan = {
  projects: [],
  name: config.companyCheckPlane,
  address1: 'street plan',
  address2: '12',
  state: 'Alabama',
  city: config.newCompanyCity,
  zipCode: config.newCompanyZip,
  countryCode: '+380',
  phoneNumber: `1216667991`,
  email: 'testplan@gmail.com',
  subdomain: 'test plan',
  type: 'FLOORING',
  projectsNumberAllowed: 55,
  style: 'SOLO',
  tradeUsersNumberAllowed: 0,
  tradeUsersCount: 0,
  companyPlan: {
    id: 4,
    planName: config.newCompanyCustomPlan,
    maxUsers: 1000,
    orderNumber: 4,
  },
};

export function randomCompanyPayload(): Record<string, unknown> {
  return {
    projects: [],
    name: nanoid(6),
    address1: nanoid(7),
    address2: nanoid(2),
    state: config.newCompanyState,
    city: config.newCompanyCity,
    zipCode: config.newCompanyZip,
    countryCode: '+380',
    phoneNumber: `${numberNanoid(10)}`,
    email: `${nanoid(5)}@gmail.com`,
    subdomain: nanoid(6),
    type: 'ELECTRICAL',
    companyPlan: {
      id: 2,
      planName: config.newCompanyPlan,
      maxUsers: 10000,
      orderNumber: 1,
    },
  };
}

export const userUserMemberNameTask = config.taskTestUser;
export const userMemberTaskPayload = {
  email: config.taskTestUserEmail,
  systemRole: 'ROLE_USER',
  projectRole: 'MEMBER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userAdminName = config.userAdminName;
export const adminUserPayload = {
  email: config.emailCA,
  systemRole: 'ROLE_COMPANY_ADMIN',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userAdminNameParallel = config.taskTestUserCA;
export const adminUserParallelPayload = {
  email: 'haloyob321@luvnish.com',
  systemRole: 'ROLE_COMPANY_ADMIN',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userUserManagerName = config.userUserManagerName;
export const userManagerMainPayload = {
  email: config.emailManager,
  systemRole: 'ROLE_USER',
  projectRole: 'MANAGER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userUserMemberName = config.userUserMemberName;
export const userMainPayloadMember = {
  email: config.emailMember,
  systemRole: 'ROLE_USER',
  projectRole: 'MEMBER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userUserMemberNameParallel = config.taskTestUserMember;
export const userserParallelPayloadMember = {
  email: config.emailMemberParallelSecond,
  systemRole: 'ROLE_USER',
  projectRole: 'MEMBER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userUserManagerNameParallel = config.taskTestUserPM;
export const userParallelPayloadMember = {
  email: config.emailUserManagerSecond,
  systemRole: 'ROLE_USER',
  projectRole: 'MEMBER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userParalleTestManagerName = config.userUserManagerParallel;
export const userParalleTestManager = {
  email: config.emailManagerParallel,
  systemRole: 'ROLE_USER',
  projectRole: 'MANAGER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userParallelMemberName = config.userUserMemberParallel;
export const userParallelMember = {
  email: config.emailMemberParallel,
  systemRole: 'ROLE_USER',
  projectRole: 'MEMBER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userViewerName = config.userUserViewerName;
export const viewerUserPayload = {
  email: config.emailViewer,
  systemRole: 'ROLE_USER',
  projectRole: 'VIEWER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export const userViewerName2 = config.userUserViewerName2;
export const viewerUserPayload2 = {
  email: config.emailViewer2,
  systemRole: 'ROLE_USER',
  projectRole: 'VIEWER',
  projectId: null as number | null,
  companyId: null as number | null,
};

export function ramdomProjectPayload(): Record<string, unknown> {
  return {
    company: { projects: [], colorBoards: [] },
    name: nanoid(6),
    publicKey: nanoidCode(4).toLowerCase(),
    address1: nanoid(6),
    address2: '22',
    state: 'Alabama',
    city: 'Auburn',
    zipCode: '32455',
    number: numberNanoid(4),
    clientName: nanoid(6),
    startDate: config.dateCreateFunc(0, false),
    endDate: config.dateCreateFunc(-28, false),
    unitType: 'MULTI',
    template: 'ROOM_BASED',
  };
}

export const projectPayloadMain = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameMain,
  publicKey: 'ROL3',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: '1311',
  clientName: 'red',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadDoneStatus = {
  company: { projects: [], colorBoards: [] },
  name: config.projectStatus,
  publicKey: 'RROJ',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: '32f',
  clientName: 'red',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadDone = {
  company: { projects: [], colorBoards: [] },
  name: 'DONE',
  publicKey: 'OJR',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: '321f',
  clientName: 'red2',
  startDate: config.dateCreateFunc(1, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadUnitEdit = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameEdit,
  publicKey: 'UN' + nanoidCode(2).toUpperCase(),
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: 'UN' + nanoidCode(2).toUpperCase(),
  clientName: 'un client',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadCA = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameAdmin,
  publicKey: 'CWQ',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: '22aw',
  clientName: 'ca client',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadPM = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameForUserManager,
  publicKey: 'PMPR',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: 'pmtest',
  clientName: 'pm client',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadSU = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameForUserMember,
  publicKey: 'SUT',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: config.newProjectZip,
  number: 'sutest',
  clientName: 'su client',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const projectPayloadPharallel = {
  company: { projects: [], colorBoards: [] },
  name: config.projectNameParallel,
  publicKey: 'PHA3',
  address1: 'test adress',
  address2: '22',
  state: 'Alabama',
  city: 'Auburn',
  zipCode: '02200',
  number: '1211',
  clientName: 'red',
  startDate: config.dateCreateFunc(0, false),
  endDate: config.dateCreateFunc(-28, false),
  unitType: 'MULTI',
  template: 'ROOM_BASED',
};

export const floor: Partial<Record<string, string>>[] = [{ floor2: 'Floor%202' }, { floor3: 'Floor%203' }];
export const floor2: Partial<Record<string, string>>[] = [{ floor2: 'Floor%202' }];
export const unit = [config.apiUnit, config.apiUnit2];
export const names = ['bedroom', 'loung'];

export const templatePayload: Record<string, unknown> = {
  areas: [
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom,  changed: true, linkedTasks: [] },
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom2, changed: true, linkedTasks: [] },
  ],
  linkedTasks: [],
  usageAmount: 1,
  name: null,
  subtitle: null,
  comments: [],
  files: [],
};

export const templatePayloadSecond: Record<string, unknown> = {
  areas: [
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom, changed: true, linkedTasks: [] },
  ],
  usageAmount: 1,
  name: null,
  subtitle: null,
  linkedTasks: [],
  comments: [],
  files: [],
};

export const roomPayload: Record<string, unknown> = {
  areas: [
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom, changed: true },
  ],
  usageAmount: 1,
  name: config.apiRoom,
  subtitle: null,
};

export const roomPayloadSecond: Record<string, unknown> = {
  areas: [
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom,  changed: true },
    { areaWeight: 'MEDIUM', comments: [], files: [], history: [], name: config.apiRoom3, changed: true },
  ],
  usageAmount: 1,
  name: config.apiRoom,
  subtitle: null,
};

export const taskPayload: Record<string, unknown> = {
  files: [],
  name: 'Task1',
  status: 'TO_DO',
  description: null,
  dueDate: null,
  member: { id: 1180 },
};

export const taskPayloadDone: Record<string, unknown> = {
  files: [],
  name: 'Filter',
  status: 'DONE',
  description: null,
  dueDate: null,
  member: { id: 1180 },
};

export const generalTask: Record<string, unknown> = {
  status: 'TO_DO',
  files: [],
  comments: [],
  history: [],
  name: 'New general task',
  type: 'GENERAL_TASK',
  description: 'Auto-generated task',
  priority: 'NO_PRIORITY',
  dueDate: null,
};

export const statusPayload: Record<string, unknown> = {
  name: 'color',
  color: '#E3443A',
  changed: true,
  orderNumber: 1,
  defaultStatus: false,
  error: false,
};

export const drawingPayload = {
  name: 'Drawings',
  link: 'https://prnt.sc/Zm89rDySDj3o',
};

export const documentsPayload = {
  name: 'Documents',
  link: 'https://prnt.sc/Zm89rDySDj3o',
};

export const randomMaterialPayload: Record<string, unknown> = {
  submittalFiles: [],
  orderStatus: 'NOT_ORDERED',
  purchasingFiles: [],
  tag: `MAT-${nanoid(6)}`,
  description: `Auto material ${nanoid(8)}`,
  supplier: `Supplier ${nanoid(5)}`,
  area: `Area ${nanoid(4)}`,
  submittalStatus: 'NOT_SUBMITTED',
  eta: null,
  grossQty: null,
  orderQty: null,
  orderDate: null,
  receivedQty: null,
  notes: null,
  storedLocation: { id: null, name: 'No Location', inUse: true, deletable: false },
  paymentStatus:  { id: null, name: 'No Status',   inUse: true, deletable: false },
  unit:           { id: null, name: 'No Unit',      inUse: true, deletable: false },
};

export const subRole = {
  MANAGER: 'MANAGER',
  MEMBER:  'MEMBER',
  VIEWER:  'VIEWER',
};
