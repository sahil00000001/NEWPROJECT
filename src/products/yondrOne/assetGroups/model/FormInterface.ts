import { LegacyRef } from "react";

export interface Assets {
  id: number;
}
export interface IData {
  assetGroupId: number;
  maintenancePlan: string;
  assetTypeId: number;
  assetIds: Assets[];
  description: string;
  location: string;
  name: string;
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}
export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface ITableInfo {
  data: IData[];
  sortOptions?: ISortOption;
  totalCount: number;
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
  export?: boolean;
  exportEndpoint:string;
  exportPayload:any;
  deleteAll?: boolean;
  exportName?:string;
  disableExport?:number;
  manageAdvancedFilter?: any;
  manageColumn?: object;
  columnVisibilityModel?: any;
}

export interface CellRendererProps {
  assetTypeId:number;
  value: string[];
  name: string;
  maxDisplayLength?: number;
  maxCharLength?: number;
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

export interface Assets {
  id: number;
  name: string;
}

export interface AdvancedFiltersProps {
  handleDrawerClose: () => void;
  assetOptions: any;
  defaultValues: Record<string, any>;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: any) => void;
}
