export interface IUserAuditLog {
  auditId: number;
  userId: number;
  userEmail: string;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  modifiedBy: string;
  modifiedOn: string;
  comments: string | null;
}

export interface IUserAuditLogsPayload {
  siteId: number;       
  pageNumber: number;
  pageSize: number;
  sortOrder: string;
  sortColumn: string;
  searchQuery: string;
  userId: number | null; 
}

export interface IUserAuditLogsResponse {
  items: IUserAuditLog[];
  totalCount: number;
}

export interface ITableInfo {
  data: any[];
  totalCount: number;
  sort: boolean;
  sortOptions: ISortOption;
  actions: boolean;
  actionsType: IActions;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  paginationOptions: IPaginationOptions;
  columns: any;
  checkBox: boolean;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
  columnVisibilityModel: object;
  manageColumn?: any;
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface IPaginationOptions {
  size: number[];
  currentPage: number;
  pageSize: number;
}

export interface IActions {
  edit: boolean;
  delete: boolean;
  view: boolean;
  add: boolean;
}