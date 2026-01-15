import { LegacyRef } from "react";

export interface Assets {
  id: number;
}
export interface IData {
  id: number;
  name: string;
  description: string;
  contactName: string;
  address: string;
  city: string;
  country: string;
  contactEmail: string;
  contactNumber: string;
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
  id:string;
  columns: any;
  checkBox: boolean;
  tableType: string;
  export?: boolean;
  deleteAll?: boolean;
  columnVisibilityModel?: any;
  manageColumn?: object;
  exportName?: string;
  exportEndpoint?: string;
  exportPayload?: any;
  searchQuery?: string;
  updateExportSearchQuery?: (searchQuery: string) => void;
}

export interface CellRendererProps {
  value: string[];
  maxDisplayLength?: number;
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
