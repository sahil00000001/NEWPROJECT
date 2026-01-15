import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useEffect, useMemo, useState } from "react";
import { gantt } from "@dhx/gantt";
import {
  TaskFormData,
  StatusItem,
  StatusOption,
} from "../models/TaskDrawerModel";
import { t } from "i18next";
import {
  getTaskDateLimits,
} from "../utils/TaskValidationHelper";
import { getUserDateFormat } from "../../../components/dateFormat/DateFromat";

// Yup schema for validation
const taskSchema = Yup.object().shape({
  assetType: Yup.string().required("Asset Type is required"),
  text: Yup.string().required("Task is required"),
  assetName: Yup.string().required("Asset is required"),
  startDate: Yup.date()
    .nullable()
    .required("Planned Start Date is required.")
    .typeError("Invalid start date")
    .max(Yup.ref("endDate"), "Start Date cannot be after end date."),
  endDate: Yup.date()
    .nullable()
    .required("Planned End Date is required.")
    .typeError("Invalid end date")
    .min(Yup.ref("startDate"), "End Date cannot be before start date."),
  status: Yup.string().required("Status is required"),
  comment: Yup.string()
    .max(500, "Comment cannot exceed 500 characters")
    .optional(),
  isRepeat: Yup.boolean().optional(),
});

/**
 * Determines if repeat settings should be shown based on frequency pattern
 * @param frequency The task frequency (e.g., "1W", "2M", "1Y")
 * @returns boolean indicating if repeat settings should be shown
 */
const shouldShowRepeatSettings = (frequency?: string): boolean => {
  if (!frequency) return false;

  // Parse frequency pattern (number + unit)
  const frequencyMatch = frequency.match(/^(\d+)([DWMQY])$/i);
  if (!frequencyMatch) return false;

  const [, intervalStr, unit] = frequencyMatch;
  const interval = parseInt(intervalStr, 10);
  const unitUpper = unit.toUpperCase();

  switch (unitUpper) {
    case "D": // Daily tasks - never show
      return false;
    case "W": // Weekly tasks - always show
      return true;
    case "M": // Monthly tasks - always show
      return true;
    case "Y": // Yearly tasks - only show if interval < 3
      return interval < 3;
    default:
      return false;
  }
};

/**
 * Formats a frequency string into a readable format
 * @param frequency The frequency string (e.g., "1W", "2M")
 * @returns Formatted frequency text
 */
export const formatFrequency = (frequency: string | undefined): string => {
  if (!frequency)
    return t("noFrequencySpecified", {
      ns: "planner",
      defaultValue: "No Frequency Specified",
    });

  const match = frequency.match(/^(\d+)([DWMQY])$/i);
  if (!match) return frequency;

  const [, count, unit] = match;
  const numCount = parseInt(count, 10);

  switch (unit.toUpperCase()) {
    case "D":
      return numCount === 1
        ? t("dailyTask", { ns: "planner", defaultValue: "Daily Task" })
        : t("daysTask", {
            ns: "planner",
            count: numCount,
            defaultValue: `${numCount} Days Task`,
          });
    case "W":
      return numCount === 1
        ? t("weeklyTask", { ns: "planner", defaultValue: "Weekly Task" })
        : t("weeksTask", {
            ns: "planner",
            count: numCount,
            defaultValue: `${numCount} Weeks Task`,
          });
    case "M":
      return numCount === 1
        ? t("monthlyTask", { ns: "planner", defaultValue: "Monthly Task" })
        : t("monthsTask", {
            ns: "planner",
            count: numCount,
            defaultValue: `${numCount} Months Task`,
          });
    case "Q":
      return numCount === 1
        ? t("quarterlyTask", {
            ns: "planner",
            defaultValue: "Quarterly Task",
          })
        : t("quartersTask", {
            ns: "planner",
            count: numCount,
            defaultValue: `${numCount} Quarters Task`,
          });
    case "Y":
      return numCount === 1
        ? t("yearlyTask", { ns: "planner", defaultValue: "Yearly Task" })
        : t("yearsTask", {
            ns: "planner",
            count: numCount,
            defaultValue: `${numCount} Years Task`,
          });
    default:
      return frequency;
  }
};

/**
 * Extract frequency type from frequency string
 * @param frequency The frequency string (e.g., "1W", "2M")
 * @returns The frequency type as "weekly", "monthly", or "yearly"
 */
const getFrequencyType = (frequency: string | undefined): string => {
  if (!frequency) return "weekly"; // Default to weekly

  const match = frequency.match(/^(\d+)([DWMQY])$/i);
  if (!match) return "weekly"; // Default to weekly if no match

  const unit = match[2].toUpperCase();

  switch (unit) {
    case "W":
      return "weekly";
    case "M":
      return "monthly";
    case "Y":
      return "yearly";
    default:
      return "weekly"; // Default to weekly for other cases
  }
};

export const TaskDrawerHandler = (
  task: any,
  statusList: StatusItem[],
  siteLocale: string,
  onSave: (updatedTask: any) => boolean,
  onClose: () => void,
  datesOffset:any[],
) => {
  // Form setup with react-hook-form
  const {
    control,
    handleSubmit,
    reset,
    watch,
    clearErrors,
    setValue,
    formState: { errors, isDirty, isValid },
  } = useForm<TaskFormData>({
    resolver: yupResolver(taskSchema),
    mode: "onChange",
    defaultValues: {
      assetType: "",
      text: "",
      assetName: "",
      startDate: undefined,
      endDate: undefined,
      status: "",
      comment: "",
      isRepeat: false,
    },
  });
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [weeklyDays, setWeeklyDays] = useState(null);
  const [monthlyDays, setMonthlyDays] = useState(null);
  const [yearlyDays, setYearlyDays] = useState(null);
  const [validationDates, setValidationDates] = useState<any>(null);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );
  useEffect(() => {
    setValue("isRepeat", repeatEnabled, {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (repeatEnabled === true) {
      setValue("endDate", task?.end_date, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [repeatEnabled]);

  useEffect(() => {
    if (isValid) {
      clearErrors(); // ✅ Clears all errors
    }
  }, [isValid, clearErrors]);

  let dateFormat = useMemo(() => getUserDateFormat(siteLocale), [siteLocale])

  // Reset form when task changes
  useEffect(() => {
    if (task) {
      // Get the top-level parent's text which contains the assetType
      let parentId = task.parent;
      let topParent = parentId ? gantt.getTask(parentId) : null;

      // Traverse up to find the top-level parent
      while (parentId && parentId !== 0 && topParent?.parent !== 0) {
        parentId = topParent?.parent || 0;
        if (parentId !== 0) {
          topParent = gantt.getTask(parentId);
        }
      }

      const assetType = topParent?.text || "";

      // Handle status mapping
      let statusValue;
      if (task.status && statusList && statusList.length > 0) {
        // First try to find by status name
        const matchingStatus = statusList.find(
          (s: StatusItem) => s.name.toLowerCase() === task.status.toLowerCase()
        );
        if (matchingStatus) {
          statusValue = matchingStatus.id;
        } else if (task.statusId) {
          statusValue = String(task.statusId);
        }
      }

      const defaultValues = {
        assetType: assetType,
        text: task.text || "",
        assetName: task.assetName || task.assetGroup || "",
        startDate: task.start_date ? new Date(task.start_date) : undefined,
        endDate: task.end_date ? new Date(task.end_date) : undefined,
        status: statusValue || "",
        comment: task.comment || "",
        forecastStartDate: task.forecastStartDate
          ? new Date(task.forecastStartDate)
          : undefined,
        forecastEndDate: task.forecastEndDate
          ? new Date(task.forecastEndDate)
          : undefined,
        isRepeat: task.isRepeat || false,
      };
      reset(defaultValues);

      setValidationDates(
        getTaskDateLimits(
          task?.frequency,
          task?.forecastStartDate,
          task?.forecastEndDate,
          datesOffset,
          task
        )
      );
    }
  }, [task, reset, statusList]);

  // Watch form values for formData prop
  const formData = watch();
  // Status options for CAutocomplete
  const statusOptions: StatusOption[] = useMemo(() => {
    return (statusList || [])
      .filter((status) => {
        // Filter out "Generated" status and any duplicates
        return (
          task?.status === status.name ||
          (status.name !== "Generated" &&
            status.name !== "generated" &&
            status.name !== "GENERATED")
        );
      })
      .reduce((unique: StatusOption[], status) => {
        // Remove duplicates based on id
        const exists = unique.find((item) => item.id === status.id);
        if (!exists) {
          unique.push({
            id: status.id,
            name: status.name,
          });
        }
        return unique;
      }, []);
  }, [task]);

  // Check if task is restricted
  const restrictedStatuses = ["Generated"];
  const isRestricted = task?.status && restrictedStatuses.includes(task.status);

  const handleRepeatToggleChange = (repeatToggleChanges: any) => {
    setWeeklyDays(repeatToggleChanges?.weekOption);
    setRepeatEnabled(repeatToggleChanges?.repeatEnabled);
    if (repeatToggleChanges?.monthOption) {
      setMonthlyDays(repeatToggleChanges?.monthOption);
    }
    if (repeatToggleChanges?.yearOption) {
      setYearlyDays(repeatToggleChanges?.yearOption);
    }
  };

  useEffect(() => {
    if (!(formData?.startDate && formData?.endDate)) return;

    const startDate = new Date(formData?.startDate);
    const endDate = new Date(formData?.endDate);

    if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) return;

    const lastDayOfMonth = new Date(
      startDate.getFullYear(),
      startDate.getMonth() + 1,
      0
    );
    setValue("endDate", lastDayOfMonth, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [formData.startDate]);

  // Handle form submission
  const onSubmit = (data: TaskFormData) => {
    // Find the status name from the selected statusId
    const selectedStatus = statusList.find(
      (s: StatusItem) => s.id === Number(data.status)
    );

    const updatedTask = {
      ...task,
      assetType: data.assetType,
      text: data.text,
      assetName: data.assetName,
      start_date: data.startDate || task.start_date,
      end_date: data.endDate || task.end_date,
      statusId: Number(data.status),
      status: selectedStatus?.name || task.status,
      comment: data.comment,
      forecastStartDate: data.forecastStartDate || task.forecastStartDate,
      forecastEndDate: data.forecastEndDate || task.forecastEndDate,
      repeatEnabled: repeatEnabled,
      weeklyChanges: weeklyDays,
      monthlyOptions: monthlyDays,
      yearlyOptions: yearlyDays,
    };
    if (onSave(updatedTask)) {
      onClose();
    }
  };

  // Handle cancel

  const handleWarningDialog = () => {
    if (isDirty) {
      setWarningDialogOpen(true);
    } else {
      onClose();
      reset();
    }
  };

  const handleCancel = () => {
    setWarningDialogOpen(false);
    reset();
    onClose();
  };

  return {
    control,
    isDirty,
    isValid,
    formData,
    errors,
    statusOptions,
    isRestricted,
    dateFormat,
    repeatEnabled,
    validationDates,
    forecastStartDate: task?.forecastStartDate
      ? new Date(task.forecastStartDate)
      : undefined,
    warningDialogOpen,
    dialogCancelContent,
    handleSubmit,
    reset,
    onSubmit,
    handleCancel,
    Controller,
    shouldShowRepeatSettings,
    formatFrequency,
    getFrequencyType,
    handleRepeatToggleChange,
    setWarningDialogOpen,
    handleWarningDialog,
    getMaxEndDate: (frequency: string, forecastEndDate: Date) =>
      getTaskDateLimits(frequency,new Date(task?.forecastStartDate), forecastEndDate,datesOffset, task)?.maxDate,
  };
};
