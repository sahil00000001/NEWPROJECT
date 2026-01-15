export interface IData {
  id: number;
  companyName: string;
  vendorAddress: string;
  phone: string;
  email:string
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
  id:string;
  export?: boolean;
  deleteAll?: boolean;
  columnVisibilityModel: any;
  manageColumn: any;
  exportName: string;
}