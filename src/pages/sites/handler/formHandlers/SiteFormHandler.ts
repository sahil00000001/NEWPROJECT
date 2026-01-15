import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { AddSite, UpdateSite } from "../../provider/SitesProvider";
import { showToast } from "../../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../../constants/SitesConstants";
import {
  DESCRIPTION,
  LONG_LAT_PATTERNS,
  SINGLE_SPACE_BETWEEN_WORDS,
  SITENAME,
  SITEURL_PATTERNS,
} from "../../../../core/utilities/Regex";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { isGlobal } from "../../../../core/constants/AppConstants";

const isEqual = (obj1: any, obj2: any): boolean => {
  return JSON.stringify(obj1) === JSON.stringify(obj2);
};

const SiteFormHandler = ({
  onSubmitSuccess,
  handleCancelNew,
  formData,
}: any) => {
  const { t } = useTranslation(["common", "sites"]);
  const [isDeleting, _setIsDeleting] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [initialValues, setInitialValues] = useState<any>({
    siteId: 0,
    name: "",
    city: "",
    description: "",
    latitude: "",
    longitude: "",
    siteURL: "",
    siteStatus: "",
    currencyId: "",
  });
  const [isSaveButtonEnabled, setIsSaveButtonEnabled] = useState(false);
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const schema = useMemo(() => {
    let baseSchema: any = {
      siteId: yup.number(),
      name: yup
        .string()
        .required(t("siteRequired", { ns: ["sites"] }))
        .min(4, t("siteMinLength", { ns: ["sites"] }))
        .max(10, t("siteMaxLength", { ns: ["sites"] }))
        .matches(SITENAME, t("siteNamePattern", { ns: ["sites"] }))
        .test('no-multiple-spaces', t("siteNoMultipleSpaces", { ns: ["sites"] }), value => { 
          if (!value) return true; 
          return !/\s{2,}/.test(value); 
        }) 
        .test('valid-length', t("siteMinLength", { ns: ["sites"] }), value => { 
          if (!value) return false; 
          const strippedValue = value.replace(/\s+/g, '');  
          return strippedValue.length >= 4 && strippedValue.length <= 10; 
        }) 
        .trim(),
      city: yup
        .string()
        .max(
          isGlobal ? 25 : 200,
          isGlobal
            ? t("cityMaxLength2", { ns: ["sites"] })
            : t("cityMaxLength", { ns: ["sites"] })
        )
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .matches(DESCRIPTION, t("cityPattern", { ns: ["sites"] }))
        .trim(),
      description: yup
        .string()
        .nullable()
        .transform((value) => (value === null || value === "" ? null : value))
        .max(500, t("descriptionMaxLength", { ns: ["sites"] }))
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .matches(DESCRIPTION, t("descriptionPattern", { ns: ["sites"] }))
        .trim(),
      currencyId: yup
        .string()
        .required(t("CurrencyIdRequired", { ns: ["sites"] })),
    };

    if (isGlobal) {
      baseSchema = {
        ...baseSchema,
        siteURL: yup
          .string()
          .required(t("siteURLRequired", { ns: ["sites"] }))
          .matches(SITEURL_PATTERNS, t("enterCorrectUrl", { ns: ["sites"] })),
        siteStatus: yup
          .number()
          .nullable()
          .required(t("statusRequired", { ns: ["sites"] })),
        latitude: yup
          .number()
          .required(t("latRequired", { ns: ["sites"] }))
          .transform((value, originalValue) => {
            if (typeof originalValue === "number") {
              return originalValue;
            } else {
              const trimmedValue = value;
              return (parseFloat(trimmedValue) || 0) === 0
                ? undefined
                : parseFloat(trimmedValue);
            }
          })
          .min(-90, t("latMinLength", { ns: ["sites"] }))
          .max(90, t("latMaxLength", { ns: ["sites"] }))
          .test(
            "is-decimal",
            t("latMaxDecimal", { ns: ["sites"] }),
            (value) => {
              if (value !== null && value !== undefined) {
                const str = value.toString();
                const decimalCount = str.split(".")[1]?.length || 0;
                return (
                  decimalCount <= 6 && str.match(LONG_LAT_PATTERNS) !== null
                );
              }
              return true;
            }
          ),
        longitude: yup
          .number()
          .required(t("longRequired", { ns: ["sites"] }))
          .transform((value, originalValue) => {
            if (typeof originalValue === "number") {
              return originalValue;
            } else {
              const trimmedValue = value;
              return (parseFloat(trimmedValue) || 0) === 0
                ? undefined
                : parseFloat(trimmedValue);
            }
          })
          .min(-180, t("longMinLength", { ns: ["sites"] }))
          .max(180, t("longMaxLength", { ns: ["sites"] }))
          .test(
            "is-decimal",
            t("longMaxDecimal", { ns: ["sites"] }),
            (value) => {
              if (value !== null && value !== undefined) {
                const str = value.toString();
                const decimalCount = str.split(".")[1]?.length || 0;
                return (
                  decimalCount <= 6 && str.match(LONG_LAT_PATTERNS) !== null
                );
              }
              return true;
            }
          ),
      };
    }

    return yup.object().shape(baseSchema);
  }, [t]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: formData,
    reValidateMode: "onChange",
  });

  const watchedValues = useWatch({ control });

  const checkFormDirty = useCallback(() => {
    const currentFormData = watchedValues;
    return !isEqual(currentFormData, initialValues);
  }, [watchedValues, initialValues]);

  useEffect(() => {
    const hasChanges = checkFormDirty();
    setIsSaveButtonEnabled(isValid && hasChanges && !isDeleting);
  }, [watchedValues, initialValues, isValid, checkFormDirty, isDeleting]);

  useEffect(() => {
    if (formData) {
      setInitialValues(formData);
      reset(formData);
    }
  }, [formData, reset]);

  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const handleCancelDialog = useCallback(() => {
    setOpenDialog(false);
  }, []);

  const handleCancelClick = useCallback(() => {
    if (checkFormDirty()) {
      setOpenDialog(true);
    } else {
      handleCancelNew();
    }
  }, [checkFormDirty, handleCancelNew]);

  const handleDialogClose = useCallback(() => {
    setOpenDialog(false);
    handleCancelNew();
  }, [handleCancelNew]);

  const onSubmit = useCallback(
    async (data: any) => {
      setIsSaveButtonEnabled(false);
      let payload: any = {
        siteId: data.siteId,
        name: data.name,
        city: data.city,
        description: data.description,
        currencyId: data.currencyId,
        siteName: defaultSite,
        timeZone: "UTC",
      };

      if (isGlobal) {
        payload = {
          ...payload,
          latitude: data.latitude,
          longitude: data.longitude,
          url: data.siteURL,
          siteStatusId: data.siteStatus,
        };
      }

      const action = data?.siteId === 0 ? AddSite : UpdateSite;
      const res = await action(payload);
      if (res.status === 201 || res.status === 200) {
        showToast(
          t(data.siteId === 0 ? "siteAdded" : "siteUpdated", {
            ns: ["sites"],
          }),
          SUCCESS
        );
        onSubmitSuccess();

        setInitialValues(data);
        reset(data);
        setIsSaveButtonEnabled(false);
        handleCancelNew();
      } else if (res && res.status === 409) {
        showToast(t("siteExits", { ns: ["sites"] }), ERROR);
      }
    },
    [handleCancelNew, onSubmitSuccess, t, reset]
  );

  return {
    onSubmit,
    register,
    isDeleting,
    dialogCancelContent,
    handleCancelDialog,
    handleCancelClick,
    openDialog,
    handleDialogClose,
    handleSubmit,
    errors,
    control,
    isSaveButtonEnabled,
    isValid,
    isDirty,
  };
};

export default SiteFormHandler;
