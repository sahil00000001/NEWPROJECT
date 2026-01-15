import { GanttTask } from "./PlannerModel";

// Interface for form data
export interface TaskFormData {
  assetType: string;
  text: string;
  assetName: string;
  startDate: Date;
  endDate: Date;
  status: any;
  comment?: string;
  forecastStartDate?: Date;
  forecastEndDate?: Date;
  isRepeat?: boolean;
}

// Interface for status items
export interface StatusItem {
  id: number;
  name: string;
}

// Interface for TaskDrawer props
export interface TaskDrawerProps {
  open: boolean;
  onClose: () => void;
  task: any;
  onSave: (updatedTask: any) => boolean;
  statusList: StatusItem[];
  allTasks: any[];
  formatDate:any;
  siteLocale:any;
  datesOffset:any[];
}

// Interface for status options used in autocomplete
export interface StatusOption {
  id: number;
  name: string;
}

export interface RepeatSettingsUIProps {
  disableRepeat: boolean;
  task: GanttTask;
  formatDate: any;
  formData?: any;
  onRepeatToggleChange?: (repeatToggleChanges: any) => void;
}

export interface DayOption {
  label: string;
  value: string;
}

export interface FrequencyOption {
  value: string;
  name: string;
}

export interface RepeatSummary {
  frequency: string;
  startDay: string;
  endDay: string;
  repeatEvery: number;
}

export interface WeekNumber {
  label: string;
  value: number;
}

export interface WeekDay {
  label: string;
  value: string;
}

export interface MonthOption {
  label: string;
  value: string;
}
export interface FixedDayOption {
  label: string;
  value: string;
}