export interface IData {
    id: number;
    tagName: string;
    source: string;
    unit: string;
    description:string;
    location:string;
    recordedAt: string;
    ingestedAt: string;
    value:number;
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
  showLoader: boolean;
  actionsType: Actions;
  totalCount: number;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  paginationOptions: object;
  columns: any;
  checkBox: boolean;
  tableType: string;
  id:string;
  export?: boolean;
  deleteAll?: boolean;
  sortOptions?: any;
  columnVisibilityModel: any;
  manageColumn: any;
  exportName: string;
}


export interface PaginationState {
  page: number;
  pageSize: number;
}

export interface IPaginationOptions {
  size: number[];
  currentPage: number;
  pageSize: number;
  onPageChange: (newPage: number) => void;
  onPageSizeChange: (newPageSize: number) => void;
}

export interface ITableManageColumn {
  selectedColumn: Record<string, boolean>;
  updateColumns: (columns: Record<string, boolean>) => void;
}

