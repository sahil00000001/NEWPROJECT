// import { Node, Edge } from "@xyflow/react";

import { SvgIconComponent } from "@mui/icons-material";

export interface IFloorPlan {
    id: number;
    name: string;
    description: string;
    createdBy?: string;
    createdOn?: string;
}

interface Actions {
    edit: boolean;
    delete: boolean;
    view: boolean;
}

export interface ITableInfo {
    data: IFloorPlan[];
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
}

export interface ViewFloorPlanPopupProps {
    // nodes: Node[];
    // edges: Edge[];
    floorPlan: any;
    onClose: () => void;
}

export interface NodeType {
    type: string;
    label: string;
    icon: SvgIconComponent;
    version: number;  // To track version for each type
}

export interface EdgeContextMenuProps {
    x: number;
    y: number;
    edgeId: string;
    onDelete: (edgeId: string) => void;
    onClose: () => void;
}

export interface EdgeContextMenuProps {
  x: number;
  y: number;
  edgeId: string;
  currentLabel?: string;
  onDelete: (edgeId: string) => void;
  onLabelChange?: (edgeId: string, label: string) => void;
  onClose: () => void;
}