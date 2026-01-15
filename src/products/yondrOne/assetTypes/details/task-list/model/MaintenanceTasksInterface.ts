import { LegacyRef } from "react";

export interface MaintenanceTasksData {
  id: number;
  assetType?: string;
  maintenanceTasksName: string;
  statutory: string;
  frequency: string;
  levelOfRisk: string;
  duration: string;
}
export interface SelectedColumn {
  maintenanceTasksName: string;
  statutory: string;
  frequency: string;
  levelOfRisk: string;
  duration: string;
}

export interface MaintenanceTasksFormProps {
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
  data: MaintenanceTasksData[];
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
  columnVisibilityModel?: SelectedColumn;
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
