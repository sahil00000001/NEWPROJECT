export interface IAuditLogData {
  id: number;
  assetId: string;
  assetName: string;
  fieldName: string;
  oldValue: string;
  newValue: string;
  modifiedBy: string;
  modifiedOn: string;
  comments: string;
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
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
}

export interface IAuditLogListPayload {
  siteId: number;
  pageNumber: number;
  pageSize: number;
  sortOrder: "asc" | "desc";
  sortColumn: string;
  searchQuery: string;
}