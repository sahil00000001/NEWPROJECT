export interface IData {
  clientReferenceId: string,
  name: string,
  startDate: Date | null,
  endDate: Date | null
  reason: string,
  filePath: string,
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
  export: boolean;
  deleteAll: boolean;
  exportEndpoint:String;
  exportPayload:any
  columnVisibilityModel: any;
  manageColumn: any;
  exportName:string;
}