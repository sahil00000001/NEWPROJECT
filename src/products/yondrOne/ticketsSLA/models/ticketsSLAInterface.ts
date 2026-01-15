import { GridColDef } from "@mui/x-data-grid";

export interface ITicketsSLAData {
    id: number;
    owner: string;
    description: string;
    createdTime: string;
    resolvedTime: string;
    riskLevelLimit: string;
    sla: string;
    timeliness: string;
    slaStatus: string;
    hseIncident: string;
    warrantyIssue: string;
}

export interface ITableInfo {
    data: ITicketsSLAData[];
    groupBy:string;
    sort: boolean;
    initialSort?:{
        field: string;
        sort: string;
    };
    searchConfig: any;
    exportConfig: any;
    columns: any;
    id: string;
    pagination: boolean;
    paginationOptions:any;
    columnVisibilityModel: any;
    manageColumnConfig: any;
}

export type Column = GridColDef & {
    unhideable?: boolean,
    chip?:boolean,
    options?:any,
    date?:boolean;
    dateConfig?:any;
}