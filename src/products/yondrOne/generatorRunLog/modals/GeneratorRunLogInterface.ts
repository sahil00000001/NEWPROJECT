export interface IGeneratorRunLogData {
  id: number;
  generatorName: string;
  reasonForRun: string;
  reasonForRunOther?: string; 
  runStartDateTime: string;
  runEndDateTime: string;
  exhaustTemperature: number;
  load: number;
  boostPressure: number;
  fuelLevelAtStart: number;
  fuelLevelAtEnd: number;
  recordedBy: string;
  readingDateTime: string;
}

interface Actions {
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface ISortOption {
  sortOrder: string;
  sortColumn: string;
}

export interface ITableInfo {
  data: IGeneratorRunLogData[];
  sortOptions?: ISortOption;
  totalCount: number;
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
  manageColumn?: object;
  columnVisibilityModel?: any;
  manageAdvancedFilter?: {
    advancedFilter?: boolean;  
    handleOpen?: () => void;
    handleFilterDrawer?: () => void; 
    isActive?: boolean;
  };
  exportName?: string;
  exportEndpoint?: string;
  exportPayload?: any;
  searchQuery?: string;
}

export interface IGeneratorOption {
  id: number;
  name: string;
  assetTypeId: number;
}

export interface IUserOption {
  id: number;
  name: string;
  email: string;
}

export interface AdvancedFiltersProps {
  handleDrawerClose: () => void;
   advancedFilterOptions: {
    generators?: Array<{ id: number; name: string }>;
    recordedByUsers?: Array<{ id: number; name: string }>;
  };
  defaultValues: Record<string, any>;
  handleApplyAdvancedFilter: (data: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (data: any) => void;
}