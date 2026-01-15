import { useEffect, useMemo, useState } from "react";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import {
  AddMaintenanceTask,
  EditMaintenanceTask,
} from "../providers/MaintenanceTaskProviders";
import { showToast } from "../../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../../assets/constants/AssetsConstants";
import { useSelector } from "react-redux";

const MaintenanceTaskFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const currentSiteId = useSelector((store: any) => store?.appState);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isAssetTypeSelected, setIsAssetTypeSelected] = useState<boolean>(
    defaultValues?.assetTypeId
  );
  const [shouldValidateVendor, setShouldValidateVendor] =
    useState<boolean>(false);

  // TODO: Put this in a separate common file.
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  // Schema with conditional vendor validation
  const schema = yup.object().shape({
    id: yup.number(),
    assetTypeId: yup
      .number()
      .required(t("assetTypeRequired", { ns: ["maintenanceTasks"] }))
      .min(1, t("assetTypeRequired", { ns: ["maintenanceTasks"] })),
    name: yup
      .string()
      .trim() // Only trim once, at the beginning
      .required(t("nameRequired", { ns: ["maintenanceTasks"] }))
      .max(1999, t("nameMaxLength", { ns: ["maintenanceTasks"] })),

    statutoryCompliance: yup.boolean(),
    isInHouse: yup.boolean(),
    vendorId: yup
      .number()
      .nullable()
      .when("isInHouse", {
        is: false,
        then: (schema) =>
          schema.when("__shouldValidateVendor", {
            is: true,
            then: (schema) =>
              schema
                .required(t("vendorRequired", { ns: ["maintenanceTasks"] }))
                .typeError(t("vendorRequired", { ns: ["maintenanceTasks"] }))
                .min(1, t("vendorRequired", { ns: ["maintenanceTasks"] })),
            otherwise: (schema) => schema.nullable().notRequired(),
          }),
        otherwise: (schema) => schema.nullable().notRequired(),
      }),
    // Add hidden field for validation control
    __shouldValidateVendor: yup.boolean().default(false),
    levelOfRiskId: yup
      .number()
      .required(t("levelOfRiskRequired", { ns: ["maintenanceTasks"] }))
      .min(1, t("levelOfRiskRequired", { ns: ["maintenanceTasks"] })),
    standardFrequencyId: yup
      .number()
      .required(t("frequencyUnitRequired", { ns: ["maintenanceTasks"] }))
      .min(1, t("frequencyUnitRequired", { ns: ["maintenanceTasks"] })),
  });

  const {
    control,
    watch,
    register,
    reset,
    handleSubmit,
    trigger,
    setValue,
    clearErrors,
    formState: { errors, isValid, isDirty, touchedFields },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      ...defaultValues,
      __shouldValidateVendor: false, // Start with validation off
    },
  });

  useEffect(() => {
    if (defaultValues?.name !== undefined) {
      reset(defaultValues);
      trigger("assetRating");
    }
  }, [defaultValues]);

  const isInHouse = watch("isInHouse");

  // Enable validation after first user interaction with the form
  useEffect(() => {
    if (isDirty && !shouldValidateVendor) {
      setShouldValidateVendor(true);
      setValue("__shouldValidateVendor", true);
    }
  }, [isDirty, shouldValidateVendor, setValue]);

  // Handle in-house toggle
  useEffect(() => {
    if (isInHouse) {
      setValue("vendorId", null);
      clearErrors("vendorId");
    } else if (shouldValidateVendor && touchedFields.vendorId) {
      trigger("vendorId");
    }
  }, [
    isInHouse,
    setValue,
    clearErrors,
    trigger,
    shouldValidateVendor,
    touchedFields.vendorId,
  ]);

  const watchedInputValue = watch();
  const assetTypeId = watch("assetTypeId");

  useEffect(() => {
    setIsAssetTypeSelected(!!assetTypeId);
  }, [assetTypeId]);

  const onSubmit = async (data: any) => {
    if (isSubmitting) return;

    // Remove internal control fields before submitting
    const { __shouldValidateVendor, ...submitData } = data;

    submitData.siteId = currentSiteId?.currentSiteId;
    const isUpdate = submitData?.id !== 0;

    // Handle in-house vendor relationship
    if (submitData.isInHouse) {
      submitData.vendorId = null;
    }

    setIsSubmitting(true);
    try {
      const response = isUpdate
        ? await EditMaintenanceTask(submitData)
        : await AddMaintenanceTask(submitData);

      if (response && (response?.status === 201 || response.status === 200)) {
        showToast(
          t(
            `${
              isUpdate ? "TaskUpdatedSuccessfully" : "TaskCreatedSuccessfully"
            }`,
            { ns: ["maintenanceTasks"] }
          ),
          SUCCESS
        );
        handleDrawerClose?.();
        updateList();
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, ERROR);
      } else if (error?.response?.status === 500) {
        showToast(
          t(`${isUpdate ? "TaskNotUpdated" : "TaskNotCreated"}`, {
            ns: ["maintenanceTasks"],
          }),
          ERROR
        );
      } else if (error?.response?.status === 401) {
        showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    isAssetTypeSelected,
  };
};

export default MaintenanceTaskFormHandler;
