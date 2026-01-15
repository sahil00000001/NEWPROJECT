import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { NO_HTML_TAGS, USER_EMAIL } from "../../../core/utilities/Regex";
import { AddUser, UpdateUser } from "../providers/UsersProvider";
import { showToast } from "../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../constants/FormConstants";
import React from "react";
import { isGlobal } from "../../../core/constants/AppConstants";

const UserFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  userOptions,
}: any) => {
  const { t } = useTranslation(["users", "common"]);

  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [primarySiteOptions, setPrimarySiteOptions] = useState<any>([]);
  const [workflowDataList, setWorkflowDataList] = useState<any>([]);
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const schema = useMemo(() => {
    let baseSchema: any = {
      userId: yup.number().required(),
      firstName: yup
        .string()
        .trim()
        .required(t("FirstNameRequired", { ns: ["users"] }))
        .max(100, t("FirstNameMaxLength", { ns: ["users"] }))
        .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["users"] }))
        .matches(NO_HTML_TAGS, {
          excludeEmptyString: true,
          message: t("noHtmlTags", { ns: ["common"] }),
        }),
      lastName: yup
        .string()
        .trim()
        .transform((value) => (value === "" ? null : value))
        .nullable()
        .notRequired()
        .max(100, t("LastNameMaxLength", { ns: ["users"] }))
        .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["users"] }))
        .matches(NO_HTML_TAGS, {
          excludeEmptyString: true,
          message: t("noHtmlTags", { ns: ["common"] }),
        }),
      email: yup
        .string()
        .trim()
        .required(t("EmailRequired", { ns: ["users"] }))
        .max(100, t("EmailMaxLength", { ns: ["users"] }))
        .matches(USER_EMAIL, t("EmailInvalid", { ns: ["users"] })),
      phoneNumber: yup
        .string()
        .nullable()
        .max(
          15,
          t("PhoneNumberMaxLength", {
            ns: ["users"],
            field: "Phone Number",
            max: 15,
          })
        )
        .matches(/^[+0-9()\-\s]*$/, t("PhoneNumberInvalid", { ns: ["users"] })),
      siteIds: yup
        .array()
        .of(yup.number().required())
        .required(t("SiteIdsRequired", { ns: ["users"] }))
        .min(1, t("SiteIdsMin", { ns: ["users"] })),
      roleId: yup.string().required(t("RoleIdRequired", { ns: ["users"] })),
      workFlowRoleIds: yup
        .array()
        .of(
          yup.object().shape({
            siteId: yup.number().nullable(),
            workflowRoleId: yup.number().nullable(),
          })
        )
        .nullable(),
    };

    if (!isGlobal) {
      baseSchema = {
        ...baseSchema,
        primarySiteId: yup
          .number()
          .transform((value, originalValue) =>
            originalValue === "" ? null : value
          )
          .required(t("PrimarySiteIdRequired", { ns: ["users"] })),
      };
    }

    return yup.object().shape(baseSchema);
  }, [t]);

  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);

  useEffect(() => {
    const fields = [
      "firstName",
      "lastName",
      "email",
      "roleId",
      "primarySiteId",
    ];

    fields.forEach((field) => {
      const value = watchedInputValue?.[field];
      if (value && !errors[field]) {
        clearErrors(field);
      }
    });
  }, [errors, clearErrors]);

  useEffect(() => {
    const primarySiteOptions = userOptions?.sites?.filter((item: any) =>
      watchedInputValue?.siteIds?.includes(item.id)
    );
    setPrimarySiteOptions(primarySiteOptions);

    if (watchedInputValue?.siteIds?.length === 1) {
      setValue("primarySiteId", watchedInputValue?.siteIds[0], {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else if (watchedInputValue?.siteIds?.length > 1) {
      setValue(
        "primarySiteId",
        watchedInputValue?.siteIds?.includes(watchedInputValue?.primarySiteId)
          ? watchedInputValue?.primarySiteId
          : null,
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );
    } else {
      setValue("primarySiteId", null, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [watchedInputValue?.siteIds, defaultValues?.primarySiteId]);

  useEffect(() => {
    if (defaultValues?.workFlowRoleIds?.length > 0) {
      const transformedData = watchedInputValue?.workFlowRoleIds.map(
        (item: any) => {
          const site = primarySiteOptions.find((site: any) => {
            return site.id === item.siteId;
          });
          const role = userOptions?.workflowRoles.find((role: any) => {
            return role.id === item.workflowRoleId;
          });
          return {
            ...item,
            siteName: site ? site.name : null,
            workflowRoleName: role ? role.name : null,
          };
        }
      );
      setWorkflowDataList(transformedData);
    }
  }, [defaultValues?.workFlowRoleIds]);

  useEffect(() => {
    if (watchedInputValue?.workFlowRoleIds?.length > 0) {
      const transformedData = watchedInputValue?.workFlowRoleIds.map(
        (item: any) => {
          const site = primarySiteOptions.find((site: any) => {
            return site.id === item.siteId;
          });
          const role = userOptions?.workflowRoles.find((role: any) => {
            return role.id === item.workflowRoleId;
          });
          return {
            ...item,
            siteName: site ? site.name : null,
            workflowRoleName: role ? role.name : null,
          };
        }
      );
      setWorkflowDataList(transformedData);
    }
  }, [watchedInputValue?.workFlowRoleIds]);

  const handleWorkflow = (workflow: any) => {
    setValue("workFlowRoleIds", workflow, {
      shouldDirty: true,
    });
  };

  const onSubmit = (data: any) => {
    if (data?.userId === 0) {
      AddUser(data)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("UserCreated", { ns: ["users"] }), SUCCESS);
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, ERROR);
          } else if (error?.response?.status === 500) {
            showToast(t("UserNotCreated", { ns: ["users"] }), ERROR);
          } else if (error?.response?.status === 401) {
            showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
          }
        });
    } else {
      UpdateUser(data)
        .then((res: any) => {
          if (res?.status === 200) {
            showToast(t("UserUpdated", { ns: ["users"] }), SUCCESS);
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, ERROR);
          } else if (error?.response?.status === 500) {
            showToast(t("UserNotUpdated", { ns: ["users"] }), ERROR);
          } else if (error?.response?.status === 401) {
            showToast(t("Unauthorized", { ns: ["users"] }), ERROR);
          }
        });
    }
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasWorkflowPermission = React.useMemo(() => {
    return permissions.workflowRoles?.read;
  }, [permissions]);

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
    userEmail,
    primarySiteOptions,
    workflowDataList,
    hasWorkflowPermission,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    handleWorkflow,
    setValue,
  };
};

export default UserFormHandler;
