import { useState, useEffect } from "react";
import {
  DayOption,
  FixedDayOption,
  FrequencyOption,
  RepeatSummary,
  WeekDay,
  WeekNumber,
} from "../models/TaskDrawerModel";
import { DAY_MAP, LAST_FIXED_REPEAT_DATE, MONTH_END_OPTION } from "../constants/PlannerConstants";
import {
  calculateWeekOfMonth,
  getDayNameFromDate,
  getValidEndWeeks,
  calculateDynamicValuesFromDates,
  getMonthDayCount,
  getValidEndDays,
} from "../utils/TaskValidationHelper";

const RepeatHandler = (task: any = "") => {
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  // Initialize repeatType based on task frequency, default to weekly
  const [repeatType, setRepeatType] = useState(() => {
    // Parse the frequency to determine type
    if (task?.frequency) {
      const frequencyMatch = task?.frequency.match(/^(\d+)([DWMQY])$/i);
      if (frequencyMatch) {
        const unit = frequencyMatch[2].toUpperCase();
        if (unit === "W") return "weekly";
        if (unit === "M") return "monthly";
        if (unit === "Y") return "yearly";
      }
    }
    return "weekly"; // Default fallback
  });

  const [repeatEvery, setRepeatEvery] = useState(2);
  const [selectedDays, setSelectedDays] = useState(["Mon", "Wed", "Fri"]);

  // Weekly state - Initialize with task dates
  const [plannedStartDay, setPlannedStartDay] = useState(() => {
    if (task?.start_date) {
      return new Date(task.start_date).toLocaleDateString("en-US", {
        weekday: "long",
      });
    }
    return "Monday";
  });

  const [plannedEndDay, setPlannedEndDay] = useState(() => {
    if (task?.end_date) {
      return new Date(task.end_date).toLocaleDateString("en-US", {
        weekday: "long",
      });
    }
    return "Friday";
  });

  // Monthly specific state - Initialize with calculated values from task dates
  const [scheduleMode, setScheduleMode] = useState("fixed"); // 'fixed' or 'dynamic'

  const [fixedStartDay, setFixedStartDay] = useState(() => {
    if (task?.start_date) {
      return new Date(task.start_date).getDate().toString();
    }
    return "1";
  });

  const [fixedEndDay, setFixedEndDay] = useState(() => {
    if (task?.end_date) {
      const day = new Date(task.end_date).getDate();
      return day <= LAST_FIXED_REPEAT_DATE ? day.toString() : MONTH_END_OPTION.value;
    }
    return "1";
  });

  // Dynamic weekly state - Initialize with calculated values
  const [dynamicStartWeek, setDynamicStartWeek] = useState(() => {
    if (task?.start_date) {
      return calculateWeekOfMonth(new Date(task.start_date));
    }
    return 1;
  });

  const [dynamicStartDay, setDynamicStartDay] = useState(() => {
    if (task?.start_date) {
      return getDayNameFromDate(new Date(task.start_date));
    }
    return "Monday";
  });

  const [dynamicEndWeek, setDynamicEndWeek] = useState(() => {
    if (task?.end_date) {
      return calculateWeekOfMonth(new Date(task.end_date));
    }
    return 1;
  });

  const [dynamicEndDay, setDynamicEndDay] = useState(() => {
    if (task?.end_date) {
      return getDayNameFromDate(new Date(task.end_date));
    }
    return "Friday";
  });

  // Yearly specific state
  const [plannedMonth, setPlannedMonth] = useState(() => {
    if (task?.start_date) {
      return new Date(task.start_date).toLocaleDateString("en-US", {
        month: "long",
      });
    }
    return "January";
  });

  const monthOptions = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Update repeatType whenever task frequency changes
  useEffect(() => {
    if (task?.frequency) {
      const frequencyMatch = task?.frequency.match(/^(\d+)([DWMQY])$/i);
      if (frequencyMatch) {
        const unit = frequencyMatch[2].toUpperCase();
        if (unit === "W") setRepeatType("weekly");
        else if (unit === "M") setRepeatType("monthly");
        else if (unit === "Y") setRepeatType("yearly");
      }
    }
  }, [task?.frequency]);

  // Auto-populate values when task changes
  useEffect(() => {
    if (task?.start_date && task?.end_date) {
      const startDate = new Date(task.start_date);
      const endDate = new Date(task.end_date);

      // Update weekly values
      setPlannedStartDay(getDayNameFromDate(startDate));
      setPlannedEndDay(getDayNameFromDate(endDate));

      // Update monthly fixed values
      setFixedStartDay(startDate.getDate().toString());
      setFixedEndDay(endDate.getDate() <= LAST_FIXED_REPEAT_DATE ? endDate.getDate().toString() : MONTH_END_OPTION.value);

      // Update monthly/yearly dynamic values
      const dynamicValues = calculateDynamicValuesFromDates(startDate, endDate);
      setDynamicStartWeek(dynamicValues.startWeek);
      setDynamicStartDay(dynamicValues.startDay);
      setDynamicEndWeek(dynamicValues.endWeek);
      setDynamicEndDay(dynamicValues.endDay);

      // Update yearly month
      setPlannedMonth(startDate.toLocaleDateString("en-US", { month: "long" }));
    }
  }, [task?.start_date, task?.end_date]);

  // Available options
  const daysOfWeek: DayOption[] = [
    { label: "Monday", value: "Monday" },
    { label: "Tuesday", value: "Tuesday" },
    { label: "Wednesday", value: "Wednesday" },
    { label: "Thursday", value: "Thursday" },
    { label: "Friday", value: "Friday" },
    { label: "Saturday", value: "Saturday" },
    { label: "Sunday", value: "Sunday" },
  ];

  const frequencyOptions: FrequencyOption[] = [
    { value: "weekly", name: "week" },
    { value: "monthly", name: "month" },
    { value: "yearly", name: "year" },
  ];

  const weekNumbers: WeekNumber[] = [
    { label: "1st", value: 1 },
    { label: "2nd", value: 2 },
    { label: "3rd", value: 3 },
    { label: "4th", value: 4 },
  ];

  const weekdays: WeekDay[] = [
    { label: "Monday", value: "Monday" },
    { label: "Tuesday", value: "Tuesday" },
    { label: "Wednesday", value: "Wednesday" },
    { label: "Thursday", value: "Thursday" },
    { label: "Friday", value: "Friday" },
    { label: "Saturday", value: "Saturday" },
    { label: "Sunday", value: "Sunday" },
  ];

  // Fixed day options (1-31)
  const fixedDayOptions = Array.from({ length: 31 }, (_, i) => ({
    label: (i + 1).toString(),
    value: (i + 1).toString(),
  }));

  // Weekly handlers
  const handleDayToggle = (day: string): void => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleStartDayChange = (day: string): void => {
    setPlannedStartDay(day);
  };

  const handleEndDayChange = (day: string): void => {
    setPlannedEndDay(day);
  };

  // Monthly handlers
  const handleScheduleModeChange = (mode: string): void => {
    setScheduleMode(mode);
  };

  const handleFixedStartDayChange = (day: string): void => {
    setFixedStartDay(day);
    // Validate and adjust end day if necessary
    const startDayNum = parseInt(day, 10);
    const endDayNum = parseInt(fixedEndDay, 10);

    // If end day is now less than start day, adjust it
    if (endDayNum < startDayNum) {
      setFixedEndDay(
        startDayNum > LAST_FIXED_REPEAT_DATE ? MONTH_END_OPTION.value : day
      ); // Set end day to same as start day
    }
  };

  const handleFixedEndDayChange = (day: string): void => {
    const dayNum = parseInt(day, 10);
    const startDayNum = parseInt(fixedStartDay, 10);

    // Only allow if it's >= start day
    if (dayNum >= startDayNum) {
      setFixedEndDay(
        dayNum > LAST_FIXED_REPEAT_DATE
          ? MONTH_END_OPTION.value
          : day
      );
    }
  };

  const handleDynamicStartWeekChange = (week: number): void => {
    setDynamicStartWeek(week);

    // Validate and adjust end week if necessary
    const validEndWeeks = getValidEndWeeks(week);
    const currentEndWeekIsValid = validEndWeeks.some(
      (w) => w.value === dynamicEndWeek
    );

    if (!currentEndWeekIsValid) {
      // Set end week to the minimum valid value (same as start week)
      setDynamicEndWeek(week);
    }
  };

  const handleDynamicStartDayChange = (day: string): void => {
    setDynamicStartDay(day);
  };

  const handleDynamicEndWeekChange = (week: number): void => {
    // Only allow if it's >= start week
    if (week >= dynamicStartWeek) {
      setDynamicEndWeek(week);
    }
  };

  const handleDynamicEndDayChange = (day: string): void => {
    setDynamicEndDay(day);
  };

  // Yearly handlers
  const handleMonthChange = (month: string): void => {
    setPlannedMonth(month);
    // Validate fixed dates against new month's day limit
    const daysInNewMonth = getDaysInMonth(month);
    const startDayNum = parseInt(fixedStartDay, 10);

    // Adjust start day if it exceeds the new month's limit
    if (startDayNum > daysInNewMonth) {
      const newStartDay = daysInNewMonth.toString();
      setFixedStartDay(newStartDay);
      setFixedEndDay(MONTH_END_OPTION.value); // End day cannot be less than start day
    }
  };

  // Get days in month helper
  const getDaysInMonth = (month: string): number => {
    return getMonthDayCount(month);
  };

  const getFilteredEndDays = (): FixedDayOption[] => {
    const maxDays = 28;
    const startDayNum = parseInt(fixedStartDay, 10);
    const validEndDays = getValidEndDays(startDayNum, maxDays);

    return [...validEndDays , MONTH_END_OPTION];
  };

  // Get all available day options for a specific month (for start day dropdown)
  const getAvailableDaysForMonth = (month: string): FixedDayOption[] => {
    const maxDays = getDaysInMonth(month);
    const days: FixedDayOption[] = [];

    for (let day = 1; day <= maxDays; day++) {
      days.push({
        label: day.toString(),
        value: day.toString(),
      });
    }

    return days;
  };

  // Helper function for ordinal suffixes
  const ordinalSuffix = (num: number): string => {
    const j = num % 10;
    const k = num % 100;
    if (j === 1 && k !== 11) return num + "st";
    if (j === 2 && k !== 12) return num + "nd";
    if (j === 3 && k !== 13) return num + "rd";
    return num + "th";
  };

  // Generate summary text for the repeat pattern
  const getRepeatSummary = (): RepeatSummary => {
    const frequency =
      repeatType === "weekly"
        ? "every week"
        : repeatType === "monthly"
        ? "every month"
        : "every year";

    return {
      frequency,
      startDay: plannedStartDay,
      endDay: plannedEndDay,
      repeatEvery,
    };
  };

  // Helper function to convert day abbreviation to full name
  const getDayFullName = (dayAbbr: string): string => {
    const dayMap: Record<string, string> = DAY_MAP;
    return dayMap[dayAbbr] || dayAbbr;
  };

  // Monthly specific summary
  const getMonthlyRepeatSummary = () => {
    if (scheduleMode === "fixed") {
      return {
        frequency: "every month",
        startDay: ordinalSuffix(parseInt(fixedStartDay)),
        endDay: ordinalSuffix(parseInt(fixedEndDay)),
        mode: "fixed",
      };
    } else {
      const weekLabels = ["1st", "2nd", "3rd", "4th"];
      return {
        frequency: "every month",
        startWeek: weekLabels[dynamicStartWeek - 1] || "1st",
        startDay: dynamicStartDay,
        endWeek: weekLabels[dynamicEndWeek - 1] || "1st",
        endDay: dynamicEndDay,
        mode: "dynamic",
      };
    }
  };

  // Get frequency name for display
  const getFrequencyDisplayName = (): string => {
    // Extract numeric value and unit from task frequency
    let count = 1;
    if (task?.frequency) {
      const frequencyMatch = task?.frequency.match(/^(\d+)([DWMQY])$/i);
      if (frequencyMatch) {
        count = parseInt(frequencyMatch[1], 10);
      }
    }
    let unitLabel = "";
    switch (repeatType) {
      case "weekly":
        unitLabel = count === 1 ? "week" : "weeks";
        break;
      case "monthly":
        unitLabel = count === 1 ? "month" : "months";
        break;
      case "yearly":
        unitLabel = count === 1 ? "year" : "years";
        break;
      default:
        unitLabel = "week";
    }
    return `${count} ${unitLabel}`;
  };

  // Get filtered end week options based on start week
  const getFilteredEndWeeks = (): WeekNumber[] => {
    return getValidEndWeeks(dynamicStartWeek);
  };

  return {
    repeatType,
    repeatEnabled,
    repeatEvery,
    selectedDays,
    daysOfWeek,
    frequencyOptions,
    plannedStartDay,
    plannedEndDay,
    scheduleMode,
    fixedStartDay,
    fixedEndDay,
    dynamicStartWeek,
    dynamicStartDay,
    dynamicEndWeek,
    dynamicEndDay,
    weekNumbers,
    weekdays,
    fixedDayOptions,
    plannedMonth,
    monthOptions,
    setRepeatType,
    setRepeatEnabled,
    setRepeatEvery,
    handleDayToggle,
    handleStartDayChange,
    handleEndDayChange,
    getRepeatSummary,
    getDayFullName,
    getFrequencyDisplayName,
    handleScheduleModeChange,
    handleFixedStartDayChange,
    handleFixedEndDayChange,
    handleDynamicStartWeekChange,
    handleDynamicStartDayChange,
    handleDynamicEndWeekChange,
    handleDynamicEndDayChange,
    getMonthlyRepeatSummary,
    ordinalSuffix,
    handleMonthChange,
    getDaysInMonth,
    getFilteredEndWeeks,
    getFilteredEndDays,
    getAvailableDaysForMonth,
  };
};

export default RepeatHandler;
