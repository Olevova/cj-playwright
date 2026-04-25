import 'dotenv/config';
import { customAlphabet, nanoid } from 'nanoid';

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

const baseUrl        = process.env.BASE_URL         || 'https://dev-frontend.colorjob.terenbro.com';
const baseUrlBackend = process.env.BASE_URL_BACKEND || 'https://dev-backend.colorjob.terenbro.com';

const config = {
  baseUrl,
  baseUrlBackend,
  baseUrlFrontend:     baseUrl,
  baseUrlDev:          'https://dev-frontend.colorjob.terenbro.com',
  urlLoginPage:        `${baseUrl}/login`,
  urlhomePageForCheck: `${baseUrl}/dashboard`,
  matchUrl:            `${baseUrl}/company`,
  mainCompanyPage:     `${baseUrl}/company`,
  projectsPage:        `${baseUrl}/projects`,
  companiesPage:       `${baseUrl}/companies`,
  companiesUrl:        `${baseUrl}/companies`,
  forgotPasswordUrl:   `${baseUrl}/forgot-password`,
  usersPage:           `${baseUrl}/users`,

  // Credentials — from .env only
  email:           requireEnv('SA_EMAIL'),
  password:        requireEnv('SA_PASSWORD'),
  emailCA:         requireEnv('CA_EMAIL'),
  passwordCA:      requireEnv('CA_PASSWORD'),
  emailManager:    requireEnv('PM_EMAIL'),
  passwordManager: requireEnv('PM_PASSWORD'),
  emailMember:     requireEnv('MEMBER_EMAIL'),
  passwordMember:  requireEnv('MEMBER_PASSWORD'),
  emailViewer:     requireEnv('VIEWER_EMAIL'),
  emailViewer2:    process.env.VIEWER_EMAIL_2 ?? '',
  passwordViewer:  requireEnv('VIEWER_PASSWORD'),

  emailAdminParallel:         requireEnv('PARALLEL_SA_EMAIL'),
  passwordAdminParallel:      requireEnv('PARALLEL_SA_PASSWORD'),
  emailManagerParallel:       requireEnv('PARALLEL_PM_EMAIL'),
  passwordManagerParallel:    requireEnv('PARALLEL_PM_PASSWORD'),
  emailMemberParallel:        requireEnv('PARALLEL_MEMBER_EMAIL'),
  passwordMemberParallel:     requireEnv('PARALLEL_MEMBER_PASSWORD'),
  emailMemberParallelSecond:  process.env.PARALLEL_MEMBER_EMAIL_2 ?? '',
  passwordMemberForChange:    requireEnv('MEMBER_TEMP_PASSWORD'),

  emailForCheckMail:    process.env.MAIL_CHECK_EMAIL    ?? '',
  passwordForCheckMail: process.env.MAIL_CHECK_PASSWORD ?? '',

  inviteUserEmail:    process.env.INVITE_USER_EMAIL    ?? '',
  inviteUserNewEmail: process.env.INVITE_USER_NEW_EMAIL ?? '',

  forceEntityCreation: process.env.FORCE_ENTITY_CREATION === 'true',
  lambdaParallelBuild: process.env.LT_BUILD ?? 'Colorjob Parallel Auto Tests',

  // Non-sensitive test data
  wrongEmailFormat: 'error@',
  companyName: 'AT2024',
  companyNameParallel: 'Terenbro',
  companyCheckPlane: 'Check-plane',

  // Test users (non-sensitive display names / test-only emails)
  emailForTest: 'terenbrotest@gmail.com',
  emailUseForTest: 'volodymyr_o+1@terenbro.com',
  emailUseForTestMember: 'volodymyr_o+2@terenbro.com',
  emailUseForTestViewer: 'volodymyr_o+4@terenbro.com',
  emailUseForTestCA: 'volodymyrCA@terenbro.com',
  emailForCheckInviteInCompanyProject: 'Oleksiyukvolodymyr@gmail.com',
  emailUserManagerSecond: 'towawo4814@foraro.com',
  inviteUseremailMember: 'invitePM@gmail.com',
  inviteUserName: 'Invite',
  inviteUserNameEdit: 'Edit',
  inviteUserPhone: '7778876555',

  // Task test users
  taskTestUser: 'task-test',
  taskTestUserEmail: 'Oleksiyukvolodymyr+task@gmail.com',
  taskTestUserCA: 'CA_parallel',
  taskTestUserPM: 'Manager_parallel',
  taskTestUserMember: 'Member_parallel',

  // Main test project
  projectNameMain: 'ColorjobAT',
  projectNameParallel: 'pharallel',
  projectDone: 'DONE',
  projectNameEdit: 'unitEdit',
  projectNameAdmin: 'CA test',
  projectNameForUserManager: 'Manager test',
  projectNameForUserMember: 'Member test',
  projectStatus: 'ProjectDoneStatus',
  projectIDForPM: 'PR-PMPR',

  // Create Company
  newCompanyName: 'Fortest',
  newCompanyRandom: 'Fortest' + nanoid(2),
  editCompanyName: 'Fortestedit',
  newCompanyStreet: 'test2',
  newCompanyApp: '15',
  newCompanyZip: '00000',
  newCompanyPhone: '+1111112111',
  newCompanyEmail: 'fortest@test.com',
  randomEmail: 'fortest' + nanoid(5) + '@test.com',
  newCompanyEmail2: 'fortest2@test.com',
  newCompanyEmailTest: 'testtest@test.com',
  newCompanyPlan: 'Enterprise',
  newCompanyCustomPlan: 'Custom',
  newCompanyTeamPlan: 'Team',
  newCompanyType: 'Electrical',
  newCompanyTypeFlooring: 'Flooring',
  newCompanyState: 'New York',
  newCompanyCity: 'New York',

  // Company types array
  companyType: [
    'Cabinets',
    'Electrical',
    'Flooring',
    'Framing',
    'General Contractor',
    'Hotel',
    'HVAC',
    'Low Voltage',
    'Mechanical',
    'Millwork',
    'Painting',
    'Plumbing',
    'Tiling',
  ],

  // Create project items
  newProjectStreet: 'street',
  newProjectApp: 'without',
  newProjectState: 'New York',
  newCompanProjectCity: 'New York',
  newProjectClientName: 'Auto Test',
  newProjectZip: '02200',
  startDate: '12.12.23',
  eneDate: '12.12.25',

  // Projects tabs
  view: 'Builder',
  projectProgress: 'Project Progress',
  users: 'Users',
  tasks: 'Tasks',
  activity: 'Activity',
  settings: 'Settings',
  materials: 'Materials',
  trades: 'Trades',
  colorBoardSettings: 'Settings',

  // Project type
  projectType: {
    multi: 'Multi-Unit Building',
    single: 'Single Building (No Units)',
  },
  projectTemplate: {
    room: 'Room-based',
    phase: 'Phase-based',
  },
  projectsTableType: {
    multi: 'Multi-Unit',
    single: 'Single-Unit',
  },
  projectsTradeType: {
    single: 'Single Trade / Self-Performed Project',
    multi: 'Multiple Trades / Managed Project',
  },
  companyStyle: {
    trades: 'Trade',
    solo: 'Solo',
  },
  projectTypeIcon: {
    multi: 'multi',
    single: 'single',
  },

  // Users
  userAdminName: 'Vova CA test1',
  userUserMemberName: 'Vova member test',
  userUserMemberNameEdit: 'Vova member edit',
  userUserMemberParallel: 'Vova Member parallel',
  userUserManagerName: 'Vova Manager test',
  userUserManagerParallel: 'Vova Manager parallel',
  userUserManagerNameEdit: 'Vova Manager edit',
  userUserViewerName: 'Vova Viewer',
  userUserViewerName2: 'Vova Viewer2',

  // Users Role type
  systemRoleAdmin: 'Admin',
  systemRoleUser: 'User',
  projectRoleManager: 'Manager',
  projectRoleMember: 'Member',
  projectRoleViewer: 'Viewer',
  superAdmin: 'Super Admin',
  companyUser: 'Company Admin',

  // Dashboard tabs
  projects: 'Projects',
  dashboard: 'Dashboard',
  dashboardTables: {
    company: 'cm',
    project: 'pj',
    task: 'ts',
    colorboard: 'cb',
  },

  // Custom status
  statusForEdit: 'color',

  // Locators (CSS class names used as string references)
  locatorAreasLeftArrow: 'area-arrow-icon-wrapper-left ng-star-inserted',
  locatorAreaRightArrow: 'area-arrow-icon-wrapper-right ng-star-inserted',

  // Task creation
  taskDescription: 'Test description',
  taskDate: '11.12.27',
  attachmentFilePhoto: 'JavaScript.png',
  attachmentFileVideo: 'video.MP4',
  attachmentFileDoc: 'doc.pdf',
  attachmentFileZip: 'doc.zip',
  noTaskMessage: 'The Area does not contain Linked tasks',

  // View tab create items
  floor1: 'Floor 1',
  floor2: 'Floor 2',
  templateBedroom1: 'Bedroom 1',
  apiRoom: 'bed',
  apiRoom2: 'door',
  apiRoom3: 'lamp',
  apiUnit: 'first',
  apiUnit2: 'second',
  newFloorName: 'TestFloor',
  newUnitName: 'TestUnit',
  newRoomName: 'TestUnique',
  newAreaName: 'TestArea',
  newSubtitle: 'Test',
  editRoom: 'Testedit',
  editArea: 'edit',
  template: 'Testtemplate',
  roomBasedOnTemplate: 'roomBasedOnTemplate',
  detuchRoom: 'TestDetuch',
  editFloorName: 'test2',
  newTaskName: 'FortestTaskRl',
  newTaskNameForUpdate: 'TestEditRl2',
  areaGenerator: (number: number): string => `${number}area`,

  // Materials
  tagMT: 'test tag',
  tagMTFull: 'test full',
  supplier: 'Admin',
  supplierManager: 'Manager',
  areaMT: 'room',
  unit: {
    NOUNIT: 'No Unit',
    SF: 'SF',
    PCS: 'PCS',
  },
  SubmittalStatus: {
    Rejected: 'Rejected',
    SamplesOrdered: 'Samples Ordered',
    Submitted: 'Submitted',
    ApprovedAsNoted: 'Approved As Noted',
    Approved: 'Approved',
  },
  OrderStatus: {
    NotOrdered: 'Not Ordered',
    POSubmitted: 'PO Submitted',
    PartiallyOrdered: 'Partially Ordered',
    Ordered: 'Ordered',
    Arrived: 'Arrived',
  },
  materialsPaymentNoStatus: 'No Status',
  materialPaymentStatus: 'Unpaid',
  materialPaymentStatusPaid: 'Paid',
  materialsLocation: 'No Location',
  materialsNot: 'Notes',
  OrderDateMaterials: Date.now(),

  // Files path
  lambdaPathWindows: 'C:\\Users\\ltuser\\Downloads\\',
  lambdaPathDockerChrom: '/home/selenium_files/',
  dockerPathForDownloaddFiles: '/shared/downloads',

  // Errors
  filesAttachments: 'Error: Unable to upload. The number of files must not exceed 4.',
  filesAttachmentsToCommentErro: 'Error: Number of files must not exceed 4.',

  // Notifications
  switcherAllNotification: 'Notifications of all modules',
  switcherAreaComments: 'Area Comments',
  switcherTasks: 'Tasks',

  // Email messages
  changePasswordLink: "Here's a link to",

  // Drawings tab
  linkForDrawingAdd: 'https://prnt.sc/5q-y0B2w1Oe_',
  drawingName: 'newDrawing',
  drawingEditName: 'editDrawing',
  drawingEmtyPageText: 'The list of drawings is empty.',

  // Documents tab
  documentName: 'newDocument',
  documentEditName: 'editDocument',
  documentEmtyPageText: 'The list of documents is empty.',

  // Area Weight Settings
  weightSettingsHeading: (area = 'Area'): string => `${area} Weight Settings`,
  weightSettingsText1: (room = 'Room', area = 'Area'): string =>
    `Select a ${room} name, and you will see all related ${area}s. Note: Some ${room}s may be grouped by name.`,
  weightSettingsText2: 'The weight change will be applied to all attributes with this name.',
  mediumWeight: 'MEDIUM',
  noAreaFounText: 'No Areas found',

  // Parallel tests errors
  modifiedItemError: 'This item has been modified, please open the form again or refresh the page',
  existFloorError: 'Name already in use',
  noSuchItemError: 'Error. No such item',
  existRoomError: 'Name already in use',
  noSuchProjectError: 'Error. No such project',
  noSuchTaskError: 'Error. No such task',
  noSuchCommentError: 'Error. No such comment',
  noSuchColorBoardError: 'Error. No such Color Board',
  noSuchColorBoardNoteError: 'Error. No such Color Board Note',
  noSuchColorBoardColumnError: 'Error. No such Color Board Column',
  noSuchMaterials: 'Error. No such material',
  noSuchDocument: 'Error. No such document',
  noSuchDrawing: 'Error. No such drawing',
  templateError: 'Template with such name already exists',

  // Form Errors
  requiredField: 'This field is required',
  errorNumberOfUser: 'Number of users should be at least 1 digits long.',
  allRequiredField: 'All fields are required',
  nameLenghtValidation: 'Name must be at least 2 characters long.',
  addressLengthValidation: 'Address must be at least 5 characters long.',
  zipLengthValidation: 'ZIP code should be 5 digits long.',
  phoneLengthValidation: 'Phone number must be 10 digits long.',
  boardValidation: 'Board with such name already exists.',
  userValidation: 'User with this email already exists.',
  userEmailValidation: 'Invalid email format. Please use the format example@example.com.',
  measureError: 'Measure with this name already exists.',

  // Color Board
  parallelBoard: 'parallel',
  newColorBoardName: 'Colorboard',
  editColorBoard: 'NewColorBoard',
  noteColorBoard: 'NoteColorBoard',
  userColorBoard: 'User Board',
  column: 'Test Column',
  column2: 'Test Column2',
  columnEdit: 'Edit Column',
  colorColumnGreen: 6,
  defaultColumnColor: 'background-color: rgb(232, 235, 240);',
  note: 'Test note fail',
  noteRightDate: 'Test note',
  descriptionNote: 'Note description',
  noteFailedDate: '12.12.23',
  noteFutureDate: '12.12.26',
  noteDateFailedClass: 'is-expired',

  // Filter selector placeholders
  filterSelectors: {
    project: 'Select Project',
    type: 'Select Type',
    status: 'Select Status',
    period: 'Select Period',
  },
  iconsTaskType: {
    room: 'room-task-type',
    floor: 'floor-task-type',
    unit: 'unit-task-type',
    area: 'area-task-type',
    project: 'project-task-type',
  },
  taskTypeMap: {
    'floor task': 'floor-task-type',
    'general task': 'general-task-type',
    'area task': 'area-task-type',
    'room task': 'room-task-type',
    'unit task': 'unit-task-type',
  },

  // Tasks Status
  toDo: 'To Do',
  inProgress: 'In Progress',
  done: 'Done',
  ready: 'Ready',
  indexStatusInArea: {
    ToDo: '-3',
    InProgress: '-2',
    Done: '-1',
  },

  // Tasks weight
  huge: 'huge',
  large: 'large',
  medium: 'medium',
  small: 'small',
  noWeight: 'no weight',

  // Task-area types
  generalTask: 'General Task',
  projectTask: 'Project Task',
  projectArea: 'Project Area',
  projectAreaPage: 'Area page',
  floorTask: 'Floor Task',
  unitTask: 'Unit Task',
  roomTask: 'Room Task',
  areaTask: 'Area Task',
  NonProject: 'Non-project',

  // Task time
  pastDue: 'Past Due',
  dueThisWeek: 'Due this week',
  dueThisMonth: 'Due this month',

  // Element tab types
  elementTabTypes: {
    floor: 'Floor',
    unit: 'Unit',
    room: 'Room',
    area: 'Area',
  },

  // Three dots menu options
  threeDotsMenu: ['Select', 'Edit', 'Remove from project'],

  // Date
  dateCreateFunc: (days: number, format = true): string => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = format
      ? String(date.getFullYear()).slice(-2)
      : String(date.getFullYear());
    console.log(`${month}/${day}/${year}`, 'CREATE DATE');
    if (format) {
      return `${month}/${day}/${year}`;
    }
    return `${year}-${month}-${day}`;
  },

  // Random
  randomDate: nanoid(6),
  randomDateFunc: (): string => nanoid(6),
  randomDateFuncWithElementNumber: (n: number): string => nanoid(n),
  generateProjectKey: (): string =>
    customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 3)() +
    customAlphabet('123456789', 1)(),
  generateNumbers: (n: number): string => customAlphabet('123456789', n)(),
  locators: {
    // Company form
    companyType:                          'Select Company Type',
    companyFormSelectStyle:               'app-custom-select[placeholder="Select Company Style"] .preview-container',
    companyPlanMaxNumberUsersError:       '#companyPlanMaxNumberUsersError',
    tradeUsersNumberAllowed:              '#tradeUsersNumberAllowed',
    companyFormTradeText:                 '.info-text span',
    companyTradesUsersLimitError:         '#companyTradesUsersLimitError',
    companyMaxNumberProjects:             '#companyMaxNumberProjects',
    // Company table columns
    companyIdItem:                        'td[data-testid="data-id"]',
    companyStateItem:                     'td[data-testid="data-state"]',
    baselocatorFilterCompanyType:         '.company-type-item',
    // Common UI
    baseDropdownOption:                   'app-custom-select-option .option',
    baselocatorSmallErrorEl:              '.small-error-text-field',
    baseTableName:                        'td[data-testid="data-name"]',
    baseCancelBtn:                        '#btnCancel',
    baseBtnCloseModal:                    '#btnCloseModal',
    baselocatorClosePoUpBtnCss:           '#btnClose',
    baselocatorDashboardCompanies:        '#linkBackAllCompanies',
    baselocatorCompanyListCss:            'td[data-testid="data-name"]',
    baseModalNarrow:                      '.modal-narrow',
    linkCompanies:                        '#linkCompanies',
    baselocatorSelectCancelBtn:           'app-bulk-actions-bar [data-testid="bulk-cancel-btn"]',
    baseBtnDeleteSelectMenu:              '#btnDeleteSelect',
    baselocatorEmailUserCss:              '.user-email',
    // User list
    userUserEmailMenu:                    '.user-email .user-email-wrapper',
    colorBoardBoardId:                    '.board-id',
    colorBoardBoardName:                  '.board-name',
    colorBoardTableBoardsRow:             '.table-boards__row',
    colorBoardTableBoardsIdTitle:         '.table-boards__id-title .table-sort-icon-btn',
    colorBoardTableBoardsTitle:           '.table-boards__name-title .table-sort-icon-btn',
    colorBoardTableBoardsMember:          '.table-boards__user-title .table-sort-icon-btn',
    colorBoardBoardUsersItem:             '.board-users-item',
    colorBoarddasBoardTable:              'app-dashboard-color-board-table',
    colorBoardTableBoardsIdOnDashboard:   'app-dashboard-color-board-table .table-projects__id-title .table-sort-icon-btn',
    colorBoardIdColumnInDashboard:        'app-dashboard-color-board-table .company-id',
    colorBoardTableBoardsTitleOnDashboard:'app-dashboard-color-board-table .table-projects__name-title .table-sort-icon-btn',
    colorBoardTitleColumnInDashboard:     'app-dashboard-color-board-table .company-name',
    colorBoardTableBoardsMemberOnDashboard:'app-dashboard-color-board-table .table-projects__members-title .table-sort-icon-btn',
    colorBoardMemberColumnInDashboard:    'app-dashboard-color-board-table .members-item',
    noteNote:                             'app-note .note',
    noteDescriptionArea:                  '#taskDescriptionMobile',
    baseSubmitBtnCss:                     '#btnSubmit',
    baseBtnDeleteSelect:                  '#btnDeleteSelect',
    baseBtnDelete:                        '#btnDelete',
    baseSettingsTabId:                    '#settingsTab, .settings-tab',
    baseSettingsWrapperBtnEdit:           '#btnSettingsEdit, .settings-edit-btn',
    colorBoardDeleteBtn:                  '#btnDeleteCompanyOpenModal, .delete-board-btn',
    colorBoardUsersTab:                   '.tab-list__item:has-text("Users"), .users-tab',
    columnAddColumn:                      '.btn-create-column',
    noteBtnAddNote:                       '.btn-add-note',
    columnThreeDotsMenu:                  '.cdk-drag.columns-drop-list app-icon-button',
    columnColumnWithNote:                 '.cdk-drag.columns-drop-list',
    areaAddFilesFieldBoxText:             '.area-add-files-field-box-text, .file-drop-zone',
    areaEditor:                           '.ql-editor',
    dashColorBoardtableActivityTableId:   'app-dashboard-color-board-table .company-id',
    dashTableLink:                        '.see-all-link, [href*="color-board"]',
  },
} as const;

export default config;
export type Config = typeof config;
