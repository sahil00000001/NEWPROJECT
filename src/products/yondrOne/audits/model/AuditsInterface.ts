export interface IBaseAuditLog {
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  modifiedBy: string;
  modifiedOn: string;
  comments: string | null;
}

export interface IAssetAuditLog extends IBaseAuditLog {
  assetId: number;
  assetName: string;
}

export interface IAssetTypeAuditLog extends IBaseAuditLog {
  assetTypeId: number;
  assetTypeName: string;
}

export interface IMaintenanceTaskAuditLog extends IBaseAuditLog {
  taskId: number;
  taskName: string;
}

export interface IUserAuditLog extends IBaseAuditLog {
  userId: number;
  userEmail: string;
}

export type IAuditLogData =
  | IAssetAuditLog
  | IAssetTypeAuditLog
  | IMaintenanceTaskAuditLog
  | IUserAuditLog
  | { [key: string]: any };

export interface IAuditLogsApiResponse {
  auditType: string;
  totalCount: number;
  auditLogs: IAuditLogData[];
}

export interface IAuditType {
  id: number;
  type: string;
  displayName: string;
}

export interface IAuditTypesResponse {
  auditTypes: IAuditType[];
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface IDropdownOption {
  id: string | number;
  name: string;
}

export interface IDropdownItem {
  name: string;
  label: string;
  placeholder: string;
  options: IDropdownOption[];
  control: any;
  loading: boolean;
  clearable: boolean;
  onChange?: (value: string) => void;
  value?: string | number;
}

export interface IDropdownConfig {
  enabled: boolean;
  dropdowns: IDropdownItem[];
}

export interface IAuditLogsTableInfo {
  data: IAuditLogData[];
  sortOptions?: ISortOption;
  totalCount: number;
  sort: boolean;
  actions: boolean;
  search: boolean;
  pagination: boolean;
  paginationOptions: object;
  columns: any;
  checkBox: boolean;
  tableType: string;
  deleteAll?: boolean;
  manageColumn?: object;
  columnVisibilityModel?: any;
  dropdownConfig?: IDropdownConfig;
  tableHeaderClassName?: string;
  export?: boolean;
  disableExport?: number,
  exportEndpoint?: string;
  exportPayload?: any;
  exportName?: string;
}

export interface IAuditLogListPayload {
  siteId: number;
  auditType: string;
  pageNumber: number;
  pageSize: number;
  sortOrder: string;
  sortColumn: string;
  searchQuery: string;
}

export interface IPaginationState {
  size: number[];
  currentPage: number;
  pageSize: number;
}

export interface ISortingState {
  sortOrder: string;
  sortColumn: string;
}