import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import {
  ASSETNAME,
  NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE,
  SINGLE_SPACE_BETWEEN_WORDS,
  SINGLE_SPACE_BETWEEN_WORDS_BUT_ALLOW_SPECIAL_CHARATERS,
  SITEASSETALIAS,
} from "../../../../core/utilities/Regex";

const AssetDetailsHandler = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const statusRequiredError = t("StatusRequired", {
    ns: ["assetregister"],
  });
  const assetTypeRequiredError = t("AssetTypeRequired", {
    ns: ["assetregister"],
  });
  
  const assetSchema = yup.object().shape({
    assetId: yup.number().required(),
    assetName: yup
      .string()
      .trim()
      .required(t("AssetNameRequired", { ns: ["assetregister"] }))
      .test(
        "no-leading-trailing-spaces",
        t("AssetNameInvalid", { ns: ["assetregister"] }),
        (value) => value.trim() === value
      )
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(ASSETNAME, t("AssetNameInvalid", { ns: ["assetregister"] })),
    categoryId: yup
      .number()
      .nullable()
      .notRequired(),
    assetTypeId: yup
      .number()
      .required(assetTypeRequiredError)
      .typeError(assetTypeRequiredError),
    siteAssetAlias: yup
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
      .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
      })
      .matches(
        SITEASSETALIAS,
        t("SiteAssetAliasInvalid", { ns: ["assetregister"] })
      )
      .max(
        100,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Site Asset Alias",
          max: 100,
        })
      ),
    clientAssetAlias: yup
      .string()
      .trim()
      .nullable()
      .notRequired()
      .matches(
        SITEASSETALIAS,
        t("ClientAssetAliasInvalid", { ns: ["assetregister"] })
      )
      .matches(SINGLE_SPACE_BETWEEN_WORDS_BUT_ALLOW_SPECIAL_CHARATERS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(
        100,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Client Asset Alias",
          max: 100,
        })
      )
      .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      }),
    description: yup
      .string()
      .trim()
      .nullable()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(
        200,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Description",
          max: 200,
        })
      ),
    comments: yup
      .string()
      .trim()
      .nullable()
      .max(
        250,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Comments",
          max: 250,
        })
      )
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      }),
    status: yup.boolean().required(statusRequiredError),
    isParent: yup.boolean(),
  });
  
  const {
    register,
    control,
    reset,
    watch,
    setValue,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onTouched", 
    reValidateMode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);
  const [isInitialized, setIsInitialized] = useState(false);

  const onInputChangeRef = useRef(onInputChange);
  const onFormStateChangeRef = useRef(onFormStateChange);
  const prevWatchedValueRef = useRef(null);

  useEffect(() => {
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      reset(defaultValues);
      const fieldsToValidate = [];
      
      if (defaultValues?.siteAssetAlias) {
        fieldsToValidate.push("siteAssetAlias");
      }
      if (defaultValues?.clientAssetAlias) {
        fieldsToValidate.push("clientAssetAlias");
      }
      if (defaultValues?.assetId > 0 && fieldsToValidate.length > 0) {
        fieldsToValidate.forEach(field => trigger(field));
      }
    }
  }, [defaultValues?.assetId]);
  
  useEffect(() => {
    onInputChangeRef.current = onInputChange;
    onFormStateChangeRef.current = onFormStateChange;
  }, [onInputChange, onFormStateChange]);

  useEffect(() => {
    if (!isInitialized && defaultValues) {
      reset(defaultValues);
      setIsInitialized(true);
    }
  }, [defaultValues, reset, isInitialized]);

  useEffect(() => {
    const currentValueStr = JSON.stringify(watchedInputValue);
    const prevValueStr = JSON.stringify(prevWatchedValueRef.current);

    if (currentValueStr !== prevValueStr) {
      prevWatchedValueRef.current = { ...watchedInputValue };
      onInputChangeRef.current?.(watchedInputValue);
    }
  }, [watchedInputValue]);

  useEffect(() => {
    onFormStateChangeRef.current?.({
      isValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty]);

  return {
    errors,
    control,
    watchedInputValue,
    isValid,
    isDirty,
    register,
    reset,
    setValue,
  };
};

export default AssetDetailsHandler;