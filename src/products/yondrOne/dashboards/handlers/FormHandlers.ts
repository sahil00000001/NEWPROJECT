import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { showToast } from "../../../../components/toast/Toast";
import { AddDashboard, EditDashboard } from "../providers/DashboardsProviders";
import { ALPHANUMERIC } from "../../../../core/utilities/Regex";

const FormHandler = ({ defaultValues, handleDrawerClose, updateList }: any) => {
  const { t } = useTranslation(["common"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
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
    id: yup.number().required(),
    name: yup
      .string()
      .trim()
      .max(
        50,
        t("maxLengthExceeded", {
          ns: ["dashboard"],
          field: "Name",
          max: 50,
        })
      )
      .required(t("nameRequired", { ns: ["dashboard"] }))
      .test(
        "NO_LEADING_TRAILING_SPACES",
        t("noLeadingOrTrailingSpaces", { ns: ["dashboard"] }),
        (value) => {
          return Boolean(value) && !/  /.test(value || "");
        })
      .matches(/^[^<]*$/, t("NO_HTML_TAGS", { ns: ["dashboard"] }))
      .matches(ALPHANUMERIC,t("invalidName", { ns: ["dashboard"] }))
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] })),

    description: yup
      .string()
      .nullable()
      .trim()
      .max(
        1000,
        t("maxLengthExceeded", {
          ns: ["dashboard"],
          field: "description",
          max: 1000,
        })
      )
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
      .test({
        name: "NO_LEADING_TRAILING_SPACES_DESCRIPTION",
        message: t("noLeadingOrTrailingSpaces", { ns: ["dashboard"] }),
        test: function (value) {
          if (!value) return true;
          return !/  /.test(value);
        },
      })
      .matches(/^[^<]*$/, t("NO_HTML_TAGS", { ns: ["dashboard"] })),

    userSiteRelation: yup.array().of(
      yup.object().shape({
        userId: yup.number().required(),
        sites: yup
          .array()
          .of(yup.number())
          .min(1, t("selectSiteMessage", { ns: ["dashboard"] })),
      })
    ),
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

  const watchedInputValue = watch(defaultValues);
  const userSiteRelations = watch("userSiteRelation");

  const onSubmit = (data: any) => {
    if (data?.id === 0) {
      AddDashboard(data)
        .then((res: any) => {
          if (res.status === 201 || res.status === 200) {
            showToast(t("dashboardCreated", { ns: ["dashboard"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("Dashboard not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        });
    } else {
      EditDashboard(data).then((res: any) => {
        if (res.status === 200) {
          showToast(t("dashboardUpdated", { ns: ["dashboard"] }), "success");
          updateList();
          handleDrawerClose();
        }
      });
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    defaultValues,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    handleDrawerClose,
    updateList,
    userSiteRelations,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default FormHandler;
