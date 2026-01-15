import { LegacyRef } from "react";

export interface Assets {
  id: number;
}
export interface IData {
  id: number;
  name: string;
  description: string;
  contactName: string;
  address: string;
  city: string;
  country: string;
  contactEmail: string;
  contactNumber: string;
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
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
  id: string;
  columns: any;
  checkBox: boolean;
  tableType: string;
  export?: boolean;
  deleteAll?: boolean;
  columnVisibilityModel?: any;
  manageColumn?: object;
  exportName?: string;
}

export interface CellRendererProps {
  value: string[];
  maxDisplayLength?: number;
}

export interface IAssets {
  id: number;
  name: string;
  checkBox: boolean;
}

export interface TransferListProps {
  onChange: (value: number[]) => void;
  value: number[];
  ref?: React.Ref<HTMLDivElement> | LegacyRef<HTMLDivElement> | undefined;
}

export interface ExtendedTransferListProps extends TransferListProps {
  containerHeight: number;
  error: any;
  selectedAssetTypeId: number | null;
}

export interface TicketsRow {
  ticketId: any;
  type: string;
  title: string;
  creator: string;
  targetFinish: string;
  targetStart: string;
  asset: string;
  frequency: string;
  location: string;
  riskLevel: string;
  ppmType: string | null;
  ownerGroup: string;
  createdDate: string;
  closed: string | null;
  sla: string;
  status?: string;
  lastLogDate: string | null;
  lastLogDetails: string;
  defect: boolean | null;
  warranty: boolean | null;
  vendor: string | null;
  activeWorkflow: string;
  taskName: string;
  assignee: string;
  statutory: string;
  businessCritical: string;
  createdBy?: string;
  createdOn?: string;
  currentStep?: number;
  hSEIncident?: string;
  loadImpact?: string;
  attachmentCount?: number;
}

type PaginationOptions = {
  size: number[];
  currentPage: number;
  pageSize: number;
  handleChangePage: (event: unknown, newPage: number) => void;
  handleChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  page: number;
  rowsPerPage: number;
};

type SortState = {
  sortField: string;
  sortOrder: "asc" | "desc";
};

type ManageColumn = {
  selectedColumn: any;
  updateColumns: (columns: any) => void;
};

type SearchState = {
  searchValue: string;
  setSearchValue: React.Dispatch<React.SetStateAction<string>>;
  handleReset: () => void;
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleClearSearch: () => void;
};

export interface TableInfo {
  data: TicketsRow[];
  columns: any[];
  pagination: boolean;
  paginationOptions: PaginationOptions;
  checkBox: boolean;
  actions: boolean;
  actionsType: any;
  search: boolean;
  filters: boolean;
  sort: boolean;
  SortState: SortState;
  siteTimeZone: any;
  handleSort: (sortField: string, sortOrder: "asc" | "desc") => void;
  export: boolean;
  deleteAll: boolean;
  columnVisibilityModel: Record<string, boolean>;
  manageColumn: ManageColumn;
  searchState: SearchState;
  exportName: string;
  exportEndpoint: String;
  exportPayload: any;
  GetApiCall: (page: number, pageSize: number, filterPayload: any) => void;
  totalCount: number;
  manageAdvancedFilter: any;
}

export type FieldType =
  | "text"
  | "number"
  | "email"
  | "password"
  | "select"
  | "textarea"
  | "array"
  | "hidden";

export interface ValidationRule {
  type: string;
  params?: any;
  message: string;
  excludeEmptyString?: boolean;
}
export interface NestedFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { label: string; value: string | number }[];
  validations?: ValidationRule[];
  fields?: NestedFieldConfig[];
}

export interface FieldConfig extends NestedFieldConfig {
  arrayConfig?: {
    initialFields: number;
    fields: NestedFieldConfig[];
  };
  readOnly?: boolean;
}
export interface FormConfig {
  id: any;
  fields: FieldConfig[];
  availableStatuses?: string[];
  bpmnFilePath?: string;
  statusConfigurations?: Record<
    string,
    { label: string; fields: FieldConfig[] }
  >;
}

export interface AdvancedFiltersProps {
  handleDrawerClose: () => void;
  assetOptions: any;
  defaultValues: Record<string, any>;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: any) => void;
  userList?: any[];
}
export interface LogDataItem {
  id?: number;
  detail?: string;
  isNotified?: boolean;
  createdOn?: string; // ISO 8601 date string
  createdBy?: string;
  modifiedOn?: string; // ISO 8601 date string
  modifiedBy?: string | null;
}

export interface FileData {
  name: string;
  size: number;
  type: string;
  file: File;
  id: string;
}

export interface HtmlContentViewerProps {
  fieldPath: string;
  label: string;
  htmlContent: string;
  documentTitle: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  errorText?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
}

export type WorkFlowTask = {
  taskName: string;
  resolvedDate: string | number | Date;
  assignee?: string;
  workFlowFormVariables?: any[];
  workflowFilename?: string;
  taskId: number;
  taskGroupId: string;
};

export type CombinedTask = {
  taskId: number | null;
  id: number;
  title: string;
  status: string;
  statusColor: string;
  backgroundColor: string;
  borderColor: string;
  openedOn: string | number | Date;
  assignedTo: string;
  ownerGroup: string;
  attachments: any[];
  timelineDotColor: string;
  taskData: any[];
  createdDate: string | number | Date;
  taskCreateTime?: any;
  completedBy?: string;
  isChildTicket?: boolean;
  childTicketData?: {
    requestType: string;
    childTicketTitle: string;
    relationCreatedDate: string;
    relationCreatedBy: string;
    childTicketStatus: string;
  };
};

// Define the form variable interface based on your JSON structure
export interface WorkFlowFormVariable {
  id: number;
  workFlowTaskId: number;
  formVariableName: string;
  variableType: string;
  variableValue: string;
  variableValueInfo: string;
  createTime: string;
  isDeleted: boolean;
  orderIndex: number;
  formVariableLabel: string;
  formConfig: string | null;
}

// Define the pending task interface
export interface PendingTask {
  ticketId: number;
  siteId: number;
  workFlowName: string;
  ticketTitle: string;
  taskProcessId: string;
  workflowID: number;
  creator: string;
  createdDate: string;
  workFlowStatus: string;
  parentId: string;
  taskId: number;
  taskName: string;
  taskType: string;
  assignee: string;
  taskCreateTime: string;
  userId: string | null;
  taskStatus: string;
  isDeleted: boolean;
  ticketUserId: string;
  taskGroupName: string;
  workflowFilename: string;
  processInstanceId: string;
  cancellationReason: string | null;
  isVendorFileAttached: boolean;
  proposedAssetLocation: string | null;
  sopId: number;
  sopTemplateId: string | null;
  workFlowFormVariables: WorkFlowFormVariable[];
}

// Define the resolved task interface
export interface ResolvedTask {
  workFlowTasks: WorkFlowTask[];
  sop: string | null;
  proposedAssetLocation: string | null;
}

// Define the main data structure interface
export interface LocalFormValues {
  pendingTask: PendingTask;
  resolvedTask: ResolvedTask;
}

// Define the props interface
export interface ActivityTabProps {
  localFormValues: LocalFormValues;
  ticketId: number;
  formatDate?: any;
  workflowTaskData?: any;
}

// Define style types
export interface StyleObject {
  [key: string]: React.CSSProperties | ((param?: any) => React.CSSProperties);
}

export interface CostFormValues {
  detail: string;
  additionalCost: number;
  purchaseOrder: string;
  id: number;
  taskId?: number;
  ticketId?: number;
}
export interface RelationFormValues {
  ticketId?: number;
  ticketIdRelation?: any | null;
}

export interface CostFormHandlerProps {
  defaultValues: CostFormValues;
  handleDrawerClose: () => void;
  updateList: () => void;
  ticketId: number;
  taskId: number;
}
export interface MaintenanceCost {
  id: number | any;
  purchaseOrder: string;
  detail: string;
  additionalCost: number;
  createdBy: string;
  modifiedBy: string | null;
  createdOn: string;
  modifiedOn: string | null;
}
type CostPaginationOptions = {
  size: number[];
  currentPage: number;
  pageSize: number;
};

export type CostTableInfo<T> = {
  data: T[];
  columns: any[]; // Adjust Column type if needed
  pagination: boolean;
  paginationOptions: CostPaginationOptions;
  checkBox: boolean;
  actions: boolean;
  actionsType: Actions;
  id: string;
  search: boolean;
  filters: boolean;
  sort: boolean;
  tableType: "client" | "server";
  export: boolean;
  deleteAll: boolean;
  exportName: string;
};

export interface Column<T = any> {
  key: keyof T;
  label: string;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: "left" | "center" | "right";
  wordBreak?: "normal" | "break-all" | "break-word" | "keep-all";
  render?: (value: any, row: T, index: number) => React.ReactNode;
}

export interface DynamicTableProps<T = any> {
  title?: string;
  columns: Column<T>[];
  data: T[];
  headerColor?: string;
  headerTextColor?: string;
  alternateRows?: boolean;
  showBorder?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}

export interface TableDemoProps {
  columns: Column<any>[];
  data: any[];
  title: string;
  headerColor: string;
}

export type RelationTicket = {
  id: number;
  ticketId: number;
  ticketIdRelation: number;
  title: string;
  type: string;
  isDeleted: number;
  status: string;
  userId: string;
  createdBy: string;
};
export type RelationTickets = RelationTicket[];

export interface LinkDataItem {
  id?: number;
  detail?: string;
  link?: string;
  linkraw?: string;
}
export interface LinkItem {
  id: number;
  link: string;
  description: string;
  createdBy: string;
  createdOn: string;
  createdDate: string;
  modifiedBy: string;
  modifiedOn: string;
}
export interface EditLinkPayload {
  id: number;
  taskId: number;
  link: string;
  description: string;
}

export interface DateRange {
  start: string | null;
  end: string | null;
}

export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

export interface TabConfig {
  icon: React.ReactElement;
  label: string;
  count: number;
  color: string;
  bgcolor: string;
}

export interface FormField {
  name: string;
  label: string;
  type: "text" | "select" | "textarea" | "avatar-text";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  icon?: React.ReactElement;
  rows?: number;
  helperText?: string;
  width?: "full" | "half";
}
type TaskType = "Service Task" | "startEvent";
type TaskStatus = "In Progress" | "Completed";
type VariableType = "Boolean" | "String" | "object" | "date";

interface FormVariable {
  formVariableId: number;
  formVariableName: string;
  variableType: VariableType;
  variableValue: string;
  variableValueInfo: string;
  formVariableLabel: string;
  formVariableOrder: number;
}

interface Task {
  ticketId: number;
  ticketTitle: string;
  workFlowName: string;
  taskId: number;
  taskName: string;
  taskType: TaskType;
  assignedTo: string;
  completedBy: string;
  taskStartTime: string;
  taskCompletedTime: string | null;
  taskStatus: TaskStatus;
  comments: string;
  taskDuration: string | null;
  formVariables: FormVariable[];
}

export interface Ticket {
  ticketId: number;
  ticketTitle: string;
  workFlowName: string;
  taskHistory: Task[];
}
export type AssetProperty = {
  actualValue: string;
  proposedValue: string;
  isChanged: boolean;
  propertyLabel: string;
  propertyType: string; // can be narrowed if you have specific allowed values
};

export type AssetData = {
  [key: string]: AssetProperty;
};
export type TicketApprovalPayload = {
  ticketId: number | string;
  isApproved: boolean | null | undefined;
  startDate: string | null | undefined;
  endDate: string | null | undefined;
  reason: string | null | undefined;
};
