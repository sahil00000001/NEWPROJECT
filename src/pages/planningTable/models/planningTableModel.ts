import { GridColDef } from "@mui/x-data-grid";

export interface IData {
  plannerId: number;
  assetTypeId: number;
  assetType: string;
  assetId: number;
  assetName: string;
  clientAssetAlias: string;
  assetGroup: string | null;
  statutory: boolean;
  standardFrequencyId: number;
  frequency: string;
  ticketId: number | null;
  businessCritical: boolean;
  forecastStart: string;
  forecastEnd: string;
  plannedEndDate: string;
  plannedStartDate: string;
  statusId: number;
  status: string;
  vendorId: number;
  vendor: string;
  comment: string | null;
  siteId: number;
  siteName: string;
  task: string;
}

export interface ITableInfo {
  data: any[];
  totalCount: number;
  columns: GridColDef[];
  pagination: boolean;
  paginationOptions: {
    size: number[];
    currentPage: number;
    pageSize: number;
  };
  checkBox: boolean;
  actions: boolean;
  search: boolean;
  filters: boolean;
  sort: boolean;
  sortOptions: {
    sortOrder: string;
    sortColumn: string;
  };
  tableType: string;
  export: boolean;
  exportName: string;
  exportEndpoint?: string;
  exportPayload?: any;
  disableExport?: number;
  deleteAll: boolean;
  columnVisibilityModel: any;
  manageColumn?: {
    selectedColumn: any;
    updateColumns: (data: any) => void;
  };
  manageAdvancedFilter?:any;
  updateExportSearchQuery?: (searchQuery: string) => void;
  getRowId?: (row: IData) => string | number;
}

export interface AdvanceFilterPayload {
  siteId: string | number;
  type: string;
}

export interface SaveAdvanceFilterPayload {
  siteId: string | number;
  name: string;
  filterJson: string;
}

export interface PaginationOptions {
  size: number[];
  currentPage: number;
  pageSize: number;
}

export interface SortOptions {
  sortOrder: string;
  sortColumn: string;
}

export interface AdvancedFiltersProps {
    handleDrawerClose: () => void;
    maintenanceAttributes: any;
    defaultValues: Record<string, any>;
    handleApplyAdvancedFilter: (data: any) => void;
    handleResetAdvancedFilter: () => void;
    setAdvancedFilterValues: (data: any) => void;
  }