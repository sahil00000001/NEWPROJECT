import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import {
  ALPHANUMERIC_TYPE_1,
  ASSET_MODEL_NUMBER_VALIDATION,
  NO_TRAILING_SPACES,
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { ADVANCED_FILTER } from "../constants/AssetsConstants";
import { getUserDateFormat } from "../../../../components/dateFormat/DateFromat";

const AdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);

  const assetSchema: yup.ObjectSchema<any> = yup.object().shape({
    assetName: yup
      .string()
      .trim()
      .nullable()
      .matches(/^(?!.*\s{2,})/, {
        message: t("singleSpaceAllowed", { ns: ["users"] }),
        excludeEmptyString: true,
      })
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })

      .transform((value) => {
        return value === "" ? null : value;
      }),
    parentAssetName: yup
      .string()
      .trim()
      .nullable()
      .transform((value) => (value === "" ? null : value))
      .notRequired()
      .transform((value) => {
        return value === "" ? null : value;
      }),
    locationName: yup
      .string()
      .trim()
      .nullable()

      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .notRequired()
      .transform((value) => {
        return value === "" ? null : value;
      }),

    siteAliasName: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value)),
    manufacturerName: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .transform((value) => (value === "" ? null : value)),

    status: yup.boolean().nullable().notRequired(),
    statutory: yup.number().nullable().notRequired(),
    businessCritical: yup.number().nullable().notRequired(),

    warrantyStart: yup.object({
      start: yup.date().nullable().typeError("Invalid start date"),
      end: yup
        .date()
        .nullable()
        .typeError("Invalid end date")
        .when(["start"], (start, schema) =>
          start
            ? schema.min(start, "End date must be after start date.")
            : schema
        ),
    }),
    warrantyEnd: yup.object({
      start: yup.date().nullable().typeError("Invalid start date"),
      end: yup
        .date()
        .nullable()
        .typeError("Invalid end date")
        .when(["start"], (start, schema) =>
          start
            ? schema.min(start, "End date must be after start date.")
            : schema
        ),
    }),
    installDate: yup.object({
      start: yup.date().nullable().typeError("Invalid start date"),
      end: yup
        .date()
        .nullable()
        .typeError("Invalid end date")
        .when(["start"], (start, schema) =>
          start
            ? schema.min(start, "End date must be after start date.")
            : schema
        ),
    }),
    assetTypeName: yup.string().nullable().trim().notRequired(),
    maintenancePlan: yup.string().nullable().trim().notRequired(),
    assetConditionId: yup.number().nullable().notRequired(),
    modelNumber: yup
      .string()
      .nullable()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })

      .matches(NO_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      .matches(
        ASSET_MODEL_NUMBER_VALIDATION,
        t("ModelNoInvalid", { ns: ["assetregister"] })
      ),
    siteLocationAlias: yup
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

      .matches(NO_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      .matches(
        ALPHANUMERIC_TYPE_1,
        t("SiteLocationAliasInvalid", { ns: ["assetregister"] })
      ),

    serialNumber: yup
      .string()
      .nullable()
      .notRequired()
      .trim()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(NO_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      .matches(
        ALPHANUMERIC_TYPE_1,
        t("SerialNumberInvalid", { ns: ["assetregister"] })
      ),
  });

  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);

  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
  }, []);

  const handleApplyFilter = () => {
    handleApplyAdvancedFilter(watchedInputValue);
    setAdvancedFilterValues(watchedInputValue);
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
    dateFormat,
    register,
    handleApplyFilter,
    handleSaveFilters,
    handleApplyReset,
  };
};

export default AdvancedFilterHandler;