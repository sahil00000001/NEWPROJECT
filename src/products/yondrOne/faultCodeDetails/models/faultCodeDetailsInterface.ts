export interface IFaultCauseData {
  id: number;
  faultCode: string;
  type: string;
  name: string;
  description: string;
  recommendation?: string;
}

export interface INewFaultCause {
  id: number;
  faultCode: string;
  type: string;
  name: string;
  description: string;
  recommendation?:string;
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface ITableInfo {
  data: IFaultCauseData[];
  sort: boolean;
  actions: boolean;
  actionsType: Actions;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  columns: any;
  checkBox: boolean;
  tableType: string;
  id: string;
  export?: boolean;
  deleteAll?: boolean;
  columnVisibilityModel: any;
  manageColumn: any;
  exportName: string;
  manageAdvancedFilter?: any;
  exportEndpoint?: string;
  exportPayload?: any;
}