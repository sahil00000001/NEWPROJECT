export interface IData {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  company?: string;
  notes?: string;
}

export interface IColumn {
  property: any;
  label: string;
  isVisible: boolean;
  colWidth: number;
  align?: "left" | "right";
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
  columnVisibilityModel: any;
  manageColumn: any;
}

export interface ITableProps {
  tableInfo: ITableInfo;
}
export interface IActionColumn {
  label: string;
  icon: string;
  colWidth: number;
  align: "left" | "right" | "center";
}
export interface IProps {
  formData?: any;
  siteStatus?: any;
  handleCancelNew?: () => void;
  onSubmitSuccess?: () => void;
}
