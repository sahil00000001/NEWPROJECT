export interface IData {
  id: number;
  termName: string;
  definition: string;
}

export interface IColumn {
  property: any;
  label: string;
  isVisible: boolean; 
  colWidth: number;
  align?: "left" | "right";
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
  add: boolean;
}

export interface ITableInfo {
  data: IData[];
  sort: boolean;
  actions: boolean;
  actionsType: Actions;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  paginationOptions: object;
  columns: any;
  checkBox: boolean;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
}

export interface ITableProps {
  tableInfo: ITableInfo;
}

export interface IActionColumn {
  label: string;
  icon: string;
  colWidth: number;
  align: "left" | "right" | "center";
}

export interface OverviewProps {
  glossaryData: IData[];
}

export interface ManagementProps {
  glossaryData: IData[];
  handleDelete: (row: ManagementTerm) => void; 
  confirmationOpen: boolean;
  handleDialogDelete:any;
  handleDialogCancel:any;
  dialogContent:any
  managementTableInfo:any
  isDeleting:any,
  name:any,
  handleEdit:any,
  onSubmit:any,
  fetchTerms:any
  
}

export interface ManagementTerm extends IData {
  fieldId: number;
}

export interface IGlossaryInput {
  id:number;
  termName: string;
  definition: string;
}
export interface GlossaryFormProps {
  formData?: IGlossaryInput;
  handleCancel: () => void;
  onSubmit: (data: IGlossaryInput) => void;
  schema: any;
  isSubmitDisabled:any
  initialValues:any
  isSubmitting:any
}