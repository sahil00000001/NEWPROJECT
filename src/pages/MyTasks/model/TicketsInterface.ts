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
  Closed: string | null;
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
  handleSort: (sortField: string, sortOrder: "asc" | "desc") => void;
  export: boolean;
  deleteAll: boolean;
  columnVisibilityModel: Record<string, boolean>;
  manageColumn: ManageColumn;
  searchState: SearchState;
  exportName: string;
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

export interface DateRange {
  start: string | null;
  end: string | null;
}
