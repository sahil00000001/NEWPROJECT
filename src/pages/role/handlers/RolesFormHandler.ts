import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { AddRole, EditRole } from "../providers/RolesProviders";
import { showToast } from "../../../components/toast/Toast";
// import { NO_LEADING_TRAILING_SPACES, ROLE_NAME } from "../../../core/utilities/Regex";
import {ROLE_NAME } from "../../../core/utilities/Regex";


const RolesFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  permissionDetails,
}: any) => {
  const { t } = useTranslation(["common", "roles"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [
    permissionAssignedUnassignedItems,
    setPermissionAssignedUnassignedItems,
  ] = useState<any>(permissionDetails);
  const [associatedAssetsError, setAssociatedAssetsError] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const schema = yup.object().shape({
    roleId: yup.number(),
    roleName: yup
      .string()
      .trim()
      .required(t("nameRequired", { ns: ["roles"] }))
      .max(50, t("nameMaxLength", { ns: ["roles"] }))
      .min(4, t("nameMinLength", { ns: ["roles"] }))
      .matches(ROLE_NAME, t("nameRegexError" , { ns: ["roles"] })),
      // .matches(NO_LEADING_TRAILING_SPACES, t("noLeadingOrTrailingSpaces", { ns: ["workflow"] })),
      
    description: yup
      .string()
      .trim()
      .max(500, t("descriptionMaxLength", { ns: ["roles"] }))
      .matches(/^[^<]*$/, t("descriptionNoHtmlTags", { ns: ["roles"] }))
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] })),
    permissionsIds: yup
      .array()
      .of(yup.number())
      .min(1, t("onePR", { ns: ["roles"] }))
      .required(t("permissionRequired", { ns: ["roles"] })),
  });

  const {
    control,
    watch,
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });
  console.log({ isValid, isDirty, isSubmitting, errors });


  const onSubmit = (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    if (data?.roleId === 0) {
      AddRole(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(t("roleCreated", { ns: ["roles"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("Role not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditRole(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(t("roleUpdated", { ns: ["roles"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  const watchedInputValue = watch(defaultValues);
  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    handleDrawerClose,
    updateList,
    permissionAssignedUnassignedItems,
    associatedAssetsError,
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    setPermissionAssignedUnassignedItems,
    setAssociatedAssetsError,
  };
};

export default RolesFormHandler;
