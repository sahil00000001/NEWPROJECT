import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { AssetManufacturerStatusFormData } from "../modal/AssetsInterface";
import { useSelector } from "react-redux";

const ManufacturerStatusHandler = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);

  const manufacturerRequiredError = t("ManufacturerRequired", {
    ns: ["assetregister"],
  });
  const statusRequiredError = t("StatusRequired", {
    ns: ["assetregister"],
  });
  const permissions = useSelector((state: any) => state?.appState?.permissions);
  // Permission check in handler
  const hasManufacturerPermission = useMemo(() => {
    if (!permissions) return null; // Still loading
    
    const isAdmin = permissions?.administrator?.read;
    const maintenancePerms = permissions?.maintenance;
    
    const hasAccess = 
      isAdmin || 
      maintenancePerms?.create ||
      maintenancePerms?.edit ||
      maintenancePerms?.delete ||
      maintenancePerms?.view ;
    
    return {
      Create: isAdmin || maintenancePerms?.create,
      Delete: isAdmin || maintenancePerms?.delete,
      Edit: isAdmin || maintenancePerms?.edit,
      View: isAdmin || maintenancePerms?.view,
      hasAnyAccess: hasAccess,
    };
  }, [permissions]);
  const assetSchema: yup.ObjectSchema<AssetManufacturerStatusFormData> = yup
    .object()
    .shape({
      manufacturerId: yup.number().required(manufacturerRequiredError),
      statusId: yup.number().required(statusRequiredError),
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
    onInputChange(watchedInputValue);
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
    isDirty,
    isValid,
    watchedInputValue,
    register,
    hasManufacturerPermission,
  };
};

export default ManufacturerStatusHandler;
