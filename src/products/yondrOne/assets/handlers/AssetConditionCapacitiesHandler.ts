import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { RootState } from "../../../../store/Store";
import {
  ASSET_MODEL_NUMBER_VALIDATION,
  DECIMAL_LIMIT_2,
  NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE,
  NUMBER_ONE_TO_TEN_BILLION_DECIMALS,
  NUMBERS_ONLY,
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";

const AssetConditionCapacitiesHandler = ({
  onInputChange,
  onFormStateChange,
  defaultValues,
  assetOptions,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);

  const [initialFormData, _setInitailValue] = useState<any>({});
  const [capacityMetricOptions, setCapacityMetricOptions] = useState([]);
  const [currencySymbol, setCurrencySymbol] = useState(false);

  const currentCurrency = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );

  const assetConditionCapacitiesSchema = yup.object().shape({
    assetConditionId: yup
      .string()
      .required(t("AssetConditionRequired", { ns: ["assetregister"] })),
    assetPurchasePrice: yup
      .string()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .typeError(t("ValidNumber", { ns: ["assetregister"] }))
      .test(
        "is-valid-number",
        t("ValidNumber", { ns: ["assetregister"] }),
        (value) => value === null || !isNaN(Number(value))
      )
      .test(
        "allowed-characters",
        t("OnlyNumbers", { ns: ["assetregister"] }),
        (value) => value === null || NUMBERS_ONLY.test(value ?? "")
      )
      .test(
        "decimal-limit",
        t("DecimalLimit2", { ns: ["assetregister"] }),
        (value) =>
          value === null ||
          (value ?? "").endsWith(".") ||
          DECIMAL_LIMIT_2.test((value ?? "").toString())
      )
      .test(
        "max-limit",
        t("MaxLimit", { ns: ["assetregister"] }) + " 9999999999.99",
        (value) => {
          if (value === null || value === "") return true;
          const numericValue = parseFloat(value ?? "");
          return numericValue <= 9999999999.99;
        }
      ),
    modelNo: yup
      .string()
      .trim()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      .matches(
        ASSET_MODEL_NUMBER_VALIDATION,
        t("ModelNoInvalid", { ns: ["assetregister"] })
      )
      .max(
        20,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Model Number",
          max: 20,
        })
      ),
    serialNumber: yup
      .string()
      .trim()
      .notRequired()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      // .matches(
      //   ALPHANUMERIC_TYPE_1,
      //   t("SerialNumberInvalid", { ns: ["assetregister"] })
      // )
      .max(
        20,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Searial Number",
          max: 20,
        })
      ),
    refrigerantTypeId: yup.string().notRequired().nullable(),
    capacityTypeId: yup.string().nullable(),
    capacityMetricId: yup.string().nullable(),
    capacity: yup
      .string()
      .nullable()
      .transform((value) => (value === "" ? null : value))
      .typeError(t("ValidNumber", { ns: ["assetregister"] }))
      .test(
        "is-valid-number",
        t("ValidNumber", { ns: ["assetregister"] }),
        (value) => value === null || !isNaN(Number(value))
      )
      .test(
        "allowed-characters",
        t("OnlyNumbers", { ns: ["assetregister"] }),
        (value) => value === null || NUMBERS_ONLY.test(value ?? "")
      )
      .test(
        "decimal-limit",
        t("DecimalLimit2", { ns: ["assetregister"] }),
        (value) =>
          value === null ||
          (value ?? "").endsWith(".") ||
          DECIMAL_LIMIT_2.test((value ?? "").toString())
      )
      .test(
        "max-limit",
        t("MaxLimit", { ns: ["assetregister"] }) + " 9999999999.99",
        (value) => {
          if (value === null || value === "") return true;
          const numericValue = parseFloat(value ?? "");
          return numericValue <= 9999999999.99;
        }
      )
      .matches(NUMBER_ONE_TO_TEN_BILLION_DECIMALS, {
        message: t("Number not between 1 to 9999999999.99", {
          ns: ["common"],
        }),
      }),
    assetRating: yup
      .string()
      .nullable()
      .transform((value) => (value === "" ? null : value))
      .test(
        "is-valid-rating",
        t("Number is not between 1 to 100", { ns: ["common"] }),
        (value: any) => {
          if (value === null || value === "") return true;
          return /^[1-9]?[0-9]$|^100$/.test(value); // 1-100
        }
      ),
  });

  const {
    register,
    control,
    watch,
    reset,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetConditionCapacitiesSchema),
    mode: "onChange",
    defaultValues: initialFormData,
  });

  const watchedInputValue = watch(defaultValues);
  const capacityTypeId = watch("capacityTypeId");
  const capacityMetricId = watch("capacityMetricId");

  const isCapacityEnabled = !!capacityTypeId && !!capacityMetricId;

  useEffect(() => {
    setCurrencySymbol(currentCurrency);
  }, [currentCurrency]);

  useEffect(() => {
    if (defaultValues?.assetRating !== undefined) {
      reset(defaultValues);
      trigger("assetRating");
    }
    if (defaultValues?.serialNumber !== undefined) {
      reset(defaultValues);
      trigger("serialNumber");
    }
    if (defaultValues?.modelNo !== undefined) {
      reset(defaultValues);
      trigger("modelNo");
    }
    if (defaultValues?.capacity !== undefined) {
      reset(defaultValues);
      trigger("capacity");
    }
  }, [defaultValues]);

  useEffect(() => {
    const data = assetOptions["assetConditions"];
    const result = data
      .map((item: { name: string }) => (item.name === "Unknown" ? item : null))
      .filter(Boolean);

    if (defaultValues?.assetConditionId === null) {
      defaultValues.assetConditionId = result[0]?.id;
    }
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    onInputChange(watchedInputValue);
  }, [watchedInputValue, onInputChange]);

  useEffect(() => {
    onFormStateChange({
      isValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty, onFormStateChange]);

  useEffect(() => {
    const capacityTypeId = watchedInputValue?.capacityTypeId;
    if (capacityTypeId) {
      const selectedCapacityType = assetOptions.capacityTypes.find(
        (type: { id: any }) => type.id === capacityTypeId
      );
      setCapacityMetricOptions(selectedCapacityType?.capacityMetric || []);
    } else {
      setCapacityMetricOptions([]);
    }
  }, [watchedInputValue?.capacityTypeId, assetOptions]);

  const handleSubmit = (data: any) => {
    onInputChange(data, "data");
  };

  return {
    errors,
    control,
    isValid,
    isDirty,
    watchedInputValue,
    capacityMetricOptions,
    currencySymbol,
    register,
    handleSubmit,
    isCapacityEnabled,
  };
};

export default AssetConditionCapacitiesHandler;
