// interface for the possibleUpdates state
export interface ExtendedTaskUpdateDetail {
  id: number; // PlannerId
  plannedStartDate: string; // Planned start date
  plannedEndDate: string; // Planned end date
  statusId: number; // Status ID
  forecastStartDate: string; // Forecast start date
  forecastEndDate: string; // Forecast end date
  reason: string; // assetName or assetGroup
  pastStartDate: string; // New Start Date
  pastEndDate: string; // New End Date
  frequency: string; // Task frequency
  comment: string; // Task comment
}

export interface PlannerControlsProps {
  onExport?: () => void;
  onClean?: () => void;
  onPlanAhead?: () => void;
  onReset?: () => void;
  onGenerate?: () => void;
  onUpdateAll?: () => void;
  pendingUpdateCount?: number;
}

export interface MaintenanceTaskModel {
  id: number;
  ticketId: number | null;
  assetTypeId: number;
  assetType: string;
  assetId: number;
  assetName: string | null;
  assetGroup: string | null;
  clientAssetAlias: string;
  task: string;
  statutory: boolean;
  standardFrequencyId: number;
  frequency: string;
  businessCritical: boolean;
  forecastStart: string;
  forecastEnd: string;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  statusId: number;
  status: string;
  vendorId: number | null;
  vendor: string | null;
  comment: string;
  assignedTo?: string | null;
  workflowType?: string;
  workflowTaskStatus?: string;
  workflowTaskId?: number;
  plannerId?: number;
  systemScheduled?: boolean;
  isV2Ticket?: boolean;
}

export interface GanttTask {
  id: string;
  text: string;
  type: string;
  parent: string | number;
  open?: boolean;
  assetName?: string;
  assetId?: number;
  assetTypeId?: number;
  assetType?: string;
  assetGroup?: string;
  ticketId?: string;
  statusId?: number; // Added to store the statusId for API calls
  plannerId?: number;
  status?: string;
  start_date: Date;
  end_date: Date;
  forecastStartDate?: Date | null;
  forecastEndDate?: Date | null;
  client_asset_alias?: string;
  statutory?: string;
  business_critical?: string;
  frequency?: string;
  vendor?: string;
  assignee?: string;
  render?: string;
  readonly?: boolean;
  color?: string;
  businessCritical?: boolean;
  comment?: string;
  originalPosition?: {
    start_date: Date;
    end_date: Date;
  };
  originalValues?: {
    status?: string;
    statusId?: number; // Added for original statusId
    text?: string;
    assetName?: string;
    assetGroup?: string;
    comment?: string;
  };
  overlapCanceled?: boolean;
  _exactStatusId?: number; // Added to store the exact statusId selected in the lightbox
  _originalStatusName?: string; // Added to store the original status name
  _originalStatusId?: number; // Added to store the original statusId
  systemScheduled?: boolean;
  overlappedTasks?: {
    list: string[];
    isSynced: boolean;
  };
  standardFrequencyId?: number;
  isV2Ticket?: boolean;
}

export interface GanttData {
  data: GanttTask[];
  links: any[];
}

export interface ExpandCollapseButtonProps {
  isExpanded: boolean;
  setIsExpanded: any;
  disabled?: boolean;
}

export interface PlannedTasksToggleProps {
  showPlannedOnly: boolean;
  onToggleFilter: (value: boolean) => void;
  className?: string;
}

// Updated to match the new API payload requirements with statusId
export interface EditTaskPayload {
  id: number; // This is the plannerId from the planner data
  plannedStartDate: string; // Changed from forecastStart
  plannedEndDate: string; // Changed from forecastEnd
  modifiedBy: string; // New field - userEmail of person making the change
  modifiedOn: string; // New field - current date in ISO format
  statusId: number; // Changed from status string to statusId number
}

// interface for bulk updates
export interface TaskUpdateDetail {
  id: number; // This is the plannerId from the planner data
  plannedStartDate: string; // Planned start date in YYYY-MM-DD format
  plannedEndDate: string; // Planned end date in YYYY-MM-DD format
  statusId: number; // Status ID number
  comment?: string;
}

// New interface for batch update payload
export interface BatchUpdatePayload {
  details: TaskUpdateDetail[];
  modifiedBy: string;
  modifiedOn: string;
}

export interface UpdateQueueItem {
  taskId: string | number;
  statusId: number;
  plannerId: number;
  startDate: Date;
  endDate: Date;
  timestamp: number;
  _exactStatusId?: number;
  comment: string;
  // Added to store the exact statusId for API calls
}

export interface StatusItem {
  id: number;
  name: string;
}

export interface FreezeDate {
  id: number;
  clientReference: string;
  startDate: string;
  endDate: string;
  reason: string;
  attachment: string | null;
}

export interface IAdvanceFilter {
  assetName: string;
  taskType: string;
  assetType: string;
  frequency: any;
  businessCriticalCritical: boolean;
  businessCriticalNonCritical: boolean;
  systemScheduled: boolean;
  statutoryStatutory: boolean;
  statutoryNonStatutory: boolean;
  plannedStartDateFrom: string;
  plannedStartDateTo: string;
  plannedEndDateFrom: string;
  plannedEndDateTo: string;
}
