import { useMemo, useState } from "react";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { AddFaultCode, EditFaultCode } from "../provider/faultCodesProvider";
import { showToast } from "../../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../constants/faultCodesConstants";
import { useSelector } from "react-redux";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../../core/utilities/Regex";

const useFaultCodesFormHandler = ({
  defaultValues,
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
    .required(t("nameRequired", { ns: ["faultCodes"] }))
    .max(8, t("nameMaxLength", { ns: ["faultCodes"] }))
    .matches(/^[^<]*$/, t("nameNoHtml", { ns: ["faultCodes"] }))
    .matches(
      SINGLE_SPACE_BETWEEN_WORDS,
      t("singleSpaceAllowed", { ns: ["faultCodes"] })
    ),
  disciplineId: yup
    .number()
    .required(t("disciplineRequired", { ns: ["faultCodes"] }))
    .min(1, t("disciplineRequired", { ns: ["faultCodes"] })),
  description: yup
    .string()
    .trim()
    .required(t("descriptionRequired", { ns: ["faultCodes"] }))
    .max(50, t("descriptionMaxLength", { ns: ["faultCodes"] }))
    .matches(/^[^<]*$/, t("descriptionNoHtml", { ns: ["faultCodes"] }))
    .matches(
      SINGLE_SPACE_BETWEEN_WORDS,
      t("singleSpaceAllowed", { ns: ["faultCodes"] })
    ),
});


  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: defaultValues,
  });

  const onSubmit = async (submitData: any) => {
    if (isSubmitting) return;

    submitData.siteId = currentSiteId?.currentSiteId;
    const isUpdate = submitData?.id !== 0;

    setIsSubmitting(true);
    try {
      const response = isUpdate
        ? await EditFaultCode(submitData)
        : await AddFaultCode(submitData)

      if (response && (response?.status === 201 || response.status === 200)) {
        showToast(
          t(
            `${
              isUpdate
                ? "faultCodeUpdatedSuccessfully"
                : "faultCodeCreatedSuccessfully"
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
          t(`${isUpdate ? "faultCodeNotUpdated" : "faultCodeNotCreated"}`, {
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
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  };
};

export default useFaultCodesFormHandler;
