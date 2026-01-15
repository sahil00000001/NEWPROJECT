import { LegacyRef } from "react";

export interface TaskGroupData {
  id?: number;
  name?: string;
  taskNames?: string;
  assetType?: string;
}
export interface selected_Column {
  name: boolean;
  taskNames: boolean;
  assetType: boolean;
}

export interface TaskGroupFormProps {
  defaultValues?: any;
  handleDrawerClose?: () => void;
  updateList?: () => void;
}
interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface ITableInfo {
  data: TaskGroupData[];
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
  deleteAll?: boolean;
  columnVisibilityModel?: selected_Column;
  manageColumn?: object;
  exportName?: string;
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

export interface ListPayload {
  id: number;
  siteName: string;
  pageNumber: number;
  pageSize: number;
  sortOrder: string;
  sortColumn: string;
  searchQuery: string;
}
