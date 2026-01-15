export interface IData {
  id?: number;
  assetTypeName?: string;
  description?: string;
  maintenancePlan?: string;
  discipline?: string;
  businessCritical?: boolean;
  createdDate?: string;
  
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
}

export interface ITableInfo {
  data: IData[];
  totalCount: number;
  columns: any;
  pagination: boolean;
  paginationOptions: object;
  checkBox: boolean;
  actions: boolean;
  actionsType: Actions;
  search: boolean;
  filters: boolean;
   exportEndpoint:string;
  exportPayload:any;
  sort: boolean;
  sortOptions?: ISortOption;
  columnVisibilityModel: any;
  manageColumn: any;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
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
export interface IProps {
  formData?: any;
  defaultValues?:any;
  siteStatus?: any;
  handleCancelNew?: () => void;
  onSubmitSuccess?: () => void;
  updateList?: ()=> void;
  handleDrawerClose?: ()=> void;
}

export interface AdvancedFilterAssetTypesProps {
  handleDrawerClose: () => void;
  assetOptions?: any; 
  defaultValues: Record<string, any>;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: any) => void;
}