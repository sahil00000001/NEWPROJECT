import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { AddAssetType, EditAssetType } from "../providers/AssetTypesProvider";
import { showToast } from "../../../../components/toast/Toast";
import { useSelector } from "react-redux";
import { DESCRIPTION } from "../../../../core/utilities/Regex";
import { CRITICAL } from "../constants/AssetTypesConstant";

const AssetTypeFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "assetTypes"]);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const currentSiteId = useSelector((store: any) => store.appState);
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
    id: yup.number(),
    assetType: yup
      .string()
      .required("Asset type is required.")
      .max(100, "Asset type must not exceed 100 characters.")
      .matches(/^[^\x00-\x1F\x7F<>]*$/, t("cityPattern", { ns: ["sites"] }))
      .matches(
        /^[a-zA-Z0-9._\- (),&/]+$/,
        t("asstNameVlaidation", { ns: ["assetTypes"] })
      )
      .matches(
        /^(?!.*\s{2,}).*$/,
        t("singleSpaceAllowed", { ns: ["contacts"] })
      )
      .trim(),
    description: yup
      .string()
      .trim()
      .max(500, "Description must not exceed 500 characters.")
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["contacts"] }))
      .matches(DESCRIPTION, t("cityPattern", { ns: ["sites"] })),
    disciplineId: yup
      .number()
      .required("Discipline ID is required.")
      .moreThan(0, "Discipline ID must be greater than 0."),
    maintenancePlan: yup
      .string()
      .required("Maintenance plan is required.")
      .matches(
        /^(?!.*\s{2,}).*$/,
        t("singleSpaceAllowed", { ns: ["contacts"] })
      )
      .test(
        "max-length",
        "Maintenance plan must not exceed 5 characters.",
        function (value) {
          return value ? value.length <= 5 : true;
        }
      )
      .trim()
      .matches(DESCRIPTION, t("cityPattern", { ns: ["sites"] })),
    businessCritical: yup.string().required("Business critical is required."),
  });
  const {
    control,
    watch,
    register,
    handleSubmit,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
    values: defaultValues,
  });

  useEffect(() => {
    if (defaultValues?.id !== 0) {
      trigger("assetType");
    }
    if (defaultValues?.id !== 0) {
      trigger("maintenancePlan");
    }
  }, [defaultValues]);

  const onSubmit = (data: any) => {
    data.siteId = currentSiteId?.currentSiteId;
    setIsSubmitting(true);
    data.businessCritical = data?.businessCritical === CRITICAL ? true : false;
    if (data?.id === 0) {
      AddAssetType(data)
        .then((res: any) => {
          if (res?.status === 201) {
            showToast(t("AssetTypesAdded", { ns: ["assetTypes"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("Asset Type not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditAssetType(data)
        .then((res: any) => {
          if (res?.status === 200) {
            showToast(t("AssetTypeupdated", { ns: ["assetTypes"] }), "success");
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
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default AssetTypeFormHandler;
