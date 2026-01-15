import { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import {
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { ADVANCED_FILTER } from "../constants/AssetTypesConstant";

const AdvancedFilter = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
}: any) => {
  const { t } = useTranslation(["common", "assetTypes"]);
  const [loading] = useState<boolean>(false);

  const assetTypesSchema: yup.ObjectSchema<any> = yup.object().shape({
    assetTypeName: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetTypes"],
        }),
        excludeEmptyString: true,
      }),
    maintenancePlan: yup
      .string()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetTypes"],
        }),
        excludeEmptyString: true,
      }),
    assetTypeDiscipline: yup.array().nullable().notRequired(),
    critical: yup.boolean().nullable().notRequired(),
    nonCritical: yup.boolean().nullable().notRequired(),
  });    

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetTypesSchema),
    mode: "onChange",
    defaultValues: defaultValues
  });

  const watchedInputValue = watch();

  const handleApplyFilter = () => {
    const updatedValues = {
      ...watchedInputValue
    };
    handleApplyAdvancedFilter(updatedValues);
    setAdvancedFilterValues(updatedValues);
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
    loading,
    register,
    handleApplyFilter,
    handleSaveFilters,
    handleApplyReset,
  };
};

export default AdvancedFilter;