export interface IMaintenanceData {
    id: number;
    assetTypeId: number;
    name: string;
    statutoryCompliance: boolean;
    vendorId: number;
    levelOfRiskId: number;
    standardFrequencyId: number;
    assetType?: string;
    businessCritical?: boolean;
    maintenanceTask?: string;
}

export interface IDropdownOption {
    id: number;
    name: string;
}

export interface IMaintenanceAttributes {
    levelOfRisk: IDropdownOption[];
    frequencies: IDropdownOption[];
    vendorManagements: IDropdownOption[];
    assetTypes: IDropdownOption[];
}

interface Actions {
    edit: boolean;
    delete: boolean;
    view: boolean;
}


export interface ITableInfo {
    data: IMaintenanceData[];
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
    id: string;
    export?: boolean;
    deleteAll?: boolean;
    columnVisibilityModel: any;
    manageColumn: any;
    exportName: string;
    manageAdvancedFilter?: any;
    exportEndpoint?: string;
    exportPayload?: any;
    searchQuery?: string;
    updateExportSearchQuery?: (searchQuery: string) => void;
}

export interface AdvancedFiltersProps {
    handleDrawerClose: () => void;
    maintenanceAttributes: any;
    defaultValues: Record<string, any>;
    handleApplyAdvancedFilter: (data: any) => void;
    handleResetAdvancedFilter: () => void;
    setAdvancedFilterValues: (data: any) => void;
  }