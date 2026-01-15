/**
 * Unified Task Validation Helper for both calendar controls and drag/drop operations
 * Used by: TaskDrawerHandler.ts, Planner.tsx, RepeatHandler.ts
 */

import { toast } from "react-toastify";
import { FixedDayOption, WeekNumber } from "../models/TaskDrawerModel";
import { getDate } from "../../../core/utilities/Misc";
import { gantt } from "@dhx/gantt";

// Helper function to add days to a date
export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Helper function to subtract months from a date
export const subtractMonths = (date: Date, months: number): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() - months);
  return result;
};

// Helper function to subtract years from a date
export const subtractYears = (date: Date, years: number): Date => {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() - years);
  result.setMonth(result.getMonth() + 1);
  return result;
};

/**
 * Calculate which week of the month a date falls in (1-4)
 * @param date The date to calculate week for
 * @returns Week number (1-4)
 */
export const calculateWeekOfMonth = (date: Date): number => {
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const dayOfMonth = date.getDate();
  const firstWeekDay = firstDayOfMonth.getDay(); // 0 = Sunday, 1 = Monday, etc.

  // Calculate which week this date falls in
  // Add the first week offset to account for partial first week
  const weekNumber = Math.ceil((dayOfMonth + firstWeekDay) / 7);

  // Ensure we return a value between 1-4
  return Math.min(weekNumber, 4);
};

/**
 * Get day name from date
 * @param date The date to get day name from
 * @returns Day name (e.g., "Monday", "Tuesday")
 */
export const getDayNameFromDate = (date: Date): string => {
  return date.toLocaleDateString("en-US", { weekday: "long" });
};

/**
 * Get valid end week options based on start week selection
 * @param startWeek The selected start week (1-4)
 * @returns Array of valid end week options
 */
export const getValidEndWeeks = (startWeek: number): WeekNumber[] => {
  const allWeeks: WeekNumber[] = [
    { label: "1st", value: 1 },
    { label: "2nd", value: 2 },
    { label: "3rd", value: 3 },
    { label: "4th", value: 4 },
  ];

  // End week must be >= start week
  return allWeeks.filter((week) => week.value >= startWeek);
};

/**
 * Calculate dynamic repeat values from task dates
 * @param startDate Task start date
 * @param endDate Task end date
 * @returns Object with calculated week/day values
 */
export const calculateDynamicValuesFromDates = (
  startDate: Date,
  endDate: Date
): {
  startWeek: number;
  startDay: string;
  endWeek: number;
  endDay: string;
} => {
  return {
    startWeek: calculateWeekOfMonth(startDate),
    startDay: getDayNameFromDate(startDate),
    endWeek: calculateWeekOfMonth(endDate),
    endDay: getDayNameFromDate(endDate),
  };
};

/**
 * Get date limits for task start date based on frequency
 * Consolidated version from both TaskDrawerHandler and original TaskValidationHelper
 * @param frequency Task frequency (e.g., "1W", "2W", "1M")
 * @param forecastStart Forecast start date
 * @param forecastEnd Forecast end date
 * @param task Task object with potential next task info (for 2W special logic)
 * @returns Object with minDate and maxDate for start date validation
 */
export const getTaskDateLimits = (
  frequency: string,
  forecastStart: Date | string,
  forecastEnd: Date | string,
  datesOffset: any[],
  task: any
): { minDate: Date; maxDate: Date } => {
  if (!frequency || !forecastStart || !forecastEnd) {
    return {
      minDate: new Date(),
      maxDate: new Date(),
    };
  }

  let siblingTasks: any[] = [];
  gantt.getSiblings(task.id).forEach((sibTask) => {
    siblingTasks.push(gantt.getTask(sibTask));
  });

  const offsetDateBy =
    (datesOffset.find((d: any) => d.frequency === task?.frequency)?.days ?? 0) +
    1;
  let prevTask = null;
  let nextTask = null;

  let closestLeftDiff = Infinity;
  let closestRightDiff = Infinity;
  for (var sibTask of siblingTasks) {
    const sibStart = sibTask.start_date.getTime();
    const sibEnd = sibTask.end_date.getTime();
    const taskStart = task.start_date.getTime();
    const taskEnd = task.end_date.getTime();

    if (task.frequency === sibTask.frequency) {
      //prevTask should be the task immediatly left of task and nextTask should be immedialty right of task
      if (sibEnd <= taskStart) {
        const diff = taskStart - sibEnd;
        if (diff < closestLeftDiff) {
          closestLeftDiff = diff;
          prevTask = sibTask;
        }
      }
      if (sibStart >= taskEnd) {
        const diff = sibStart - taskEnd;
        if (diff < closestRightDiff) {
          closestRightDiff = diff;
          nextTask = sibTask;
        }
      }
    }
  }

  const start = new Date(forecastStart);
  const end = new Date(forecastEnd);

  // Set proper time components
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);

  // Determine task type and frequency value
  const isWeeklyTask = frequency.endsWith("W");
  const isMonthlyTask = frequency.endsWith("M");
  const isYearlyTask = frequency.endsWith("Y");

  let startDateLimits = { minDate: start, maxDate: end };

  if (isWeeklyTask) {
    const weeks = parseInt(frequency.replace("W", ""));

    if (weeks === 1) {
      // 1W: forecastStart to forecastEnd
      startDateLimits = { minDate: start, maxDate: end };
    } else if (weeks === 2) {
      // Default 2W logic: forecastStart to forecastStart + 6 days
      startDateLimits = { minDate: start, maxDate: addDays(end, 7) };
    } else {
      // For other weekly frequencies
      startDateLimits = { minDate: start, maxDate: addDays(end, weeks * 7) };
    }
  }

  if (isMonthlyTask) {
    const months = parseInt(frequency.replace("M", ""));

    if (months === 1) {
      // 1M: forecastStart to forecastEnd
      startDateLimits = { minDate: start, maxDate: end };
    } else {
      // 3M, 4M, 6M: forecastEnd - X months to forecastEnd
      startDateLimits = {
        minDate: subtractMonths(start, months - 1),
        maxDate: end,
      };
    }
  }

  if (isYearlyTask) {
    const years = parseInt(frequency.replace("Y", ""));
    // 1Y, 2Y: forecastEnd - X years to forecastEnd
    startDateLimits = {
      minDate: subtractYears(start, years),
      maxDate: end,
    };
  }

  if (offsetDateBy) {
    //offseting days
    if (prevTask) {
      startDateLimits.minDate =
        startDateLimits.minDate.getTime() >
        addDays(prevTask.end_date, offsetDateBy).getTime()
        ? startDateLimits.minDate
        : addDays(prevTask.end_date, offsetDateBy);
      }
      if (nextTask) {
        startDateLimits.maxDate =
        startDateLimits.maxDate.getTime() <
        addDays(nextTask.start_date, -1 * offsetDateBy).getTime()
        ? startDateLimits.maxDate
          : addDays(nextTask.start_date, -1 * offsetDateBy);
    }
  }
  
  // Set proper time components
  startDateLimits.minDate.setHours(0, 0, 0, 0);
  startDateLimits.maxDate.setHours(23, 59, 59, 999);

  // Fallback: if frequency is not recognized, return forecast period
  return startDateLimits;
};

/**
 * Get maximum end date for task
 * Consolidated version from both files
 * @param frequency Task frequency
 * @param forecastEndDate Forecast end date
 * @param task Task object with potential next task info (for 2W special logic)
 * @returns Maximum allowed end date
 */
export const getMaxEndDate = (
  frequency: string,
  forecastEndDate: Date | string,
  task?: any
): Date => {
  if (!frequency || !forecastEndDate) {
    return new Date();
  }

  const end = new Date(forecastEndDate);

  // For 1W tasks: end date cannot exceed forecast end date
  if (frequency === "1W") {
    return end;
  }

  // Special logic for 2W tasks
  if (frequency === "2W") {
    if (task?.hasNextTask && task?.nextTaskStart) {
      // Has next task: max end date is day before next task starts
      const maxEndDate = new Date(task.nextTaskStart);
      maxEndDate.setDate(maxEndDate.getDate() - 1);
      return maxEndDate;
    } else if (task?.isLastTask && task?.fallbackMaxDate) {
      // Last task: use fallback max date
      return new Date(task.fallbackMaxDate);
    } else {
      // Default 2W logic: can extend 6 days beyond forecast end date
      return addDays(end, 7);
    }
  }

  // For all other tasks: max date is forecast end date
  return end;
};

/**
 * Check if task is at its original position
 * @param task Task object with originalPosition data
 * @returns True if task is at original position
 */
export const isTaskAtOriginalPosition = (task: any): boolean => {
  if (!task.originalPosition || !task.start_date || !task.end_date) {
    return false;
  }

  // Create date objects for comparison
  const currentStart = new Date(task.start_date);
  const currentEnd = new Date(task.end_date);
  const originalStart = new Date(task.originalPosition.start_date);
  const originalEnd = new Date(task.originalPosition.end_date);

  // Apply the SAME time components as the system uses
  // Start dates: set to beginning of day (00:00:00:000)
  currentStart.setHours(0, 0, 0, 0);
  originalStart.setHours(0, 0, 0, 0);

  // End dates: set to end of day (23:59:59:999)
  currentEnd.setHours(23, 59, 59, 999);
  originalEnd.setHours(23, 59, 59, 999);

  const isAtOriginal =
    currentStart.getTime() === originalStart.getTime() &&
    currentEnd.getTime() === originalEnd.getTime();

  return isAtOriginal;
};

/**
 * Validate if a date range is allowed for a task
 * Enhanced version that combines start and end date validation
 * @param startDate Proposed start date
 * @param endDate Proposed end date
 * @param frequency Task frequency
 * @param forecastStart Forecast start date
 * @param forecastEnd Forecast end date
 * @param task Task object with additional info
 * @param isResize Whether this is a resize operation (vs move)
 * @returns Validation result with success flag and error message
 */
export const validateTaskDateRange = (
  startDate: Date,
  endDate: Date,
  frequency: string,
  forecastStart: Date | string,
  forecastEnd: Date | string,
  task?: any,
  isResize: boolean = false
): { isValid: boolean; errorMessage?: string } => {
  // First check if task is at original position - always allow this
  if (task && isTaskAtOriginalPosition(task)) {
    return { isValid: true };
  }

  // Get allowed limits
  const limits = getTaskDateLimits(
    frequency,
    forecastStart,
    forecastEnd,
    [],
    task
  );
  const maxEndDate = getMaxEndDate(frequency, forecastEnd, task);

  // Normalize dates for comparison (remove time components)
  const normalizeForComparison = (date: Date): Date => {
    const normalized = new Date(date);
    normalized.setHours(0, 0, 0, 0);
    return normalized;
  };

  const taskStart = normalizeForComparison(startDate);
  const taskEnd = normalizeForComparison(endDate);
  const limitStart = normalizeForComparison(limits.minDate);
  const limitEnd = normalizeForComparison(limits.maxDate);
  const maxEnd = normalizeForComparison(maxEndDate);

  // Special handling for 1M tasks with resize flag
  if (frequency === "1M" && isResize) {
    // For 1M resize operations, allow start date from 1st of forecast month
    const forecastStartMonth = new Date(forecastStart);
    const monthStart = new Date(
      forecastStartMonth.getFullYear(),
      forecastStartMonth.getMonth(),
      1
    );

    if (taskStart < normalizeForComparison(monthStart) || taskEnd > limitEnd) {
      return {
        isValid: false,
        errorMessage: `1M task dates must be within ${getDate(
          monthStart
        )} to ${getDate(limitEnd)}`,
      };
    }
    return { isValid: true };
  }

  // Standard validation for start date
  if (taskStart < limitStart || taskStart > limitEnd) {
    return {
      isValid: false,
      errorMessage: `Start date must be between ${getDate(
        limitStart
      )} and ${getDate(limitEnd)}`,
    };
  }

  // Standard validation for end date
  if (taskEnd < taskStart) {
    return {
      isValid: false,
      errorMessage: "End date cannot be before start date",
    };
  }

  if (taskEnd > maxEnd) {
    return {
      isValid: false,
      errorMessage: `End date cannot be after ${getDate(maxEnd)}`,
    };
  }

  return { isValid: true };
};

/**
 * Check if a task date change would create overlap with siblings
 * Enhanced version with frequency-based overlap logic
 * @param taskId Current task ID
 * @param newStartDate Proposed start date
 * @param newEndDate Proposed end date
 * @param frequency Task frequency
 * @param getSiblingTasks Function to get sibling tasks
 * @returns True if overlap detected
 */
export const checkTaskOverlapValidation = (
  taskId: string | number,
  newStartDate: Date,
  newEndDate: Date,
  frequency: string,
  getSiblingTasks: () => any[]
): boolean => {
  if (!frequency) return false;

  const siblings = getSiblingTasks();

  for (const sibling of siblings) {
    // Skip self
    if (sibling.id === taskId) continue;

    // KEY RULE: Only check overlap for SAME frequency
    // Different frequencies can overlap
    if (sibling.frequency !== frequency) continue;

    // Check for date overlap: (Start1 <= End2) AND (End1 >= Start2)
    if (sibling.start_date && sibling.end_date) {
      const siblingStart = new Date(sibling.start_date);
      const siblingEnd = new Date(sibling.end_date);

      if (newStartDate <= siblingEnd && newEndDate >= siblingStart) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Format validation error for user display
 * @param errorMessage Raw error message
 * @param task Task object for context
 * @returns User-friendly error message
 */
export const formatValidationError = (
  errorMessage: string,
  task?: any
): string => {
  // Add task context to error messages
  const taskInfo = task?.assetName ? ` for ${task.assetName}` : "";
  return `${errorMessage}${taskInfo}`;
};

/**
 * Get valid end day options based on start day selection
 * @param startDay The selected start day (1-31)
 * @param maxDaysInMonth Maximum days in the selected month (28-31)
 * @returns Array of valid end day options
 */
export const getValidEndDays = (
  startDay: number,
  maxDaysInMonth: number
): FixedDayOption[] => {
  const validDays: FixedDayOption[] = [];

  // End day must be >= start day and <= max days in month
  for (let day = startDay; day <= maxDaysInMonth; day++) {
    validDays.push({
      label: day.toString(),
      value: day.toString(),
    });
  }

  return validDays;
};

/**
 * Get number of days in a specific month and year
 * @param month Month name (e.g., "January", "February")
 * @param year Optional year for leap year calculation (defaults to current year)
 * @returns Number of days in the month
 */
export const getMonthDayCount = (month: string, year?: number): number => {
  const currentYear = year || new Date().getFullYear();
  const monthMap: Record<string, number> = {
    January: 0,
    February: 1,
    March: 2,
    April: 3,
    May: 4,
    June: 5,
    July: 6,
    August: 7,
    September: 8,
    October: 9,
    November: 10,
    December: 11,
  };

  const monthIndex = monthMap[month];
  if (monthIndex === undefined) return 31; // Default fallback

  // Create date object for the first day of the next month, then subtract 1 day
  return new Date(currentYear, monthIndex + 1, 0).getDate();
};

/**
 * Debug version of task validation with detailed console logging
 * @param task - The task object with all required properties
 * @returns boolean - true if task dates are valid, false otherwise
 */
export const isTaskDateValid = (task: any, datesOffset: any[]): boolean => {
  try {
    // Get allowed start date range
    let dateLimits = getTaskDateLimits(
      task.frequency,
      task.forecastStartDate,
      task.forecastEndDate,
      datesOffset,
      task
    );

    // Normalize dates for comparison (remove time components)
    const taskStart = new Date(task.start_date);
    taskStart.setHours(0, 0, 0, 0);

    const taskEnd = new Date(task.end_date);
    taskEnd.setHours(23, 59, 59, 999);

    const minStart = new Date(dateLimits.minDate);
    minStart.setHours(0, 0, 0, 0);

    const maxEnd = new Date(dateLimits.maxDate);
    maxEnd.setHours(23, 59, 59, 999);

    if (taskStart < minStart) {
      toast.error(`Start date cannot be before ${getDate(dateLimits.minDate)}`);
      return false;
    }

    // Check if end date is not before start date
    if (taskEnd < taskStart) {
      toast.error("End date cannot be before start date");
      return false;
    }

    // Check if end date is within maximum allowed limit
    if (taskEnd > maxEnd) {
      toast.error(`End date cannot be after ${getDate(maxEnd)}`);
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const hasAppliedFilters = (filters: any): boolean => {
  if (!filters) return false;

  return !(
    // Text inputs are empty
    (
      (!filters.assetName || filters.assetName.trim() === "") &&
      (!filters.assetType || filters.assetType.trim() === "") &&
      // Dropdowns are null or empty
      (!filters.taskType ||
        filters.taskType === null ||
        filters.taskType === "") &&
      (!filters.frequency ||
        filters.frequency === null ||
        filters.frequency.length === 0) &&
      (!filters.status ||
        filters.status === null ||
        filters.status.length === 0) &&
      // All checkboxes are false
      (filters.businessCriticalCritical ?? false) === false &&
      (filters.businessCriticalNonCritical ?? false) === false &&
      (filters.statutoryStatutory ?? false) === false &&
      (filters.statutoryNonStatutory ?? false) === false &&
      (filters?.systemScheduled ?? false) === false &&
      // All date pickers are null or empty
      (!filters.plannedStartDateFrom ||
        filters.plannedStartDateFrom === null ||
        filters.plannedStartDateFrom === "") &&
      (!filters.plannedStartDateTo ||
        filters.plannedStartDateTo === null ||
        filters.plannedStartDateTo === "") &&
      (!filters.plannedEndDateFrom ||
        filters.plannedEndDateFrom === null ||
        filters.plannedEndDateFrom === "") &&
      (!filters.plannedEndDateTo ||
        filters.plannedEndDateTo === null ||
        filters.plannedEndDateTo === "")
    )
  );
};
