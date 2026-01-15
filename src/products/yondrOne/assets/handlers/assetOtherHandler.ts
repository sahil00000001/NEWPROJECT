import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  ASSET_COMMENT,
  NO_LEADING_TRAILING_SPACES,
} from "../../../../core/utilities/Regex";
import { useTranslation } from "react-i18next";

const AssetOthersHandler = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const [adjustedYearOfReplacement, setAdjustedYearOfReplacement] =
    useState<number>();
  const assetSchema = yup.object().shape({
    expectedLifeCycleInYears: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .typeError(t("ValidNumber", { ns: ["assetregister"] }))
      .min(1, t("LifeCycleMinVal", { ns: ["assetregister"] }))
      .max(100, t("MaxLimit", { ns: ["assetregister"] })+" 100")
      .integer(t("WholeNumberOnly", { ns: ["assetregister"] })),
    replacementYear: yup.string().notRequired(),
    varFactorExtEnv: yup.string().notRequired(),
    varFactorIntEnv: yup.string().notRequired(),
    varFactorTech: yup.string().notRequired(),
    varFactorHrsOperation: yup.string().notRequired(),
    varFactorMaint: yup.string().notRequired(),
    adjustedYearOfReplacement: yup.string().notRequired(),
    additionalComments: yup
      .string()
      .nullable()
      .max(
        200,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Address",
          max: 200,
        })
      )
      .matches(NO_LEADING_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(ASSET_COMMENT, {
        message: t("invalidInput", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      }),
  });

  const {
    register,
    control,
    reset,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    const {
      varFactorExtEnv,
      varFactorIntEnv,
      varFactorTech,
      varFactorMaint,
      varFactorHrsOperation,
    } = watchedInputValue;

    const sumOfFactors =
      Number(varFactorExtEnv || 0) +
      Number(varFactorIntEnv || 0) +
      Number(varFactorTech || 0) +
      Number(varFactorMaint || 0) +
      Number(varFactorHrsOperation || 0);

    const roundedSumOfFactors = sumOfFactors > 0
    ? Math.round(sumOfFactors * 100) / 100 
    : (defaultValues?.adjustedYearOfReplacement || 0);

    const updatedValues = {
      ...watchedInputValue,
      adjustedYearOfReplacement: roundedSumOfFactors,
    };
    setAdjustedYearOfReplacement(roundedSumOfFactors);
    onInputChange(updatedValues);
  }, [watchedInputValue, onInputChange]);

  useEffect(() => {
    onFormStateChange({
      isValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty, onFormStateChange]);

  return {
    control,
    errors,
    isValid,
    isDirty,
    adjustedYearOfReplacement,
    watchedInputValue,
    register,
  };
};

export default AssetOthersHandler;
