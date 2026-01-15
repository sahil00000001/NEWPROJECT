import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import {
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { ADVANCED_FILTER } from "../constants/FormConstants";

const AssetGroupsAdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
}: any) => {
  const { t } = useTranslation(["common", "assetGroups", "assetregister"]);


  const assetSchema: yup.ObjectSchema<any> = yup.object().shape({
    groupName: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value)),

    maintenancePlan: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value)),

    assetType: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value)),

    location: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value)),

    assetName: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value)),
  });

  const {
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch();

  const handleApplyReset = () => {
    reset(ADVANCED_FILTER);
  };

  const handleApplyFilter = () => {
    const updatedValues = {
      ...watchedInputValue,
      groupName: watchedInputValue?.groupName === "" ? null : watchedInputValue?.groupName,
      location: watchedInputValue?.location === "" ? null : watchedInputValue?.location,
      assetName: watchedInputValue?.assetName === "" ? null : watchedInputValue?.assetName,
      maintenancePlan: watchedInputValue?.maintenancePlan === "" ? null : watchedInputValue?.maintenancePlan,
      assetType: watchedInputValue?.assetType === "" ? null : watchedInputValue?.assetType,
    }
    handleApplyAdvancedFilter(updatedValues);
    setAdvancedFilterValues(updatedValues);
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
    handleApplyFilter,
    handleSaveFilters,
    handleApplyReset
  };
};

export default AssetGroupsAdvancedFilterHandler;