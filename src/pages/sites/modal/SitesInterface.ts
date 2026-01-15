export interface ICommonColumn {
  property: any;
  label: string;
  isVisible: boolean;
  colWidth: number;
  align?: "left" | "right";
}

export interface ICommonActions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface ICommonTableInfo<T> {
  data: T[];
  sort: boolean;
  actions: boolean;
  actionsType: ICommonActions;
  search: boolean;
  filters: boolean;
  pagination: boolean;
  paginationOptions: object;
  columns: any;
  checkBox: boolean;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
  columnVisibilityModel?: any;
  manageColumn?: object;
  exportName?: string;
  exportEndpoint?: string;
  exportPayload?: any;
  searchQuery?: string;
  updateExportSearchQuery?: (searchQuery: string) => void;
}

export interface ICommonTableProps<T> {
  tableInfo: ICommonTableInfo<T>;
}

export interface ICommonActionColumn {
  label: string;
  icon: string;
  colWidth: number;
  align: "left" | "right" | "center";
}

export interface ICommonProps {
  formData?: any;
  siteStatus?: any;
  handleCancelNew?: () => void;
  onSubmitSuccess?: () => void;
}

export interface IBuildingData {
  buildingId: number;
  name: string;
  description: string;
  buildingContact: string;
  gpsCoordinates: string;
  siteName: string;
  siteId: string;
}

export interface IFloorData {
  siteId: number;
  name: string;
  description: string;
  buildingName: string;
}

export interface ILocationData {
  locationId: number;
  name: string;
  description: string;
  clientLocationAlias: string;
  siteLocationAlias: string;
  room: string;
}

export interface IRoomData {
  roomId: number;
  name: string;
  description: string;
  floor: string;
}

export interface ISiteData {
  siteId: number;
  name: string;
  description: string;
  city: string;
  latitude: string;
  longitude: string;
  timeZone: string;
  currencyId: string;
  exportName: string;
}
export interface ISiteProps extends ICommonProps {
  currency: any;
  SiteStatus: any;
}
export interface ICurrency {
  id: string;
  name: string;
}
export type ITableInfo<T> = ICommonTableInfo<T>;
export type ITableProps<T> = ICommonTableProps<T>;

export type { ICommonColumn as IColumn };
export type { ICommonActions as Actions };
export type { ICommonActionColumn as IActionColumn };
export type { ICommonProps as IProps };
