import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../core/utilities/Regex";
import { ADVANCED_FILTER } from "../constants/planningTableConstants";

const AdvancedFilterPlanningTableHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
  handleResetAdvancedFilter,
}: any) => {
  const { t } = useTranslation(["common", "assetTypes", "planner"]);
  const [loading] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  const planningTableSchema: yup.ObjectSchema<any> = yup.object().shape({
    assetType: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .test(
        "no-multiple-spaces",
        t("singleSpaceBetweenWords", {
          ns: ["common", "planner"],
        }),
        (value) => {
          if (!value) return true;
          return SINGLE_SPACE_BETWEEN_WORDS.test(value);
        }
      ),
    assetGroup: yup
      .string()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .test(
        "no-multiple-spaces",
        t("singleSpaceBetweenWords", {
          ns: ["common", "planner"],
        }),
        (value) => {
          if (!value) return true;
          return SINGLE_SPACE_BETWEEN_WORDS.test(value);
        }
      ),
    assetName: yup
      .string()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .test(
        "no-multiple-spaces",
        t("singleSpaceBetweenWords", {
          ns: ["common", "planner"],
        }),
        (value) => {
          if (!value) return true;
          return SINGLE_SPACE_BETWEEN_WORDS.test(value);
        }
      ),
    clientAssetAlias: yup
      .string()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .test(
        "no-multiple-spaces",
        t("singleSpaceBetweenWords", {
          ns: ["common", "planner"],
        }),
        (value) => {
          if (!value) return true;
          return SINGLE_SPACE_BETWEEN_WORDS.test(value);
        }
      ),
    vendor: yup
      .string()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .test(
        "no-multiple-spaces",
        t("singleSpaceBetweenWords", {
          ns: ["common", "planner"],
        }),
        (value) => {
          if (!value) return true;
          return SINGLE_SPACE_BETWEEN_WORDS.test(value);
        }
      ),
    task: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) =>
        Array.isArray(value) && value.length === 0 ? null : value
      ),
    businessCritical: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) =>
        Array.isArray(value) && value.length === 0 ? null : value
      ),
    statutoryCompliance: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) =>
        Array.isArray(value) && value.length === 0 ? null : value
      ),
    frequency: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) =>
        Array.isArray(value) && value.length === 0 ? null : value
      ),
    status: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) =>
        Array.isArray(value) && value.length === 0 ? null : value
      ),
    forecastStartDate: yup
      .object({
        start: yup
          .date()
          .nullable()
          .typeError(t("invalidStartDate", { ns: ["common", "planner"] }))
          .test(
            "start-before-end",
            t("startDateBeforeEndDate", { ns: ["common", "planner"] }),
            function (value) {
              const { end } = this.parent;
              if (!value || !end) return true;
              return new Date(value) <= new Date(end);
            }
          ),
        end: yup
          .date()
          .nullable()
          .typeError(t("invalidEndDate", { ns: ["common", "planner"] }))
          .test(
            "end-after-start",
            t("endDateAfterStartDate", { ns: ["common", "planner"] }),
            function (value) {
              const { start } = this.parent;
              if (!value || !start) return true;
              return new Date(value) >= new Date(start);
            }
          ),
      })
      .nullable()
      .notRequired(),

    forecastEndDate: yup
      .object({
        start: yup
          .date()
          .nullable()
          .typeError(t("invalidStartDate", { ns: ["common", "planner"] }))
          .test(
            "start-before-end",
            t("startDateBeforeEndDate", { ns: ["common", "planner"] }),
            function (value) {
              const { end } = this.parent;
              if (!value || !end) return true;
              return new Date(value) <= new Date(end);
            }
          ),
        end: yup
          .date()
          .nullable()
          .typeError(t("invalidEndDate", { ns: ["common", "planner"] }))
          .test(
            "end-after-start",
            t("endDateAfterStartDate", { ns: ["common", "planner"] }),
            function (value) {
              const { start } = this.parent;
              if (!value || !start) return true;
              return new Date(value) >= new Date(start);
            }
          ),
      })
      .nullable()
      .notRequired(),

    plannedStartDate: yup
      .object({
        start: yup
          .date()
          .nullable()
          .typeError(t("invalidStartDate", { ns: ["common", "planner"] }))
          .test(
            "start-before-end",
            t("startDateBeforeEndDate", { ns: ["common", "planner"] }),
            function (value) {
              const { end } = this.parent;
              if (!value || !end) return true;
              return new Date(value) <= new Date(end);
            }
          ),
        end: yup
          .date()
          .nullable()
          .typeError(t("invalidEndDate", { ns: ["common", "planner"] }))
          .test(
            "end-after-start",
            t("endDateAfterStartDate", { ns: ["common", "planner"] }),
            function (value) {
              const { start } = this.parent;
              if (!value || !start) return true;
              return new Date(value) >= new Date(start);
            }
          ),
      })
      .nullable()
      .notRequired(),

    plannedEndDate: yup
      .object({
        start: yup
          .date()
          .nullable()
          .typeError(t("invalidStartDate", { ns: ["common", "planner"] }))
          .test(
            "start-before-end",
            t("startDateBeforeEndDate", { ns: ["common", "planner"] }),
            function (value) {
              const { end } = this.parent;
              if (!value || !end) return true;
              return new Date(value) <= new Date(end);
            }
          ),
        end: yup
          .date()
          .nullable()
          .typeError(t("invalidEndDate", { ns: ["common", "planner"] }))
          .test(
            "end-after-start",
            t("endDateAfterStartDate", { ns: ["common", "planner"] }),
            function (value) {
              const { start } = this.parent;
              if (!value || !start) return true;
              return new Date(value) >= new Date(start);
            }
          ),
      })
      .nullable()
      .notRequired(),
  });

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(planningTableSchema),
    mode: "onChange",
    defaultValues: defaultValues || ADVANCED_FILTER,
    criteriaMode: "all",
  });

  const watchedInputValue = watch();

  useEffect(() => {
    if (defaultValues && !isResetting) {
      reset(defaultValues);
    }
  }, [defaultValues, reset, isResetting]);

  useEffect(() => {
    if (isResetting) {
      const timer = setTimeout(() => {
        setIsResetting(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isResetting]);

  const handleApplyFilter = () => {
    const currentValues = watchedInputValue;
    const transformedValues = { ...currentValues };

    Object.keys(transformedValues).forEach((key) => {
      const value = transformedValues[key];
      if (typeof value === "string" && value.trim() === "") {
        transformedValues[key] = null;
      } else if (Array.isArray(value) && value.length === 0) {
        transformedValues[key] = null;
      } else if (value && typeof value === "object" && !Array.isArray(value)) {
        if (!value.start && !value.end) {
          transformedValues[key] = null;
        }
      }
    });

    handleApplyAdvancedFilter(transformedValues);
    setAdvancedFilterValues(transformedValues);
  };

  const handleApplyReset = () => {
    setIsResetting(true);
    reset(ADVANCED_FILTER);
    if (handleResetAdvancedFilter) {
      handleResetAdvancedFilter();
    }
  };

  const handleSaveFilters = () => {
    if (handleSaveFilter) {
      handleSaveFilter(watchedInputValue);
    }
  };
  const hasActiveFilters = () => {
    const values = watchedInputValue;
    return Object.keys(values).some((key) => {
      const currentValue = values[key];

      if (Array.isArray(currentValue)) {
        return currentValue.length > 0;
      }
      if (typeof currentValue === "string") {
        return currentValue.trim() !== "";
      }
      if (
        currentValue &&
        typeof currentValue === "object" &&
        !Array.isArray(currentValue)
      ) {
        return currentValue.start || currentValue.end;
      }
      if (currentValue instanceof Date) {
        return true;
      }
      return currentValue !== null && currentValue !== undefined;
    });
  };

  const hasChangesFromSavedState = () => {
    const values = watchedInputValue;
    const savedState = defaultValues || ADVANCED_FILTER;

    return Object.keys(values).some((key) => {
      const currentValue = values[key];
      const savedValue = (savedState as Record<string, any>)[key];

      if (Array.isArray(currentValue) && Array.isArray(savedValue)) {
        if (currentValue.length !== savedValue.length) return true;
        return currentValue.some((item, index) => item !== savedValue[index]);
      }
      if (
        currentValue &&
        typeof currentValue === "object" &&
        !Array.isArray(currentValue)
      ) {
        if (!savedValue || typeof savedValue !== "object") return true;
        return (
          currentValue.start !== savedValue.start ||
          currentValue.end !== savedValue.end
        );
      }

      return currentValue !== savedValue;
    });
  };
  const isFormValid = isValid && isDirty && !isResetting;

  return {
    control,
    errors,
    isDirty,
    isValid: isFormValid,
    watchedInputValue,
    loading,
    register,
    handleApplyFilter,
    handleSaveFilters,
    handleApplyReset,
    hasActiveFilters,
    hasChangesFromSavedState,
    isResetting,
  };
};

export default AdvancedFilterPlanningTableHandler;
