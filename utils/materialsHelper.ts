import { CreateMaterialsPage } from '../pages/materials/create-materials.page';
import { CreateProjectPage } from '../pages/project/create-project.page';
import config from './config';

export interface CreateMaterialOptions {
  projectName: string;
  user: string;
  companyName?: string;
  tag: string;
  description?: string;
  unit?: string;
  supplier?: string;
  area?: string;
  submittalStatus?: string;
  orderStatus?: string;
  paymentStatus?: string;
  eta?: string;
  grossQty?: string;
  orderQty?: string;
  orderDate?: string;
  receivedQty?: string;
  location?: string;
  materialNotes?: string;
  file?: string;
  fileSecondInput?: string;
}

export async function createMaterial(
  createMaterialsPage: CreateMaterialsPage,
  createProjectPage: CreateProjectPage,
  options: CreateMaterialOptions
): Promise<void> {
  const { projectName, user, companyName, tag, ...fields } = options;

  if (user === config.superAdmin && companyName) {
    await createProjectPage.goToProjectList(config.superAdmin, companyName);
  }
  await createProjectPage.goToView(projectName);
  await createMaterialsPage.goToTab(config.materials);
  await createMaterialsPage.openMaterialsAddMaterialsForm();
  await createMaterialsPage.fillOrUpdateMaterialsFields({ save: true, tag, ...fields });
}

export async function cleanupMaterial(
  createMaterialsPage: CreateMaterialsPage,
  createProjectPage: CreateProjectPage,
  projectName: string,
  user: string,
  materialTag: string,
  companyName?: string
): Promise<void> {
  if (user === config.superAdmin && companyName) {
    await createProjectPage.goToProjectList(config.superAdmin, companyName);
  }
  await createProjectPage.goToView(projectName);
  await createMaterialsPage.goToTab(config.materials);
  await createMaterialsPage.deleteMaterials(materialTag);
}

export function createMaterialsData(): Record<string, string> {
  return {
    tag: config.randomDateFunc(),
    description: config.randomDateFuncWithElementNumber(10),
    unit: config.unit.SF,
    supplier: config.supplier,
    area: config.randomDateFuncWithElementNumber(5),
    submittalStatus: config.SubmittalStatus.Submitted,
    file: config.attachmentFilePhoto,
    orderStatus: config.OrderStatus.POSubmitted,
    eta: config.taskDate,
    grossQty: config.randomDateFuncWithElementNumber(3),
    orderQty: config.randomDateFuncWithElementNumber(5),
    orderDate: config.taskDate,
    paymentStatus: config.materialPaymentStatus,
    receivedQty: config.randomDateFuncWithElementNumber(4),
    location: config.materialsLocation,
    materialNotes: config.randomDateFuncWithElementNumber(15),
    fileSecondInput: config.attachmentFilePhoto,
  };
}

export const attachmentFiles = [
  { file: config.attachmentFilePhoto, fileSecondInput: config.attachmentFilePhoto },
  { file: config.attachmentFileDoc,   fileSecondInput: config.attachmentFileDoc },
  { file: config.attachmentFileZip,   fileSecondInput: config.attachmentFileZip },
  { file: config.attachmentFileVideo, fileSecondInput: config.attachmentFileVideo },
  { file: config.attachmentFilePhoto, fileSecondInput: config.attachmentFilePhoto },
];
