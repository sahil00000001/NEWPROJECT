export interface IData {
  id: number;
  assetId: number;
  location: string;
  parentAsset: string;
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
  totalCount?: number;
  sort: boolean;
  sortOptions?: ISortOption;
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
  columnVisibilityModel?: object;
  manageColumn?: any;
  manageAdvancedFilter?: any;
  exportEndpoint?: string;
  exportPayload?: any;
  exportName?: string;
  noDataMessage?: string;
}
export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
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
  handleCancelNew?: () => void;
  onSubmitSuccess?: () => void;
  runEffects: boolean;
}

export interface IAsset {
  ticketId?: number;
  assetId: number;
  assetName: string;
  description: string;
  category: null | string;
  parentAsset: string;
  siteAssetAlias: string;
  clientAssetAlias: string;
  assetType: string;
  plantType: string;
  statutoryCompliance: boolean;
  businessCritical: boolean;
  location: null | string;
  building: null | string;
  floor: null | string;
  room: null | string;
  siteLocationAlias: null | string;
  clientLocationAlias: null | string;
  assetPurchasePrice: number;
  assetRating: string;
  refrigerantQtyKg: null | number;
  refrigerantType: null | string;
  capacityType: null | string;
  capacityMetric: null | string;
  manufacturer: string;
  sku: null | string;
  modelNo: string;
  serialNumber: string;
  warrantyStartDate: Date;
  warrantyEndDate: Date;
  installDate: Date;
  annualisedFailureRate: null | number;
  expectedLifeCycleInYears: number;
  replacementYear: string;
  adjustedYearOfReplacement: number;
  status: string;
  deactivateDate: null | Date;
  comments: string;
}
type handleCancelNew = () => void;

export interface CreateFormProps {
  handleCancelNew: handleCancelNew;
  assetConfigureDatesData: any;
  assetLocationData: any;
  assetConditionCapacitiesData: any;
  assetOthersData: any;
  assetManufacturerData: any;
  assetCategory: any;
  assetDetailsData: any;
  assetTypes: any;
  getAssetsList: any;
  variationFactor1: any;
  variationFactor2: any;
  variationFactor3: any;
  variationFactor4: any;
  variationFactor5: any;
  assetConditions: any;
  assetCapacityMetric: any;
  assetCapacityType: any;
  assetRefrigerantType: any;
  assetManufacturer: any;
  assetStatus: any;
  // isDetailFormValid: any,
  // isLocationValid: any
}

export interface AssetDetailsFormData {
  assetId: number;
  //assetParent: any;
  assetName: string;
  category: string;
  plantType?: string | null;
  assetType: string;
  siteAssetAlias?: string | null;
  clientAssetAlias?: string | null;
  description?: string | null;
  comments?: string | null;
  hasRefrigerant?: boolean;
}

export interface AssetLocationFormData {
  id: number;
  name: string;
  room: string;
  floor: string;
  building: string;
}

interface Location {
  id: number;
  name: string;
  floor: string;
  building: string;
  room: string;
}

export interface ILocationFormData {
  location: Location;
}

export interface AssetDetailsHandlerProps {
  formData: AssetDetailsFormData;
}

interface AssetCategory {
  id: string;
  name: string;
}

export interface AssetDetailsProps {
  assetCategory: AssetCategory[];
  assetDetailsData: any;
  assetTypes: AssetCategory[];
  onAssetDetailValidation: any;
  onAssetDetailDirty: any;
}

export interface AssetConfirgureDatesProps {
  defaultValues: any;
  onInputChange: any;
  onFormStateChange: any;
  AssetConfigureDates: any;
}

export interface AssetState {
  assetDetails: {
    [key: string]: any;
  };
  assetLocationData: {
    [key: string]: any;
  };
  assetManufacturer: {
    [key: string]: any;
  };
  assetConditionCapacities: {
    [key: string]: any;
  };
  assetOthers: {
    [key: string]: any;
  };
  assetDates: {
    [key: string]: Date;
  };
}

export interface PlaceType {
  id: number;
  name: string;
  building: string;
  floor: string;
  room: string;

  assetDetails: {
    [key: string]: any;
  };
  assetOthers: {
    [key: number]: any;
  };
  assetDates: {
    [key: string]: Date;
  };
  assetConditionCapacities: {
    [key: string]: any;
  };
  assetManufacturer: {
    [key: number]: any;
  };
  assetLocation: {
    [key: number]: any;
  };
}

export interface AssetOthersFormData {
  expectedLifeCycleInYears: number | null;
  replacementYear: any;
  varFactorExtEnv: number | null;
  varFactorIntEnv: number | null;
  varFactorTech: number | null;
  varFactorHrsOperation: number | null;
  varFactorMaint: number | null;
  adjustedYearOfReplacement: number | null;
}
export interface AssetOthersDropDownData {
  variationFactor1: number | null;
  variationFactor2: number | null;
  variationFactor3: number | null;
  variationFactor4: number | null;
  variationFactor5: number | null;
  adjustedYearOfReplacement: number | null;
}
export interface AssetOtherVariations {
  id: number;
  name: string;
}
export interface AssetOthersProps {
  onInputChange: any;
  onFormStateChange: any;
  options: AssetOtherVariations[];
  defaultValues: any;
  assetOthersData?: any;
  onAssetOthersDirty?: any;
}
export interface AssetConditionCapacitiesFormData {
  assetCondition: number | null;
  assetPurchasePrice: null;
  annualisedFailureRate: any;
  modelNo: string;
  serialNumber: string;
  refrigerantType: number | null;
  capacityType: number | null;
  capacityMetric: number | null;
  capacity: string;
  cobReferenceCode: string;
  assetRating: string;
}
export interface AssetConditionCapacitiesHandlerProps {
  formData: AssetConditionCapacitiesFormData;
}
export interface AssetConditionCapacitiesProps {
  assetCondition: AssetCategory[];
  assetConditionCapacitiesData: any;
  assetRefrigerantType: AssetCategory[];
  assetCapacityType: AssetCategory[];
  assetCapacityMetric: AssetCategory[];
  onAssetConditionDirty: any;
  onAssetConditionValidation: any;
}

export interface AssetConditionList {
  id: number;
  name: string;
}
export interface ParentAssetList {
  id: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface AssetType {
  id: number;
  name: string;
}

export interface AssetRefrigerantTypeList {
  id: number;
  name: string;
}

export interface AssetCapacityMetricList {
  id: number;
  name: string;
}
export interface AssetCapacityTypeList {
  id: number;
  name: string;
}
export interface AssetManufacturerStatusFormData {
  manufacturerId: any;
  statusId: any;
}
export interface AssetManufacturerList {
  id: number;
  name: string;
}
export interface AssetStatusList {
  id: number;
  name: string;
}
export interface AssetManufacturerStatusProps {
  assetManufacturer: AssetManufacturerList[];
  onAssetManufacturerValidation: any;
  assetManufacturerData: any;
  assetStatus: AssetStatusList[];
  onAssetManufacturerDirty: any;
}
export interface IFormState {
  isDirty: boolean;
  isValid: boolean;
}

export interface GridSectionProps {
  currencySymbol: string;
  items: {
    label: string;
    value: any;
  }[];
  highlightedIndexes?: number[];
  spacing?: { xs: number; md: number };
  columns?: { xs: number; sm: number; md: number };
  itemWidth?: { xs: number; sm: number; md: number };
  highlightedCategory?: string;
  highlightedMeasureValue?: string;
  showToggleOnly?: boolean;
}

export interface PayloadType {
  siteName?: string;
  assetId: number;
  pageNumber: number;
  pageSize: number;
  sortOrder: string;
  sortColumn: string;
  searchQuery: string;
}
export interface AdvancedFiltersProps {
  handleDrawerClose: () => void;
  assetOptions: any;
  defaultValues: Record<string, any>;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: any) => void;
}

export interface ViewLifeCycleGraphProps {
  selectedRow: { name?: string; [key: string]: any } | null;
  openView: boolean;
  handleClose: () => void;
  chartOption: any;
  validationWarnings: any;
}
export interface AccordionSectionProps {
  title: string;
  count?: number;
  onExpand?: () => void;
  children: React.ReactNode;
  defaultExpanded?: boolean;
}

export interface StatusColor {
  bgcolor: string;
  color: string;
}

export interface ItemDetails {
  ticketId: string;
  title: string;
  startTarget: string;
  asset: string;
  risk: string;
  owner: string;
  closed: string;
  status: string;
  type: string;
  creator: string;
  finishTarget: string;
  location: string;
  task: string;
  open: string;
  sla: string;
  site: string;
}

export interface TimelineItemData {
  date: string;
  rawDate: string;
  id: string;
  title: string;
  category: string;
  status: string;
  statusColor: StatusColor;
  icon: string;
  dotColor: string;
  cardBg: string;
  cardBorder: string;
  details: TicketDetails;
}

export interface TimelineItemProps {
  item: TimelineItemData;
  isExpanded: boolean;
  onToggle: () => void;
}

export interface TimelineOptions {
  currentAsset: boolean;
  assetEvents: boolean;
  previousAsset: boolean;
}

export interface ExpandedState {
  [key: string]: boolean;
}

export interface ApiTicket {
  cardTitle: string;
  date: string;
  title: string;
  type: string;
  ticketStatus: string;
  startTarget: string;
  finishTarget: string;
  asset: string;
  risk: string;
  owner: string;
  closedDate: string;
  creator: string;
  location: string;
  taskName: string;
  openDate: string;
  sla: string;
  ppmType: string;
  // Additional fields for different ticket types
  maintenanceImpact?: string;
  incidentDescription?: string;
  actualDate?: string;
  actualTime?: string;
  customerImpact?: string;
  areaOnSiteImpacted?: string;
  typeOfIncident?: string;
  description?: string;
  defectWarranty?: string;
  severity?: string;
}
export interface BaseDetails {
  ticketId: string;
  title: string;
  status: string;
  creator: string;
  location: string;
  task: string;
  type: string;
}
interface MaintenanceDetails extends BaseDetails {
  ticketType: "Maintenance";
  maintenanceImpact: string;
  createdDate: string;
  targetStartDate: string;
  targetEndDate: string;
  risk: string;
  closedDate: string;
  owner: string;
  ppmType: string;
  sla: string;
}

interface IncidentDetails extends BaseDetails {
  ticketType: "Incident";
  incidentDescription: string;
  createdDate: string;
  closedDate: string;
  riskSeverity: string;
  actualDate: string;
  actualTime: string;
  customerImpact: string;
  areaOnSiteImpacted: string;
  typeOfIncident: string;
}

interface ReactiveDetails extends BaseDetails {
  ticketType: "Reactive";
  description: string;
  createdDate: string;
  closedDate: string;
  areaOnSiteImpacted: string;
  defectWarranty: string;
}

interface CorrectiveDetails extends BaseDetails {
  ticketType: "Corrective";
  description: string;
  areaOnSiteImpacted: string;
  defectWarranty: string;
  createdDate: string;
  closedDate: string;
}

export type TicketDetails =
  | MaintenanceDetails
  | IncidentDetails
  | ReactiveDetails
  | CorrectiveDetails;

export interface InfoRowProps {
  label: string;
  value: string | number | React.ReactNode;
  isLast?: boolean;
}

interface BreadcrumbChild {
  value: string;
  path: string;
  isActive: boolean;
}

interface BreadcrumbItem {
  parent: string;
  parentPath: string;
  isActive: boolean;
  children: BreadcrumbChild[];
}

export type Breadcrumbs = BreadcrumbItem[];
export interface AssetManagementUIProps {
  breadcrumbs: Breadcrumbs;
  items: any;
  defaultSite: string;
  currencySymbol: string;
  formatDate: (date: any, showTime: boolean) => string;
}
