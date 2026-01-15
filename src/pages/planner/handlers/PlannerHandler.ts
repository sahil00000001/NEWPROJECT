import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import {
  getStatusList,
  useMaintenanceService,
  getFreezeDates,
  cleanPlannerService,
  planAheadService,
  generatePlanService,
  updateAllTasksService,
  getAdvanceFilter,
  saveAdvanceFilter,
  plannerApprovalTicketCreation,
  getDatesOffset,
} from "../providers/MaintenanceProviders";
import {
  MaintenanceTaskModel,
  GanttData,
  FreezeDate,
  IAdvanceFilter,
} from "../models/PlannerModel";
import GanttUtils from "../utils/GanttUtils";
import i18n from "../../../core/i18n/i18n";
import { showToast } from "../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../../../core/constants/AppConstants";
import useUrlConfig from "../../../core/utilities/urlConfig";
import {
  ADVANCED_FILTER,
  MONTH_END_OPTION,
  PLANNER_APPROVAL,
  TYPE_FOR_FILTER,
} from "../constants/PlannerConstants";
import {
  getformattedDateTime,
  getSiteLocale,
} from "../../../core/utilities/Misc";
import { formatFrequency } from "./TaskDrawerHandler";
import useDateTimeUtil from "../../../core/utilities/dateTimeUtil";
import React from "react";
import { isTaskDateValid } from "../utils/TaskValidationHelper";

const PlannerHandler = ({ recallData }: { recallData: boolean }) => {
  const bgColor = "transparent";
  const { t } = useTranslation(["common", "planner"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const { getFormattedDateTime } = useDateTimeUtil();
  const username =
    useSelector((store: any) => store.appState)?.userEmail || "System User";
  const userPlannerPermission = useSelector((store: any) => store.appState)
    ?.permissions?.planner;
  const hasPlannerPermission = React.useMemo(() => {
    return {
      view: userPlannerPermission.read,
    };
  }, [userPlannerPermission]);
  const { getMaintenanceTaskList } = useMaintenanceService(
    defaultSite?.defaultSiteID
  );

  const { redirectToTicketDetails } = useUrlConfig();

  const [maintenanceTasks, setMaintenanceTasks] = useState<
    MaintenanceTaskModel[]
  >([]);
  const [modifiedTasks, setModifiedTasks] = useState<any[]>([]);
  const [datesOffset, setDatesOffset] = useState<any[]>([]);
  const [ganttData, setGanttData] = useState<GanttData>({
    data: [],
    links: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const exportConfig = useRef({
    exportName: "GanttPlanner",
    exportEndpoint: "planner/export-to-excel",
    exportPayload: { siteId: 0 },
    disableExport: ganttData.data.length,
  });
  const [activeFilters, setActiveFilters] =
    useState<IAdvanceFilter>(ADVANCED_FILTER);
  const expandedTasks = useRef(new Set<string | number>());
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusList, setStatusList] = useState<any>([]);
  const [freezeDates, setFreezeDates] = useState<FreezeDate[]>([]);
  const [showButtonModal, setShowButtonModal] = useState<boolean>(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState<boolean>(false);
  const [buttonProps, setButtonProps] = useState({
    title: "",
    message: "",
    type: "",
    isWarning: false,
    onConfirm: () => {},
    onCancel: () => {},
  });

  let isUserEngineer = defaultSite?.permissions?.Engineer?.read;

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("Maintenance", { ns: ["planner"] }),
            path: "/planner",
            isActive: false,
          },
          {
            value: t("MaintenancePlanner", { ns: ["planner"] }),
            path: "/planner",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const formatDate = (date: any, overrideOptions?: any) =>
    getformattedDateTime({
      date: date,
      defaultSite: defaultSite,
      showTime: false,
      dontLocalise: true,
      ...overrideOptions,
    });

  const siteLocale = getSiteLocale(defaultSite);

  // Export data for download
  const exportGanttData = () => {
    if (!ganttData.data.length) return null;

    return GanttUtils.createExportData(ganttData.data);
  };

  const fetchMaintenanceTasks = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getMaintenanceTaskList();
      setMaintenanceTasks(data);
      let fetchedFilters = await getAdvanceFilter({
        siteId: defaultSite?.defaultSiteID,
        type: TYPE_FOR_FILTER,
      });
      if (fetchedFilters?.data) {
        setActiveFilters(JSON.parse(fetchedFilters?.data));
      } else {
        setActiveFilters(ADVANCED_FILTER);
      }

      // Transform API data to Gantt format using updated utility that handles new field names
      const transformedData = GanttUtils.transformToGanttData(data);

      setGanttData(transformedData);
      exportConfig.current.disableExport = transformedData.data.length;
    } catch (err) {
      setError("Error connecting to the server");
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusList = async () => {
    const response = await getStatusList();
    if (response?.status >= 200 && response?.status <= 299) {
      setStatusList(response?.data);
    } else {
      setStatusList([]);
    }
  };

  const fetchFreezeDates = async () => {
    if (!defaultSite?.defaultSiteID) return;
    try {
      const data = await getFreezeDates(defaultSite?.defaultSiteID);
      setFreezeDates(data);
    } catch (_error) {
      setFreezeDates([]);
    }
  };
  const fetchDatesOffSet = async () => {
    if (!defaultSite?.defaultSiteID) return;
    try {
      const res = await getDatesOffset(defaultSite?.defaultSiteID);
      const dateArr = res?.data
        ? res?.data.map(({ frequencyCode, ruleValue } : { frequencyCode: string, ruleValue: Number }) => ({
            frequency: frequencyCode,
            days: ruleValue,
          }))
        : [];

      setDatesOffset(dateArr);
    } catch (_error) {
      setDatesOffset([]);
    }
  };

  const fetchAllData = () => {
    fetchMaintenanceTasks();
    fetchStatusList();
    fetchFreezeDates();
    fetchDatesOffSet();
  };

  useEffect(() => {
    if (!defaultSite?.defaultSiteID) return;
    fetchAllData();
    exportConfig.current.exportPayload = { siteId: defaultSite?.defaultSiteID };
    exportConfig.current.disableExport = ganttData.data.length;
  }, [defaultSite?.defaultSiteID, recallData]);

  const updateTaskDates = (
    jsonData: any,
    editedTask: any,
    targetPlannerId: number,
    newStartDate: Date,
    weekOption?: { startDay: string; endDay: string },
    monthOption?: {
      type: "fixed" | "dynamic";
      startDate?: number;
      endDate?: number;
      startOccurrence?: number;
      startDay?: string;
      endOccurrence?: number;
      endDay?: string;
    },
    yearOption?: {
      type: "fixed" | "dynamic";
      plannedMonth: string;
      startDate?: number;
      endDate?: number;
      startOccurrence?: number;
      startDay?: string;
      endOccurrence?: number;
      endDay?: string;
    }
  ) => {
    // Find all tasks that match the edited task's assetName and frequency
    const matchingTasks = jsonData.filter(
      (task: any) =>
        task.assetName === editedTask.assetName &&
        task.frequency === editedTask.frequency &&
        task.text === editedTask.text &&
        task.type === "Feature"
    );

    // Find the specific target task to calculate date shift
    const targetTask = matchingTasks.find(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (!targetTask) {
      return matchingTasks;
    }

    // Check task types
    const isWeeklyTask = editedTask.frequency.endsWith("W");
    const isMonthlyTask = editedTask.frequency.endsWith("M");
    const isYearlyTask = editedTask.frequency.endsWith("Y");

    if (isWeeklyTask && weekOption) {
      // Handle weekly tasks
      return updateWeeklyTasks(
        matchingTasks,
        newStartDate,
        editedTask.frequency,
        weekOption.startDay,
        weekOption.endDay,
        targetPlannerId
      );
    } else if (isMonthlyTask && monthOption) {
      // Handle monthly tasks - route to appropriate function based on type
      if (monthOption.type === "fixed") {
        return updateMonthlyTasksFixed(
          matchingTasks,
          newStartDate,
          editedTask.frequency,
          monthOption.startDate!,
          monthOption.endDate!,
          targetPlannerId
        );
      } else if (monthOption.type === "dynamic") {
        return updateMonthlyTasksDynamic(
          matchingTasks,
          newStartDate,
          editedTask.frequency,
          monthOption.startOccurrence!,
          monthOption.startDay!,
          monthOption.endOccurrence!,
          monthOption.endDay!,
          targetPlannerId
        );
      }
    } else if (isYearlyTask && yearOption) {
      // Handle yearly tasks - route to appropriate function based on type
      if (yearOption.type === "fixed") {
        return updateYearlyTasksFixed(
          matchingTasks,
          newStartDate,
          editedTask.frequency,
          yearOption.plannedMonth,
          yearOption.startDate!,
          yearOption.endDate!,
          targetPlannerId
        );
      } else if (yearOption.type === "dynamic") {
        return updateYearlyTasksDynamic(
          matchingTasks,
          newStartDate,
          editedTask.frequency,
          yearOption.plannedMonth,
          yearOption.startOccurrence!,
          yearOption.startDay!,
          yearOption.endOccurrence!,
          yearOption.endDay!,
          targetPlannerId
        );
      }
    }

    return matchingTasks;
  };

  const updateWeeklyTasks = (
    matchingTasks: any[],
    referenceDate: Date,
    frequency: string,
    startDayOfWeek: string,
    endDayOfWeek: string,
    targetPlannerId: number
  ) => {
    // Parse frequency (e.g., "2W" -> 2 weeks)
    const weekInterval = parseInt(frequency.replace("W", ""));

    // Day of week mapping
    const dayMap: { [key: string]: number } = {
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
      sunday: 7,
    };

    const startDayNum = dayMap[startDayOfWeek.toLowerCase()];
    const endDayNum = dayMap[endDayOfWeek.toLowerCase()];

    //invalid dates
    if (weekInterval === 1 && endDayNum < startDayNum) {
      showToast("Planned end day cannot be before planned start day", ERROR);
      return false;
    }
    // Find the next occurrence of startDayOfWeek from reference date
    // Use local date methods to avoid timezone issues
    let firstTaskStartDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    const currentDay =
      referenceDate.getDay() === 0 ? 7 : referenceDate.getDay();

    // If reference date is already the start day, use it, otherwise move to that day in the current week only
    if (currentDay !== startDayNum) {
      firstTaskStartDate.setDate(
        firstTaskStartDate.getDate() + (startDayNum - currentDay)
      );
    }

    /*will need modificaation for 2 weekly task

    // If reference date is already the start day, use it, otherwise find next occurrence
    if (currentDay !== startDayNum) {
      while (firstTaskStartDate.getDay() !== startDayNum) {
        firstTaskStartDate.setDate(firstTaskStartDate.getDate() + 1);
      }
    }
    */

    // Sort tasks by their current planned start date to maintain order
    matchingTasks.sort(
      (a, b) =>
        new Date(a.plannedStartDate).getTime() -
        new Date(b.plannedStartDate).getTime()
    );

    // Find the target task index in the sorted array
    const targetTaskIndex = matchingTasks.findIndex(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (targetTaskIndex === -1) {
      return matchingTasks;
    }

    let isValid = true;

    // Update only tasks from target index onwards
    matchingTasks.forEach((task: any, index: number) => {
      // Skip tasks before the target task
      if (index < targetTaskIndex) {
        return;
      }

      // Calculate the start date for this task occurrence
      // Use the position relative to the target task
      const taskPosition = index - targetTaskIndex;
      const weeksFromTarget = taskPosition * weekInterval;
      const taskStartDate = new Date(
        firstTaskStartDate.getFullYear(),
        firstTaskStartDate.getMonth(),
        firstTaskStartDate.getDate()
      );
      taskStartDate.setDate(firstTaskStartDate.getDate() + weeksFromTarget * 7);

      // Calculate end date
      const taskEndDate = new Date(
        taskStartDate.getFullYear(),
        taskStartDate.getMonth(),
        taskStartDate.getDate()
      );
      let daysToEnd = endDayNum - startDayNum;
      if (daysToEnd < 0) daysToEnd += 7; // Handle week wrap-around
      taskEndDate.setDate(taskStartDate.getDate() + daysToEnd);

      // Format dates to ISO string format (but use local date components)
      const formattedStartDate = `${taskStartDate.getFullYear()}-${String(
        taskStartDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskStartDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;
      const formattedEndDate = `${taskEndDate.getFullYear()}-${String(
        taskEndDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskEndDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;

      // Update the task dates
      task.start_date = new Date(formattedStartDate);
      task.end_date = new Date(formattedEndDate);

      if (!isTaskDateValid(task, datesOffset)) {
        isValid = false;
        return false;
      }
    });

    if (!isValid) {
      return false;
    }

    // Return only the updated tasks (from target index onwards)
    const updatedTasks = matchingTasks.slice(targetTaskIndex);
    return updatedTasks;
  };

  const updateMonthlyTasksFixed = (
    matchingTasks: any[],
    referenceDate: Date,
    frequency: string,
    startDate: number,
    endDate: number,
    targetPlannerId: number
  ) => {
    // Parse frequency (e.g., "3M" -> 3 months, "1Y" -> 12 months)
    let monthInterval: number;
    if (frequency.endsWith("Y")) {
      monthInterval = parseInt(frequency.replace("Y", "")) * 12;
    } else {
      monthInterval = parseInt(frequency.replace("M", ""));
    }

    // Use reference date's month and year as the starting point
    const referenceYear = referenceDate.getFullYear();
    const referenceMonth = referenceDate.getMonth(); // 0-based

    // Sort tasks by their current planned start date to maintain order
    matchingTasks.sort(
      (a, b) =>
        new Date(a.plannedStartDate).getTime() -
        new Date(b.plannedStartDate).getTime()
    );

    // Find the target task index in the sorted array
    const targetTaskIndex = matchingTasks.findIndex(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (targetTaskIndex === -1) {
      return matchingTasks;
    }

    let isValid = true;

    // Update only tasks from target index onwards
    matchingTasks.forEach((task: any, index: number) => {
      // Skip tasks before the target task
      if (index < targetTaskIndex) {
        return;
      }

      // Calculate target month for this task
      // Use the position relative to the target task
      const taskPosition = index - targetTaskIndex;
      const monthsFromTarget = taskPosition * monthInterval;
      const targetDate = new Date(
        referenceYear,
        referenceMonth + monthsFromTarget,
        1
      );
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth();

      // Create start date (startDate of target month)
      let taskStartDate = new Date(targetYear, targetMonth, startDate);

      // Create end date (endDate of target month)
      let taskEndDate = new Date(targetYear, targetMonth, endDate);

      // Handle month overflow (e.g., asking for day 31 in February)
      const daysInTargetMonth = new Date(
        targetYear,
        targetMonth + 1,
        0
      ).getDate();
      if (endDate == parseInt(MONTH_END_OPTION.value)) {
        taskEndDate = new Date(targetYear, targetMonth, daysInTargetMonth);
      }
      if (taskStartDate > taskEndDate) {
        taskStartDate = taskEndDate;
      }

      // Format dates to ISO string format
      const formattedStartDate = `${taskStartDate.getFullYear()}-${String(
        taskStartDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskStartDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;
      const formattedEndDate = `${taskEndDate.getFullYear()}-${String(
        taskEndDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskEndDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;

      // Update the task dates
      task.start_date = new Date(formattedStartDate);
      task.end_date = new Date(formattedEndDate);

      if (!isTaskDateValid(task, datesOffset)) {
        isValid = false;
        return false;
      }
    });

    if (!isValid) {
      return false;
    }

    // Return only the updated tasks (from target index onwards)
    const updatedTasks = matchingTasks.slice(targetTaskIndex);
    return updatedTasks;
  };

  const updateMonthlyTasksDynamic = (
    matchingTasks: any[],
    referenceDate: Date,
    frequency: string,
    startOccurrence: number,
    startDay: string,
    endOccurrence: number,
    endDay: string,
    targetPlannerId: number
  ) => {
    // Parse frequency (e.g., "3M" -> 3 months, "1Y" -> 12 months)
    let monthInterval: number;
    if (frequency.endsWith("Y")) {
      monthInterval = parseInt(frequency.replace("Y", "")) * 12;
    } else {
      monthInterval = parseInt(frequency.replace("M", ""));
    }

    // Day of week mapping
    const dayMap: { [key: string]: number } = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
    };

    const startDayNum = dayMap[startDay.toLowerCase()];
    const endDayNum = dayMap[endDay.toLowerCase()];

    // Use reference date's month and year as the starting point
    const referenceYear = referenceDate.getFullYear();
    const referenceMonth = referenceDate.getMonth(); // 0-based

    if (
      startOccurrence === endOccurrence &&
      endDayNum !== 0 &&
      (startDayNum === 0 || endDayNum < startDayNum)
    ) {
      showToast(
        "Planned end day cannot be before planned start day for the same occurence",
        ERROR
      );
      return false;
    }

    // Sort tasks by their current planned start date to maintain order
    matchingTasks.sort(
      (a, b) =>
        new Date(a.plannedStartDate).getTime() -
        new Date(b.plannedStartDate).getTime()
    );

    // Find the target task index in the sorted array
    const targetTaskIndex = matchingTasks.findIndex(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (targetTaskIndex === -1) {
      return matchingTasks;
    }

    let isValid = true;

    // Update only tasks from target index onwards
    matchingTasks.forEach((task: any, index: number) => {
      // Skip tasks before the target task
      if (index < targetTaskIndex) {
        return;
      }

      // Calculate target month for this task
      const taskPosition = index - targetTaskIndex;
      const monthsFromTarget = taskPosition * monthInterval;
      const targetDate = new Date(
        referenceYear,
        referenceMonth + monthsFromTarget,
        1
      );
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth();

      // Find the start date (Nth occurrence of start day in target month)
      let taskStartDate = findNthWeekdayInMonth(
        targetYear,
        targetMonth,
        startDayNum,
        startOccurrence
      );

      // Find the end date (Nth occurrence of end day in target month)
      let taskEndDate = findEndDateAfterStartDate(
        targetYear,
        targetMonth,
        taskStartDate,
        endDayNum,
        endOccurrence
      );

      if (taskEndDate && taskStartDate && taskEndDate < taskStartDate) {
        if (startOccurrence !== 1) {
          taskStartDate = findNthWeekdayInMonth(
            targetYear,
            targetMonth,
            startDayNum,
            startOccurrence - 1
          );
          /*Message is not currently shown

          const suffix =  (startOccurrence - 1 === 1) ? "st" :
                          (startOccurrence - 1 === 2) ? "nd" :
                          (startOccurrence - 1 === 3) ? "rd" : "th";
          showToast(`The planned start and end were not avaiable for asset ${task?.assetName} so changed planned start day to ${startOccurrence - 1} ${suffix} occurance`,INFO)
          */
        } else {
          taskEndDate = findEndDateAfterStartDate(
            targetYear,
            targetMonth,
            taskStartDate,
            endDayNum,
            endOccurrence + 1
          );
          /*Message is not currently shown

          const suffix =  (startOccurrence - 1 === 1) ? "st" :
                          (startOccurrence - 1 === 2) ? "nd" :
                          (startOccurrence - 1 === 3) ? "rd" : "th";
          showToast(`The planned start and end were not avaiable for asset ${task?.assetName} so changed planned end day to ${endOccurrence + 1} ${suffix} occurance`,INFO)
          */
        }
      }

      // Handle edge cases
      if (!taskStartDate) {
        return;
      }

      if (!taskEndDate) {
        return;
      }

      // Format dates to ISO string format
      const formattedStartDate = `${taskStartDate.getFullYear()}-${String(
        taskStartDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskStartDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;
      const formattedEndDate = `${taskEndDate.getFullYear()}-${String(
        taskEndDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskEndDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;

      // Update the task dates
      task.start_date = new Date(formattedStartDate);
      task.end_date = new Date(formattedEndDate);

      if (!isTaskDateValid(task, datesOffset)) {
        isValid = false;
        return false;
      }
    });

    if (!isValid) {
      return false;
    }

    // Return only the updated tasks (from target index onwards)
    const updatedTasks = matchingTasks.slice(targetTaskIndex);
    return updatedTasks;
  };

  // Helper function to find the Nth occurrence of a weekday in a month
  const findNthWeekdayInMonth = (
    year: number,
    month: number,
    weekday: number,
    occurrence: number
  ): Date | null => {
    const firstDayOfMonth = new Date(year, month, 1);
    const firstWeekday = firstDayOfMonth.getDay();

    // Calculate the date of the first occurrence of the target weekday
    let daysToAdd = (weekday - firstWeekday + 7) % 7;
    const firstOccurrence = new Date(year, month, 1 + daysToAdd);

    // Calculate the date of the Nth occurrence
    const nthOccurrence = new Date(firstOccurrence);
    nthOccurrence.setDate(firstOccurrence.getDate() + (occurrence - 1) * 7);

    // Check if the Nth occurrence is still in the same month
    if (nthOccurrence.getMonth() !== month) {
      return null; // Nth occurrence doesn't exist in this month
    }

    return nthOccurrence;
  };

  // Helper function to find the end day based on dynamic start day of the month
  const findEndDateAfterStartDate = (
    year: number,
    month: number,
    startDate: any,
    endWeekday: number,
    endOccurrence: number
  ) => {
    // First try to find the requested occurrence
    let endDate = findNthWeekdayInMonth(year, month, endWeekday, endOccurrence);

    if (!endDate) return null;

    // If end date is before start date, find the next occurrence
    if (endDate < startDate) {
      // Try next occurrence
      endDate = findNthWeekdayInMonth(
        year,
        month,
        endWeekday,
        endOccurrence + 1
      );

      // If next occurrence doesn't exist in this month, use the same week as start date
      if (!endDate) {
        endDate = new Date(startDate);
        const daysToAdd = (endWeekday - startDate.getDay() + 7) % 7;
        endDate.setDate(startDate.getDate() + daysToAdd);

        // If this goes to next month, use the original (even if it's "wrong")
        if (endDate.getMonth() !== month) {
          endDate = findNthWeekdayInMonth(
            year,
            month,
            endWeekday,
            endOccurrence
          );
        }
      }
    }

    return endDate;
  };

  // Helper function to convert month name to number (0-based)
  const getMonthNumber = (monthName: string): number => {
    const monthMap: { [key: string]: number } = {
      january: 0,
      february: 1,
      march: 2,
      april: 3,
      may: 4,
      june: 5,
      july: 6,
      august: 7,
      september: 8,
      october: 9,
      november: 10,
      december: 11,
    };
    return monthMap[monthName.toLowerCase()];
  };

  const updateYearlyTasksFixed = (
    matchingTasks: any[],
    referenceDate: Date,
    frequency: string,
    plannedMonth: string,
    startDate: number,
    endDate: number,
    targetPlannerId: number
  ) => {
    // Parse frequency (e.g., "1Y" -> 1 year)
    const yearInterval = parseInt(frequency.replace("Y", ""));
    const plannedMonthNum = getMonthNumber(plannedMonth);

    // Use reference date's year as the starting point
    const referenceYear = referenceDate.getFullYear();

    // Sort tasks by their current planned start date to maintain order
    matchingTasks.sort(
      (a, b) =>
        new Date(a.plannedStartDate).getTime() -
        new Date(b.plannedStartDate).getTime()
    );

    // Find the target task index in the sorted array
    const targetTaskIndex = matchingTasks.findIndex(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (targetTaskIndex === -1) {
      return matchingTasks;
    }

    let isValid = true;

    // Update only tasks from target index onwards
    matchingTasks.forEach((task: any, index: number) => {
      // Skip tasks before the target task
      if (index < targetTaskIndex) {
        return;
      }

      // Calculate target year for this task
      const taskPosition = index - targetTaskIndex;
      const yearsFromTarget = taskPosition * yearInterval;
      const targetYear = referenceYear + yearsFromTarget;

      // Create start date (startDate of planned month in target year)
      let taskStartDate = new Date(targetYear, plannedMonthNum, startDate);

      // Create end date (endDate of planned month in target year)
      let taskEndDate = new Date(targetYear, plannedMonthNum, endDate);

      // Handle month overflow (e.g., asking for day 31 in February)
      const daysInTargetMonth = new Date(
        targetYear,
        plannedMonthNum + 1,
        0
      ).getDate();

      if (endDate == parseInt(MONTH_END_OPTION.value)) {
        taskEndDate = new Date(targetYear, plannedMonthNum, daysInTargetMonth);
      }
      if (taskStartDate > taskEndDate) {
        taskStartDate = taskEndDate;
      }

      // Format dates to ISO string format
      const formattedStartDate = `${taskStartDate.getFullYear()}-${String(
        taskStartDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskStartDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;
      const formattedEndDate = `${taskEndDate.getFullYear()}-${String(
        taskEndDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskEndDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;

      // Update the task dates
      task.start_date = new Date(formattedStartDate);
      task.end_date = new Date(formattedEndDate);

      if(!isTaskDateValid(task,datesOffset)){
        isValid = false;
        return false;
      }
    });

    if(!isValid){
      return false;
    }

    // Return only the updated tasks (from target index onwards)
    const updatedTasks = matchingTasks.slice(targetTaskIndex);
    return updatedTasks;
  };

  const updateYearlyTasksDynamic = (
    matchingTasks: any[],
    referenceDate: Date,
    frequency: string,
    plannedMonth: string,
    startOccurrence: number,
    startDay: string,
    endOccurrence: number,
    endDay: string,
    targetPlannerId: number
  ) => {
    // Parse frequency (e.g., "1Y" -> 1 year)
    const yearInterval = parseInt(frequency.replace("Y", ""));
    const plannedMonthNum = getMonthNumber(plannedMonth);

    // Day of week mapping
    const dayMap: { [key: string]: number } = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
    };

    const startDayNum = dayMap[startDay.toLowerCase()];
    const endDayNum = dayMap[endDay.toLowerCase()];

    // Use reference date's year as the starting point
    const referenceYear = referenceDate.getFullYear();

    // Sort tasks by their current planned start date to maintain order
    matchingTasks.sort(
      (a, b) =>
        new Date(a.plannedStartDate).getTime() -
        new Date(b.plannedStartDate).getTime()
    );

    // Find the target task index in the sorted array
    const targetTaskIndex = matchingTasks.findIndex(
      (task: any) => task.plannerId === targetPlannerId
    );

    if (targetTaskIndex === -1) {
      return matchingTasks;
    }

    let isValid = true;

    // Update only tasks from target index onwards
    matchingTasks.forEach((task: any, index: number) => {
      // Skip tasks before the target task
      if (index < targetTaskIndex) {
        return;
      }

      // Calculate target year for this task
      const taskPosition = index - targetTaskIndex;
      const yearsFromTarget = taskPosition * yearInterval;
      const targetYear = referenceYear + yearsFromTarget;

      // Find the start date (Nth occurrence of start day in planned month of target year)
      const taskStartDate = findNthWeekdayInMonth(
        targetYear,
        plannedMonthNum,
        startDayNum,
        startOccurrence
      );

      // Find the end date (Nth occurrence of end day in planned month of target year)
      const taskEndDate = findNthWeekdayInMonth(
        targetYear,
        plannedMonthNum,
        endDayNum,
        endOccurrence
      );

      // Handle edge cases
      if (!taskStartDate) {
        return;
      }

      if (!taskEndDate) {
        return;
      }

      // Format dates to ISO string format
      const formattedStartDate = `${taskStartDate.getFullYear()}-${String(
        taskStartDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskStartDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;
      const formattedEndDate = `${taskEndDate.getFullYear()}-${String(
        taskEndDate.getMonth() + 1
      ).padStart(2, "0")}-${String(taskEndDate.getDate()).padStart(
        2,
        "0"
      )}T00:00:00.000`;

      // Update the task dates
      task.start_date = new Date(formattedStartDate);
      task.end_date = new Date(formattedEndDate);

      if (!isTaskDateValid(task, datesOffset)) {
        isValid = false;
        return false;
      }
    });

    if (!isValid) {
      return false;
    }

    // Return only the updated tasks (from target index onwards)
    const updatedTasks = matchingTasks.slice(targetTaskIndex);
    return updatedTasks;
  };

  const onClean = async () => {
    try {
      const btnActionProps = {
        title: t("warning", { ns: ["planner"] }),
        message: t("cleanPlannerConfirmMessage", { ns: ["planner"] }),
        type: "cleanPlanner",
        isWarning: true,
        onConfirm: async () => {
          setShowButtonModal(false);
          handleFilter();
          setModifiedTasks([]);
          await cleanPlannerService(defaultSite?.defaultSiteID);
          // Trigger data refresh by calling fetchMaintenanceTasks
          await fetchAllData();
        },
        onCancel: () => {
          setShowButtonModal(false);
        },
      };
      setButtonProps(btnActionProps);
      setShowButtonModal(true);
    } catch (error) {
      setShowButtonModal(false);
    }
  };

  const onPlanAhead = async () => {
    try {
      async function planAhead() {
        setModifiedTasks([]);
        const currentUrl = window.location.href;
        const timeoutForToast = setTimeout(() => {
          showToast(t("planAheadStarted", { ns: ["planner"] }), SUCCESS);
        }, 3000);
        await planAheadService(defaultSite?.defaultSiteID).then((_res) => {
          clearTimeout(timeoutForToast);
          if (window.location.href === currentUrl) {
            setModifiedTasks([]);
            fetchAllData();
          }
        });
      }
      if (modifiedTasks?.length) {
        const btnActionProps = {
          title: t("confirmation", { ns: ["planner"] }),
          message: t("planAheadConfirmMessage", { ns: ["planner"] }),
          type: "planAhead",
          isWarning: false,
          onConfirm: async () => {
            setShowButtonModal(false);
            planAhead();
          },
          onCancel: () => {
            setShowButtonModal(false);
          },
        };
        setButtonProps(btnActionProps);
        setShowButtonModal(true);
      } else {
        planAhead();
      }
    } catch (error) {
      setShowButtonModal(false);
      console.error("Error in plan ahead:", error);
    }
  };

  const onGenerate = async () => {
    try {
      async function generate() {
        const currentUrl = window.location.href;
        const timeoutForToast = setTimeout(() => {
          showToast(t("ticketGenerationStarted", { ns: ["planner"] }), SUCCESS);
        }, 3000);
        await generatePlanService(defaultSite?.defaultSiteID).then((_res) => {
          clearTimeout(timeoutForToast);
          if (window.location.href === currentUrl) {
            setModifiedTasks([]);
            fetchAllData();
          }
        });
      }
      if (modifiedTasks?.length) {
        const btnActionProps = {
          title: t("confirmation", { ns: ["planner"] }),
          message: t("generateTicketsConfirmMessage", { ns: ["planner"] }),
          type: "generate",
          isWarning: false,
          onConfirm: async () => {
            setShowButtonModal(false);
            generate();
          },
          onCancel: () => {
            setShowButtonModal(false);
          },
        };
        setButtonProps(btnActionProps);
        setShowButtonModal(true);
      } else {
        generate();
      }
    } catch (error) {
      setShowButtonModal(false);
      console.error("Error generating plan:", error);
    }
  };

  const onUpdateAllHistoryDrawerTask = async () => {
    try {
      const generatePlannerApprovalTickets = async (modifiedTasks: any[]) => {
        const modifiedTasksWithNoChangeInDate: any[] = [];
        for (const task of modifiedTasks) {
          if (
            task.status !== task?.originalData?.status ||
            task.statusId !== task?.originalData?.statusId ||
            task.comment !== task?.originalData?.comment
          ) {
            modifiedTasksWithNoChangeInDate.push({
              ...task,
              currentStartDate: task.originalStartDate,
              currentEndDate: task.originalEndDate,
            });
          } else if (
            task.currentStartDate.getTime() !==
              task.originalStartDate.getTime() ||
            task.currentEndDate.getTime() !== task.originalEndDate.getTime()
          ) {
            const taskName = [formatFrequency(task?.frequency), task?.assetName]
              .filter(Boolean)
              .join(" | ");

            const payload = {
              title: taskName,
              workflowName: PLANNER_APPROVAL,
              siteId: defaultSite?.defaultSiteID,
              formVariables: [
                {
                  formVariableName: "ProposedStartDate",
                  variableValue: getFormattedDateTime({
                    date: task.currentStartDate,
                    considerUTC: true,
                    dontLocalise: true,
                    format: "YYYY-MM-DD",
                  }),
                },
                {
                  formVariableName: "ProposedEndDate",
                  variableValue: getFormattedDateTime({
                    date: task.currentEndDate,
                    considerUTC: true,
                    dontLocalise: true,
                    format: "YYYY-MM-DD",
                  }),
                },
                {
                  formVariableName: "PlannedStartDate",
                  variableValue: getFormattedDateTime({
                    date: task.originalStartDate,
                    considerUTC: true,
                    dontLocalise: true,
                    format: "YYYY-MM-DD",
                  }),
                },
                {
                  formVariableName: "PlannedEndDate",
                  variableValue: getFormattedDateTime({
                    date: task.originalEndDate,
                    considerUTC: true,
                    dontLocalise: true,
                    format: "YYYY-MM-DD",
                  }),
                },
                {
                  formVariableName: "Asset",
                  variableValue: task?.assetName,
                },
                {
                  formVariableName: "AssetType",
                  variableValue: task?.assetType,
                },
                {
                  formVariableName: "Frequency",
                  variableValue: task?.frequency,
                },
                {
                  formVariableName: "Task",
                  variableValue: taskName,
                },
                {
                  formVariableName: "TaskId",
                  variableValue: task?.plannerId.toString(),
                },
              ],
            };
            plannerApprovalTicketCreation(payload);
          }
        }
        if (modifiedTasksWithNoChangeInDate.length > 0) {
          await onUpdateAll(modifiedTasksWithNoChangeInDate);
        } else {
          fetchAllData();
        }
        setModifiedTasks([]);
        setShowHistoryDrawer(false);
      };

      if (
        isUserEngineer &&
        modifiedTasks.some(
          (task) =>
            task.currentStartDate.getTime() !==
              task.originalStartDate.getTime() ||
            task.currentEndDate.getTime() !== task.originalEndDate.getTime()
        )
      ) {
        const btnActionProps = {
          title: t("plannerApprovalRequest", { ns: ["planner"] }),
          message: t("sendPlannerForApproval", { ns: ["planner"] }),
          type: "plannerApprovalConfirmation",
          isWarning: false,
          onConfirm: async () => {
            setShowButtonModal(false);
            await generatePlannerApprovalTickets(modifiedTasks);
          },
          onCancel: () => {
            setShowButtonModal(false);
          },
        };
        setButtonProps(btnActionProps);
        setShowButtonModal(true);
      } else {
        await onUpdateAll(modifiedTasks);
        setModifiedTasks([]);
        setShowHistoryDrawer(false);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Transform modifiedTasks to history drawer format
  const transformToHistoryFormat = (modifiedTasks: any[]) => {
    return modifiedTasks.map((task) => ({
      id: task.plannerId,
      plannedStartDate: new Date(task.currentStartDate + "Z")
        .toISOString()
        .split("T")[0],
      plannedEndDate: new Date(task.currentEndDate + "Z")
        .toISOString()
        .split("T")[0],
      forecastStartDate: new Date(task.originalStartDate + "Z")
        .toISOString()
        .split("T")[0],
      forecastEndDate: new Date(task.originalEndDate + "Z")
        .toISOString()
        .split("T")[0],
      name: task.assetName,
      frequency: task.frequency,
      statusId: task?.statusId,
      status: task?.status,
      comment: task?.comment,
      isSynced: task?.isSynced ?? true,
    }));
  };

  const onUpdateAll = async (modifiedTasks: any[]) => {
    try {
      // Transform modifiedTasks to BatchUpdatePayload format
      const today = new Date();
      const formattedDate = `${today.getFullYear()}-${String(
        today.getMonth() + 1
      ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

      const batchPayload = {
        details: modifiedTasks.map((task) => ({
          id: task.plannerId,
          plannedStartDate: new Date(task.currentStartDate + "Z")
            .toISOString()
            .split("T")[0],
          plannedEndDate: new Date(task.currentEndDate + "Z")
            .toISOString()
            .split("T")[0],
          statusId: task?.statusId, // Default or get from actual task
          comment: task?.comment,
        })),
        modifiedBy: username,
        modifiedOn: formattedDate,
      };

      await updateAllTasksService(batchPayload);
      // Trigger data refresh after successful update
      await fetchAllData();
    } catch (error) {
      console.error("Error updating all tasks:", error);
      throw error;
    }
  };

  const isFreezeDate = (date: Date | string) => {
    date = new Date(date + "Z");

    return freezeDates.find((freezeDate: any) => {
      const freezeStart = new Date(freezeDate.startDate);
      const freezeEnd = new Date(freezeDate.endDate);

      return date >= freezeStart && date <= freezeEnd;
    });
  };

  const handleTicketIdClick = (
    task: any,
    siteName: string = defaultSite?.defaultSite
  ) => {
    if (!task || !siteName) {
      return;
    }
  
    redirectToTicketDetails(task?.ticketId, siteName, task?.isV2Ticket ?? false);
  };

  // Add filtering logic function after your helper functions
  const filterGanttData = useCallback((data: any, filters: any) => {
    if (!data || !data.data) return data;

    // Check if any filters are applied
    const hasBasicFilters =
      filters?.assetName?.trim() ||
      filters?.taskType?.trim() ||
      filters?.assetType?.trim() ||
      filters?.frequency?.length ||
      filters?.status?.length;

    const hasBusinessCriticalFilter =
      filters?.businessCriticalCritical || filters?.businessCriticalNonCritical;

    const hasStatutoryFilter =
      filters?.statutoryStatutory || filters?.statutoryNonStatutory;

    const hasStartDateFilter =
      (filters?.plannedStartDateFrom && filters?.plannedStartDateFrom !== "") ||
      (filters?.plannedStartDateTo && filters?.plannedStartDateTo !== "");

    const hasEndDateFilter =
      (filters?.plannedEndDateFrom && filters?.plannedEndDateFrom !== "") ||
      (filters?.plannedEndDateTo && filters?.plannedEndDateTo !== "");

    const hasIsSystemScheduled = filters?.systemScheduled;

    const hasAnyFilters =
      hasBasicFilters ||
      hasBusinessCriticalFilter ||
      hasStatutoryFilter ||
      hasStartDateFilter ||
      hasEndDateFilter ||
      hasIsSystemScheduled;

    if (!hasAnyFilters) return data;

    // Helper function to normalize dates for comparison
    const createFromDate = (dateStr: string): Date => {
      const date = new Date(dateStr);
      date.setHours(0, 0, 0, 0); // Start of day
      return date;
    };

    const createToDate = (dateStr: string): Date => {
      const date = new Date(dateStr);
      date.setHours(23, 59, 59, 999); // End of day
      return date;
    };

    // Prepare date filters if they exist
    let startDateFrom: Date | null = null;
    let startDateTo: Date | null = null;
    let endDateFrom: Date | null = null;
    let endDateTo: Date | null = null;

    if (hasStartDateFilter) {
      startDateFrom = createFromDate(filters?.plannedStartDateFrom);
      startDateTo = createToDate(filters?.plannedStartDateTo);
    }

    if (hasEndDateFilter) {
      endDateFrom = createFromDate(filters?.plannedEndDateFrom);
      endDateTo = createToDate(filters?.plannedEndDateTo);
    }

    // Simple child task filtering
    const childMatches = (task: any): boolean => {
      if (!task || task.parent === 0) return false; // Only process child tasks

      // Asset Name filter
      if (filters?.assetName.trim()) {
        const assetName = (task?.assetName || "").toLowerCase();
        if (!assetName?.includes(filters?.assetName.toLowerCase().trim())) {
          return false;
        }
      }

      // Asset Type filter
      if (filters?.assetType.trim()) {
        const assetType = (task?.assetType || "").toLowerCase();
        if (!assetType?.includes(filters?.assetType.toLowerCase().trim())) {
          return false;
        }
      }

      // Task Type filter
      if (filters?.taskType?.trim()) {
        if (task?.text !== filters?.taskType) {
          return false;
        }
      }

      // Frequency filter
      if (filters?.frequency?.length) {
        if (!filters?.frequency.includes(task?.frequency)) return false;
      }

      // Status filter
      if (filters?.status?.length) {
        if (filters?.status.includes(task?.statusId)) return false;
      }

      // Business Critical filter
      if (hasBusinessCriticalFilter) {
        const taskBusinessCritical = task?.business_critical || "";
        const isCritical = taskBusinessCritical === "Critical";
        const isNonCritical = taskBusinessCritical === "Non-Critical";

        // Check if task matches any selected business critical option
        const matchesCritical = filters?.businessCriticalCritical && isCritical;
        const matchesNonCritical =
          filters?.businessCriticalNonCritical && isNonCritical;

        if (!matchesCritical && !matchesNonCritical) {
          return false;
        }
      }

      // is System Scheduled filter
      if (hasIsSystemScheduled) {
        const taskIsSystemScheduled = task?.systemScheduled ?? true;
        const systemScheduled = taskIsSystemScheduled;

        // Check if task matches any selected business critical option
        const matchesSystemScheduled =
          filters?.systemScheduled && systemScheduled;

        if (!matchesSystemScheduled) {
          return false;
        }
      }

      // Statutory filter
      if (hasStatutoryFilter) {
        const taskStatutory = task?.statutory || "";
        const isStatutory = taskStatutory === "Statutory";
        const isNonStatutory = taskStatutory === "Non-Statutory";

        // Check if task matches any selected statutory option
        const matchesStatutory = filters?.statutoryStatutory && isStatutory;
        const matchesNonStatutory =
          filters?.statutoryNonStatutory && isNonStatutory;

        if (!matchesStatutory && !matchesNonStatutory) {
          return false;
        }
      }

      // Date filters with OR logic
      if (hasStartDateFilter || hasEndDateFilter) {
        let matchesStartDateFilter = true;
        let matchesEndDateFilter = true;

        // Check start date filter
        if (hasStartDateFilter && task?.start_date) {
          const taskStartDate = new Date(task?.start_date);
          taskStartDate.setHours(0, 0, 0, 0); // Normalize to start of day

          let startDateMatches = true;

          if (filters?.plannedStartDateFrom && filters?.plannedStartDateTo) {
            // Both from and to provided - task start must be within range
            startDateMatches =
              taskStartDate >= startDateFrom! && taskStartDate <= startDateTo!;
          } else if (filters?.plannedStartDateFrom) {
            // Only from provided - task start must be >= from
            startDateMatches = taskStartDate >= startDateFrom!;
          } else if (filters?.plannedStartDateTo) {
            // Only to provided - task start must be <= to
            startDateMatches = taskStartDate <= startDateTo!;
          }

          matchesStartDateFilter = startDateMatches;
        } else if (hasStartDateFilter) {
          // Start date filter applied but task has no start date
          matchesStartDateFilter = false;
        }

        // Check end date filter
        if (hasEndDateFilter && task?.end_date) {
          const taskEndDate = new Date(task?.end_date);
          taskEndDate.setHours(0, 0, 0, 0); // Normalize to start of day

          let endDateMatches = true;

          if (filters?.plannedEndDateFrom && filters?.plannedEndDateTo) {
            // Both from and to provided - task end must be within range
            endDateMatches =
              taskEndDate >= endDateFrom! && taskEndDate <= endDateTo!;
          } else if (filters?.plannedEndDateFrom) {
            // Only from provided - task end must be >= from
            endDateMatches = taskEndDate >= endDateFrom!;
          } else if (filters?.plannedEndDateTo) {
            // Only to provided - task end must be <= to
            endDateMatches = taskEndDate <= endDateTo!;
          }

          matchesEndDateFilter = endDateMatches;
        } else if (hasEndDateFilter) {
          // End date filter applied but task has no end date
          matchesEndDateFilter = false;
        }

        // AND logic between start and end date filters
        if (hasStartDateFilter && hasEndDateFilter) {
          if (!matchesStartDateFilter || !matchesEndDateFilter) {
            return false;
          }
        } else if (hasStartDateFilter && !matchesStartDateFilter) {
          return false;
        } else if (hasEndDateFilter && !matchesEndDateFilter) {
          return false;
        }
      }

      return true;
    };

    // Find all matching child tasks
    const matchingChildren = data?.data?.filter((task: any) =>
      childMatches(task)
    );

    // Find all parent tasks that have matching children
    const parentIds = new Set(
      matchingChildren.map((child: any) => child?.parent)
    );
    // Get the immediate parents (middle-level features)
    const immediateParents = data?.data?.filter((task: any) =>
      parentIds.has(task.id)
    );

    // Get the top-level parents of those immediate parents
    const topLevelParentIds = new Set(
      immediateParents.map((parent: any) => parent?.parent)
    );
    const topLevelParents = data?.data?.filter(
      (task: any) => task?.parent === 0 && topLevelParentIds.has(task?.id)
    );

    for (const task of immediateParents) {
      if (!task || task?.parent === 0) continue;

      var childrenList = matchingChildren.filter(
        (child: any) => child.parent === task.id
      );
      childrenList.sort(
        (a: any, b: any) => b.standardFrequencyId - a.standardFrequencyId
      );
      for (const child of childrenList) {
        child.overlappedTasks = findOverlappingTasksList(child, childrenList);
      }
    }

    // Combine ALL levels: top-level parents + immediate parents + children
    const result = [
      ...topLevelParents,
      ...immediateParents,
      ...matchingChildren,
    ];

    return {
      ...data,
      data: result,
    };
  }, []);

  const filterGanttDataForColumnFilters = useCallback(
    (data: any, columnFilters: any) => {
      if (!data || !data.data) return data;

      const evaluateCondition = (
        fieldValue: any,
        condition: any,
        value: any
      ) => {
        if (!fieldValue || !condition || condition === "All" || value === "All")
          return true;
        fieldValue = fieldValue.trim().toLowerCase();
        value = value.trim().toLowerCase();

        switch (condition) {
          case "Is equal to":
            return fieldValue === value;
          case "Is not equal to":
            return fieldValue !== value;
          case "Contains":
            return fieldValue && fieldValue.includes(value);
          case "Does not contain":
            return fieldValue && !fieldValue.includes(value);
          case "Is greater than":
            return parseFloat(fieldValue) > parseFloat(value);
          case "Is less than":
            return parseFloat(fieldValue) < parseFloat(value);
          case "Is empty":
            return fieldValue === "";
          case "Is not empty":
            return fieldValue !== "";
          case "Critical":
          case "Statutory":
          case "Non-Critical":
          case "Non-Statutory":
            return fieldValue === value;
          default:
            return false;
        }
      };

      // Simple child task filtering
      const childMatches = (task: any): boolean => {
        if (!task || task.parent === 0) return false; // Only process child tasks

        for (let field in columnFilters) {
          if (columnFilters.hasOwnProperty(field)) {
            const { condition, value } = columnFilters[field];

            let fieldValue = task[field];

            if (!evaluateCondition(fieldValue, condition, value)) {
              return false;
            }
          }
        }
        return true;
      };

      // Find all matching child tasks
      const matchingChildren = data?.data?.filter((task: any) =>
        childMatches(task)
      );

      // Find all parent tasks that have matching children
      const parentIds = new Set(
        matchingChildren.map((child: any) => child?.parent)
      );
      // Get the immediate parents (middle-level features)
      const immediateParents = data?.data?.filter((task: any) =>
        parentIds.has(task.id)
      );

      // Get the top-level parents of those immediate parents
      const topLevelParentIds = new Set(
        immediateParents.map((parent: any) => parent?.parent)
      );
      const topLevelParents = data?.data?.filter(
        (task: any) => task?.parent === 0 && topLevelParentIds.has(task?.id)
      );

      for (const task of immediateParents) {
        if (!task || task?.parent === 0) continue;

        var childrenList = matchingChildren.filter(
          (child: any) => child.parent === task.id
        );
        childrenList.sort(
          (a: any, b: any) => b.standardFrequencyId - a.standardFrequencyId
        );
        for (const child of childrenList) {
          child.overlappedTasks = findOverlappingTasksList(child, childrenList);
        }
      }

      // Combine ALL levels: top-level parents + immediate parents + children
      const result = [
        ...topLevelParents,
        ...immediateParents,
        ...matchingChildren,
      ];

      return {
        ...data,
        data: result,
      };
    },
    []
  );

  // Add filter handler functions
  const handleFilter = (filters: IAdvanceFilter = ADVANCED_FILTER) => {
    setActiveFilters(filters);
    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      name: TYPE_FOR_FILTER,
      filterJson: JSON.stringify(filters),
    };
    saveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        if (filters != ADVANCED_FILTER)
          showToast(t("filterSaved", { ns: ["maintenanceTasks"] }), SUCCESS);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
  };

  const findOverlappingTasksList = (
    task1: any,
    taskArray: any[]
  ): { list: string[]; isSynced: boolean } => {
    const task1Start = new Date(task1.start_date);
    const task1End = new Date(task1.end_date);

    const overlappingTaskIds: string[] = [];
    let isSynced: boolean = true;

    for (let i = 0; i < taskArray.length; i++) {
      const task = taskArray[i];
      const taskStart = new Date(task.start_date);
      const taskEnd = new Date(task.end_date);
      if (
        (taskStart >= task1Start && taskStart <= task1End) ||
        (taskEnd >= task1Start && taskEnd <= task1End) ||
        (task1Start >= taskStart && task1Start <= taskEnd) ||
        (task1End >= taskStart && task1End <= taskEnd)
      ) {
        overlappingTaskIds.push(task.id);
        if (
          (taskStart >= task1Start &&
            taskEnd <= task1End &&
            task.standardFrequencyId <= task1.standardFrequencyId) ||
          (task1Start >= taskStart &&
            task1End <= taskEnd &&
            task1.standardFrequencyId <= task.standardFrequencyId)
        ) {
          continue;
        } else {
          isSynced =
            isSynced &&
            (task.standardFrequencyId < 4 || task1.standardFrequencyId < 4); // dont check synced or unsynced for daily, weekly and biweekly tasks
        }
      }
    }

    return { list: overlappingTaskIds, isSynced: isSynced };
  };

  const removeTimeZone = (date: string | Date): Date => {
    return new Date(new Date(date).toISOString().replace("Z", ""));
  };

  return {
    breadcrumbs,
    bgColor,
    maintenanceTasks,
    ganttData,
    statusList,
    siteLocale,
    loading,
    error,
    freezeDates,
    showButtonModal,
    buttonProps,
    exportConfig,
    activeFilters,
    expandedTasks,
    isExpanded,
    modifiedTasks,
    datesOffset,
    userPlannerPermission,
    setModifiedTasks,
    formatDate,
    setIsExpanded,
    filterGanttData,
    filterGanttDataForColumnFilters,
    showHistoryDrawer,
    setShowHistoryDrawer,
    onUpdateAllHistoryDrawerTask,
    handleFilter,
    handleTicketIdClick,
    exportGanttData,
    updateTaskDates,
    onClean,
    onPlanAhead,
    onGenerate,
    onUpdateAll,
    transformToHistoryFormat,
    isFreezeDate,
    findOverlappingTasksList,
    removeTimeZone,
    hasPlannerPermission,
  };
};
export default PlannerHandler;
