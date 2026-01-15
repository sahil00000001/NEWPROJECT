import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { DATE_FORMAT_DDMMYYYY, ADVANCED_FILTER } from "../constants/MaintenanceTaskConstants";

const AdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
}: any) => {
  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const maintenanceTaskSchema: yup.ObjectSchema<any> = yup.object().shape({
    maintenancePlan: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .matches(
          /^(?!.*[ ]{2,}).*$/,
          t("singleSpaceAllowed", { ns: ["maintenanceTasks"] })
      ),

    assetType: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .matches(
          /^(?!.*[ ]{2,}).*$/,
          t("singleSpaceAllowed", { ns: ["maintenanceTasks"] })
      ),

    name: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value))
      .matches(
          /^(?!.*[ ]{2,}).*$/,
          t("singleSpaceAllowed", { ns: ["maintenanceTasks"] })
      ),

    frequency: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) => {
        if (!value) return null;
        if (Array.isArray(value) && value.length === 0) return null;
      }),

    levelOfRiskId: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) => {
        if (!value) return null;
        if (Array.isArray(value) && value.length === 0) return null;
      }),

    statutoryCompliance: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) => {
        if (!value) return null;
        if (Array.isArray(value) && value.length === 0) return null;
      }),

    taskType: yup
      .array()
      .nullable()
      .notRequired()
      .transform((value) => {
        if (!value) return null;
        if (Array.isArray(value) && value.length === 0) return null;
      }),
  });

  const [dateFormat] = useState(DATE_FORMAT_DDMMYYYY);

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(maintenanceTaskSchema),
    mode: "onChange",
    defaultValues: defaultValues
  });

  const watchedInputValue = watch();

  const handleApplyFilter = () => {
    const trimmed = Object.fromEntries(
      Object.entries(watchedInputValue).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() : value
      ])
    );
    handleApplyAdvancedFilter(trimmed);
    setAdvancedFilterValues(trimmed);
  };
  
  const handleApplyReset = () => {
    reset(ADVANCED_FILTER);
  };
  
  const handleSaveFilters = () => {
    if (handleSaveFilter) {
      handleSaveFilter(watchedInputValue);
    }
  };

  return {
    control,
    errors,
    isDirty,
    isValid,
    watchedInputValue,
    searchTerm,
    dateFormat,
    register,
    handleApplyFilter,
    handleSaveFilters,
    setSearchTerm,
    handleApplyReset,
  };
};

export default AdvancedFilterHandler;