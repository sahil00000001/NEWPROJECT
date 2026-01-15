import { LegacyRef } from "react";

export interface Permissions {
  id: number[];
}
export interface IData {
  Id: number;
  DocumentLink: string;
  DocumentName: string;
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
  columnVisibilityModel: any;
  manageColumn: any;
  exportName: string;
}

export interface CellRendererProps {
  value: string[];
  maxDisplayLength?: number;
}

export interface IPermissions {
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
  selectedPermissionsId: number | null;
}
