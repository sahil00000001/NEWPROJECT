export interface IFaultCodeData {
  id: number;
  discipline: string;
  faultCode: string;
  description: string;
}

export interface INewFaultCode {
  id: number;
  disciplineId: number;
  faultCode: string;
  description: string;
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface ITableInfo {
  data: IFaultCodeData[];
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