import { useMemo, useState } from "react";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import {
  AddFaultCause,
  EditFaultCause,
} from "../provider/faultCodeDetailsProvider";
import { showToast } from "../../../../components/toast/Toast";
import { ERROR, PROBLEM, SUCCESS } from "../constants/faultCodeDetailsConstants";
import { useSelector } from "react-redux";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../../core/utilities/Regex";

const useFaultCauseFormHandler = ({
  defaultValues,
  faultCodeId,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "faultCodes"]);
  const currentSiteId = useSelector((store: any) => store?.appState);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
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
    id: yup.number(),
    faultCode: yup
      .string()
      .trim()
      .required(t("faultCodeNotRetrieved", { ns: ["faultCodes"] })),
    name: yup
      .string()
      .trim()
      .required(t("failureNameRequired", { ns: ["faultCodes"] }))
      .max(12, t("failureNameMaxLength", { ns: ["faultCodes"] }))
      .matches(/^[^<]*$/, t("failureNameNoHtml", { ns: ["faultCodes"] }))
      .matches(
        SINGLE_SPACE_BETWEEN_WORDS,
        t("singleSpaceAllowed", { ns: ["faultCodes"] })
      ),
    type: yup.string().required(t("typeRequired", { ns: ["faultCodes"] })),
    description: yup
      .string()
      .trim()
      .required(t("descriptionRequired", { ns: ["faultCodes"] }))
      .max(75, t("failureDescriptionMaxLength", { ns: ["faultCodes"] }))
      .matches(/^[^<]*$/, t("descriptionNoHtml", { ns: ["faultCodes"] }))
      .matches(
        SINGLE_SPACE_BETWEEN_WORDS,
        t("singleSpaceAllowed", { ns: ["faultCodes"] })
      ),
    recommendation: yup
      .string()
      .trim()
      .nullable()
      .max(255, t("recommendationMaxLength", { ns: ["faultCodes"] }))
      .matches(/^[^<]*$/, t("recommendationNoHtml", { ns: ["faultCodes"] }))
      .matches(
        SINGLE_SPACE_BETWEEN_WORDS,
        t("singleSpaceAllowed", { ns: ["faultCodes"] })
      ),
  });

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: defaultValues,
  });

  const watchedInputValues = watch();

  const onSubmit = async (submitData: any) => {
    if (isSubmitting) return;

    submitData.siteId = currentSiteId?.currentSiteId;
    const isUpdate = submitData?.id !== 0;

    const { faultCode, ...rest } = submitData;
    submitData = rest;
    submitData.faultCodeId = Number(faultCodeId);

    if(submitData.type !== PROBLEM){
      const { recommendation, ...rest } = submitData;
      submitData = rest;
    }

    setIsSubmitting(true);
    try {
      const response = isUpdate
        ? await EditFaultCause(submitData)
        : await AddFaultCause(submitData);

      if (response && (response?.status === 201 || response.status === 200)) {
        showToast(
          t(
            `${
              isUpdate
                ? "failureUpdatedSuccessfully"
                : "failureCreatedSuccessfully"
            }`,
            { ns: ["faultCodes"] }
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
          t(`${isUpdate ? "failureNotUpdated" : "faultCauseNotCreated"}`, {
            ns: ["faultCodes"],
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
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    watchedInputValues,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  };
};

export default useFaultCauseFormHandler;
