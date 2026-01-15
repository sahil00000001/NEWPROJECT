import { gantt } from "@dhx/gantt";

// API endpoints
export const ENGINEER = "Engineer";
export const VENDOR = "Vendor";
export const IN_HOUSE = "In-House";
export const TYPE_FOR_FILTER = "Planner";
export const LEAVE_PLANNER = "leavePlanner";
export const API_ADVANCE_FILTER = "advance-filter";
export const PLANNER_LIST_API = "planner/plannerData";
export const FORECAST_SCHEDULES_ENDPOINT = "ForecastSchedulesView/mm?siteName=";
export const EXPORT_LIST_ENDPOINT =
  "maintenance/download52weekplannerexcelreport";
export const CLEAN_PLANNER_ENDPOINT = "planner/clean-planner";
export const PLAN_AHEAD_ENDPOINT = "planner/plan-ahead/";
export const RESET_PLAN_ENDPOINT = "ForecastReset";
export const GENERATE_PLANNER_ENDPOINT = "planner/generate-tickets";
export const PLANNER_STATUS_LIST = "planner/status-types";
export const BULK_UPDATE = "planner/bulk-update";
export const FREEZE_DATES_ENDPOINT = "freezeDate/freezeDates";
export const API_STANDARD_FREQUENCY = "planner/standardFrequency";
export const API_DATES_OFFSET = "planner/planner-rules/";
export const CREATE_TICKET = "NewTickets/ticket-create-with-form-variable";
export const PLANNER_APPROVAL = "PlannerApproval";
export const CREATE = "Create";

export const PLANNED = "Planned";
export const CONFLICT = "Conflict";
export const CANCELLED = "Cancelled";
export const CRITICAL = "Critical";
export const GENERATED = "Generated";
export const UNKNOWN = "Unknown";

// Status colors using CSS variables with fallbacks
export const STATUS_COLORS = {
  Generated: "var(--color-generated, #87CEEB)", // light blue with fallback
  Planned: "var(--color-planned, #006400)", // dark green with fallback
  Approved: "var(--color-approved, #3CB371)", // medium green with fallback
  Forecast: "var(--color-forecast, #FFA500)", // orange with fallback
  Conflict: "var(--color-conflict, #ff6347)", // tomato with fallback
  Cancelled: "var(--color-cancelled, #FF0000)", // red with fallback
} as const;

export const DAY_MAP = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};
// Gantt chart base configuration
export const GANTT_CONFIG = {
  base: {
    fit_tasks: false,
    show_chart: true,
    scroll_size: 20,
    min_column_width: 70,
    smart_rendering: true,
    scale_height: 60,
    resize_rows: true,
    details_on_dblclick: true,
    readonly_property: "readonly",
    duration_unit: "day",
  },
  columns: [
    {
      name: "text",
      label: "Asset Type",
      width: 200,
      resize: true,
      tree: true,
    },
    {
      name: "assetName",
      label: "Asset Name",
      align: "left",
      width: 150,
      resize: true,
      template: function (task: any) {
        // Use assetName if available, otherwise use assetGroup
        return task.assetName || task.assetGroup || "";
      },
    },
    {
      name: "ticketId",
      label: "Ticket ID",
      align: "left",
      width: 100,
      resize: true,
    },
    {
      name: "statusId",
      label: "Status ID",
      align: "left",
      width: 100,
      resize: true,
      hide: true, // Hide this column as it's used for API reference only
    },
    {
      name: "plannerId",
      label: "Planner ID",
      align: "left",
      width: 100,
      resize: true,
      hide: true, // Hide this column as it's used for API reference only
    },
    {
      name: "status",
      label: "Status",
      align: "center",
      width: 100,
      resize: true,
    },
    {
      name: "start_date",
      label: "Planned Start Date",
      align: "center",
      width: 150,
      resize: true,
      template: function (task: any) {
        return gantt.date.date_to_str("%d-%m-%Y")(task.start_date);
      },
    },
    {
      name: "end_date",
      label: "Planned End Date",
      align: "center",
      width: 150,
      resize: true,
      template: function (task: any) {
        return gantt.date.date_to_str("%d-%m-%Y")(task.end_date);
      },
    },
    {
      name: "forecastStartDate",
      label: "Forecast Start Date",
      align: "center",
      width: 150,
      resize: true,
      template: function (task: any) {
        return task.forecastStartDate
          ? gantt.date.date_to_str("%d-%m-%Y")(task.forecastStartDate)
          : "";
      },
    },
    {
      name: "forecastEndDate",
      label: "Forecast End Date",
      align: "center",
      width: 150,
      resize: true,
      template: function (task: any) {
        return task.forecastEndDate
          ? gantt.date.date_to_str("%d-%m-%Y")(task.forecastEndDate)
          : "";
      },
    },
    {
      name: "client_asset_alias",
      label: "Client Asset Alias",
      align: "left",
      width: 150,
      resize: true,
    },
    {
      name: "statutory",
      label: "Statutory",
      align: "center",
      width: 120,
      resize: true,
      template: function (task: any) {
        const value = task.statutory || "";
        if (!value) return "";

        const isStatutory = value === "Statutory";
        const className = isStatutory
          ? "statutory-indicator"
          : "non-statutory-indicator";

        return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">
          <span class="${className}" style="
            border-radius: 12px; 
            padding: 2px 8px; 
            font-size: 12px; 
            line-height: 18px;
            display: inline-block;
            text-align: center;
          ">${value}</span>
        </div>`;
      },
    },
    {
      name: "business_critical",
      label: "Business Critical",
      align: "center",
      width: 130,
      resize: true,
      template: function (task: any) {
        const value = task.business_critical || "";
        if (!value) return "";

        const isCritical = value === "Critical";
        const className = isCritical
          ? "critical-indicator"
          : "non-critical-indicator";

        return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">
          <span class="${className}" style="
            border-radius: 12px; 
            padding: 2px 8px; 
            font-size: 12px; 
            line-height: 18px;
            display: inline-block;
            text-align: center;
          ">${value}</span>
        </div>`;
      },
    },
    {
      name: "frequency",
      label: "Frequency",
      align: "center",
      width: 100,
      resize: true,
    },
    {
      name: "vendor",
      label: "Vendor",
      align: "left",
      width: 150,
      resize: true,
    },
    {
      name: "assignee",
      label: "Assignee",
      align: "left",
      width: 120,
      resize: true,
    },
  ],
  // Layout configuration for the Gantt chart
  layout: {
    css: "gantt_container",
    cols: [
      {
        width: 400,
        minWidth: 400,
        maxWidth: 1200,
        rows: [
          {
            view: "grid",
            scrollX: "gridScroll",
            scrollable: true,
            scrollY: "scrollVer",
          },
          { view: "scrollbar", id: "gridScroll", group: "horizontal" },
        ],
      },
      { resizer: true, width: 1 },
      {
        rows: [
          {
            view: "timeline",
            scrollX: "timelineScroll",
            scrollY: "scrollVer",
          },
          { view: "scrollbar", id: "timelineScroll", group: "horizontal" },
        ],
      },
      { view: "scrollbar", id: "scrollVer" },
    ],
  },
  // Lightbox configuration
  lightbox: {
    sections: [
      {
        name: "asset_type",
        height: 40,
        type: "textarea",
        map_to: "assetType",
        focus: false,
        options: [], // Will be populated with top-level asset types
      },
      {
        name: "task",
        height: 40,
        type: "textarea",
        map_to: "text",
        options: [],
      },
      {
        name: "asset",
        height: 40,
        type: "textarea",
        map_to: "assetName", // Maps to assetName, with template handling the fallback
        options: [],
      },
      {
        name: "time", // Planned Dates section - primary date fields
        height: 72,
        type: "time",
        map_to: "auto", // Maps to start_date and end_date (planned dates)
        time_format: ["%d", "%m", "%Y"], // Only show day, month, year - no time
      },
      {
        name: "forecast_time", // Forecast Dates section (read-only)
        height: 72,
        type: "timeline",
        map_to: "auto", // Read-only display of forecast dates
        readonly: true,
        time_format: ["%d", "%m", "%Y"], // Only show day, month, year - no time
        // Display template for the forecast dates
        template: function (task: any) {
          if (!task.forecastStartDate || !task.forecastEndDate) {
            return "No forecast dates available";
          }

          const startFormatted = gantt.date.date_to_str("%d-%m-%Y")(
            task.forecastStartDate
          );
          const endFormatted = gantt.date.date_to_str("%d-%m-%Y")(
            task.forecastEndDate
          );

          return `<div style="padding: 5px 0;">
          <div style="margin-bottom: 5px;">
            <label style="display: inline-block; width: 100px; font-weight: bold;">Forecast Start:</label>
            <span>${startFormatted}</span>
          </div>
          <div>
            <label style="display: inline-block; width: 100px; font-weight: bold;">Forecast End:</label>
            <span>${endFormatted}</span>
          </div>
        </div>`;
        },
      },
      {
        name: "status",
        height: 30,
        type: "select",
        map_to: "status",
        options: [],
      },
      {
        name: "comment",
        height: 60,
        type: "textarea",
        map_to: "comment",
      },
    ],
    buttons_left: [], // No buttons on the left
    buttons_right: ["gantt_save_btn", "gantt_cancel_btn"], // Both Save and Cancel on the right
  },
  // Scale configurations for different views
  scales: {
    day: [
      { unit: "day", step: 1, format: "%D %d/%m" },
      { unit: "hour", step: 1, format: "%g:%i %A" },
    ],
    week: [
      {
        unit: "week",
        step: 1,
        format: function (date: Date) {
          const startDate = new Date(date);
          // Get the start of the week (Sunday)
          const day = startDate.getDay();
          startDate.setDate(startDate.getDate() - day);

          // Calculate the end of the week (Saturday)
          const endDate = new Date(startDate);
          endDate.setDate(endDate.getDate() + 6);

          // Format both dates
          const startFormatted = gantt.date.date_to_str("%d %M")(startDate);
          const endFormatted = gantt.date.date_to_str("%d %M")(endDate);

          return startFormatted + " - " + endFormatted;
        },
      },
      { unit: "day", step: 1, format: "%D %d/%m" },
    ],
    month: [
      { unit: "month", step: 1, format: "%M %Y" }, // Month and year (e.g., "Apr 2025")
      { unit: "day", step: 1, format: "%d" }, // Just day number (e.g., "01", "02", etc.)
    ],
  },
  // Templates for CSS classes
  templates: {
    // Task class based on status
    task_class: function (_start: any, _end: any, task: any) {
      const statusLower = task.status ? task.status.toLowerCase() : "";
      return `status_${statusLower}`;
    },
    // Cell class for horizontal date scale
    scale_cell_class: function () {
      return "horizontal-date-scale";
    },
    // Timeline cell class for date highlighting
    timeline_cell_class: function (_item: any, date: Date) {
      const currentDate = new Date();

      // Remove time component for accurate date comparison
      const cellDate = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
      );
      const today = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate()
      );

      // Calculate end date (today + 44 days = 45 day period)
      const endDate = new Date(today);
      endDate.setDate(today.getDate() + 44);

      // Check if the date is today
      if (cellDate.getTime() === today.getTime()) {
        return "current-date-highlight fortyfive-day-highlight";
      }

      // Check if the date falls within the 45-day period (today + 44 days)
      if (cellDate > today && cellDate <= endDate) {
        return "fortyfive-day-highlight";
      }

      return "";
    },
    // Link class to hide links (if needed)
    link_class: function () {
      return "hidden_link";
    },
  },
};

// Helper function to adjust date for end dates
export const adjustDate = (dateString: string): Date => {
  const date = new Date(dateString);

  // Check if date has time component, but simplified for date-only format
  if (dateString.length === 10) {
    // YYYY-MM-DD format has 10 characters
    // For date-only fields, just use the date as is
    return date;
  } else if (
    date.getHours() === 0 &&
    date.getMinutes() === 0 &&
    date.getSeconds() === 0
  ) {
    // For dates with 00:00:00 time component
    date.setDate(date.getDate() + 1);
  } else if (
    date.getHours() === 23 &&
    date.getMinutes() === 59 &&
    date.getSeconds() === 59
  ) {
    // For dates with 23:59:59 time component
    date.setDate(date.getDate() + 1);
    date.setHours(0, 0, 0, 0);
  }
  return date;
};

// Helper function to normalize status
export const normalizeStatus = (status: string): string => {
  return status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : "";
};

export const ADVANCED_FILTER = {
  assetName: "",
  taskType: "",
  assetType: "",
  frequency: [],
  status: [],
  businessCriticalCritical: false,
  businessCriticalNonCritical: false,
  statutoryStatutory: false,
  statutoryNonStatutory: false,
  systemScheduled: false,
  plannedStartDateFrom: "",
  plannedStartDateTo: "",
  plannedEndDateFrom: "",
  plannedEndDateTo: "",
};
export const LAST_FIXED_REPEAT_DATE = 28;

export const MONTH_END_OPTION = {
  value: "32",
  label: "Month End",
};
export const COLUMNS = [
  {
    field: "text",
    headerName: "assetType",
  },
  {
    field: "assetName",
    headerName: "asset",
  },
  {
    field: "client_asset_alias",
    headerName: "clientAssetAlias",
  },
  {
    field: "vendor_name",
    headerName: "vendor",
  },
  {
    field: "statutory",
    headerName: "statutory",
  },
  {
    field: "business_critical",
    headerName: "businessCritical",
  },
];

export const langDefaultValues = {
  PLANNER: "Planner",
  PLANNING_TABLE: "Planning Table",
  MAINTENANCE: "Maintenance",
  MAINTENANCE_PLANNER: "Maintenance Planner",
  EXPORT_TO_EXCEL: "Export to Excel",
  CLEAN_PLANNER: "Clean Planner",
  PLAN_AHEAD: "Plan Ahead",
  RESET_PLAN: "Reset Plan",
  GENERATE: "Generate",
  PLANNER_INFO_TOOLTIP: "Additional information about planner",
  GENERATED: "Generated",
  PLANNED: "Planned",
  APPROVED: "Approved",
  FORECAST: "Forecast",
  CONFLICT: "Conflict",
  COLLAPSE_ALL: "Collapse All",
  EXPAND_ALL: "Expand All",
  PLANNER_ID: "Planner ID",
  PLANNED_TASK: "Planned Task",
  TASK_TYPE: "Task Type",
  ASSET_TYPE: "Asset Type",
  ASSET: "Asset",
  COMMENT: "Comment",
  ENTER_COMMENT: "Enter Comment",
  ENTER_ASSET_TYPE: "Enter Asset Type",
  SELECT_TASK_TYPE: "Select Task Type",
  SELECT_FREQUENCY: "Select Frequency",
  ASSET_NAME: "Asset Name",
  ENTER_ASSET_NAME: "Enter Asset Name",
  CLIENT_ASSET_ALIAS: "Client Asset Alias",
  ASSET_GROUP: "Asset Group",
  STATUTORY: "Statutory",
  NON_STATUTORY: "Non-Statutory",
  FREQUENCY: "Frequency",
  BUSINESS_CRITICAL: "Business Critical",
  CRITICAL: "Critical",
  NON_CRITICAL: "Non-Critical",
  FORECAST_START: "Forecast Start Date",
  FORECAST_END: "Forecast End Date",
  PLANNED_START_DATE: "Planned Start Date",
  SELECT_START_DATE: "Select Start Date",
  PLANNED_END_DATE: "Planned End Date",
  SELECT_END_DATE: "Select End Date",
  PLANNED_MONTH: "Planned Month",
  STATUS: "Status",
  IN_HOUSE: "InHouse",
  VENDOR: "Vendor",
  SITE_NAME: "Site Name",
  TASK: "Task",
  OCCURRENCE: "Occurrence",
  FILTERS: "Filters",
  CLEAR_ALL_FILTERS: "Clear all filters",
  PLANNED_TASKS: "Planned Tasks",
  SEARCH_ASSETS: "Search assets...",
  PLANNED_START_DAY: "Planned Start Day",
  PLANNED_END_DAY: "Planned End Day",
  CLEAR_ALL: "Clear All",
  TASKS_WITH_STATUS: "Task with status ",
  CANNOT_BE_MODIFIED: " cannot be modified.",
  CHANGES_APPLIED_SUCCESSFULLY: "Changes applied successfully",
  PLANNER_OVERVIEW: "Planner Overview",
  PLAN_AHEAD_INFO:
    "Plan ahead enables planner to create the maintenance activity plan for next 2 years for all the parent assets, child assets having the appropriate asset types and all the YNMS tasks. Planner can then make changes to the plan by modifying the dates according to the scheduled maintenance planned by the vendors and the in-house maintenance team.",
  GENERATE_INFO:
    "Once the plan is finalised by the planner and approved, the planner can use the Generate button to create Maintenance tickets for all the planned and approved tasks for next 45 days.",
  CLEAN_PLANNER_CONFIRM_TITLE: "Clean Planner?",
  CLEAN_PLANNER_CONFIRM_MESSAGE:
    "You are going clean the planner screen. All your unsaved data(if any) will be lost. Are you sure?",
  PLAN_AHEAD_CONFIRM_TITLE: "Planner Ahead?",
  PLAN_AHEAD_CONFIRM_MESSAGE:
    "You are going plan ahead. All your unsaved data(if any) will be lost. Are you sure?",
  GENERATE_TICKETS_CONFIRM_TITLE: "Generate Tickets?",
  GENERATE_TICKETS_CONFIRM_MESSAGE:
    "You are going to generate tickets for the planner. All your unsaved data(if any) will be lost. Are you sure?",
  THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT_EVERY:
    "This task will be scheduled to repeat every",
  THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT:
    "This task will be scheduled to repeat",
  STARTING_FROM: "starting from",
  EACH_OCCURRENCE_WILL_START_ON: "Each occurrence will start on",
  EACH_OCCURRENCE_WILL_START_ON_THE: "Each occurrence will start on the",
  END_ON: "end on",
  FIXED_DAY_SUMMARY: "Each occurrence will start on the",
  DAY_OF_EACH_SCHEDULED_MONTH: "day of each scheduled month",
  OF_EACH_SCHEDULED_MONTH: "of each scheduled month",
  END_ON_THE: "end on the",
  SCHEDULE_TYPE: "Schedule Type",
  FIXED_DATES: "Fixed Dates",
  DYNAMIC_WEEKDAYS: "Dynamic Weekdays",
  EVERY_YEAR: "every year",
  REPEAT: "Repeat",
  REPEAT_EVERY: "Repeat every",
  REPEATS_EVERY: "Repeats every",
  FEBRUARY_DAYS_WARNING:
    "February has 28 days in non-leap years and 29 days in leap years. The system will adjust dates accordingly.",
  NO_FREQUENCY_SPECIFIED: "No Frequency Specified",
  DAILY_TASK: "Daily Task",
  WEEKLY_TASK: "Weekly Task",
  MONTHLY_TASK: "Monthly Task",
  QUARTERLY_TASK: "Quarterly Task",
  YEARLY_TASK: "Yearly Task",
  PLEASE_WAIT: "Please wait while your request is being processed.",
  PLANNER_CLEARED_SUCCESSFULLY: "Planner cleared successfully",
  SOMETHING_WENT_WRONG: "Something went wrong. Please try again.",
  FROM_DATE: "From Date",
  TO_DATE: "To Date",
  APPLY_FILTER: "Apply Filter",
  UPDATE_PLANNER: "Update Planner",
  AND: "and",
  EVERY: "every",
  DAY: "day",
  OF: "of",
  PLANNER_REQUEST_SUCCESS: "Planner request was successfully completed",
  LAST: "last",
};
