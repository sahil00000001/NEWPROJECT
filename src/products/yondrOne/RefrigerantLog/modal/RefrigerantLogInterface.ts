export interface IRefrigerantLogData {
  id: number;
  assetId?: number;
  assetName: string;
  refrigerantType: string;
  designPressureHigh: number | null;
  designPressureLow: number | null;
  circuit1: number | null;
  circuit2: number | null;
  chargeTotal: number | null;
  loggedBy: string; 
  loggedOn: Date | null;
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
  data: IRefrigerantLogData[];
  totalCount?: number;
  sort: boolean;
  sortOptions?: ISortOption;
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
  columnVisibilityModel?: object;
  manageColumn?: any;
  manageAdvancedFilter?: {    
    advancedFilter?: boolean;
    handleOpen?: () => void;
    handleFilterDrawer?: () => void;
    isActive?: boolean;
  };
  exportEndpoint?: string;
  exportPayload?: any;
  exportName?: string;
  noDataMessage?: string;
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface ITableProps {
  tableInfo: ITableInfo;
}

export interface IProps {
  formData?: any;
  handleCancelNew?: () => void;
  onSubmitSuccess?: () => void;
  runEffects: boolean;
}
export interface IRefrigerantLogAdvancedFilter {
  assetId: number[] | any[];           
  refrigerantTypeId: number[] | any[]; 
  loggedBy: string[] | any[];         
  loggedOn: {
    start: Date | null;
    end: Date | null;
  };
}
export interface IAdvancedFilterProps {
  defaultValues: IRefrigerantLogAdvancedFilter;
  advancedFilterOptions: {
    assets?: Array<{ id: number; assetId?: number; name?: string; assetName?: string }>;
    refrigerantTypes?: Array<{ id: number; name: string }>;
    users?: Array<{ id: number | string; email: string; userName?: string; name?: string }>;
  };
  handleDrawerClose: () => void;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: IRefrigerantLogAdvancedFilter) => void;
}