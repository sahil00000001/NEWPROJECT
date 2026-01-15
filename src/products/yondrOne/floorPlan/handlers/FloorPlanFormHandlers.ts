import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { AddFloorPlan, EditFloorPlan } from "../providers/FloorPlanProviders";
import { showToast } from "../../../../components/toast/Toast";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../../core/utilities/Regex";

const FloorPlanFormHandlers = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "floorPlan"]);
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
    name: yup
      .string()
      .required(t("nameRequired", { ns: ["floorPlan"] }))
      .max(50, t("nameMaxLength", { ns: ["floorPlan"] }))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      //   .matches(ALPHA_NUMERIC_NO_SPECIAL, t("nameRegexError", { ns: ["floorplan"] }))
      .trim(),

    description: yup
      .string()
      .trim()
      .max(100, t("descriptionMaxLength", { ns: ["floorPlan"] }))
      //   .matches(
      //     ALPHA_NUMERIC_NO_SPECIAL,
      //     t("descriptionRegexError", { ns: ["floorplan"] })
      //   )
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["floorPlan"] })),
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

  const onSubmit = (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    if (data?.id === 0) {
      AddFloorPlan(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(t("floorplanCreated", { ns: ["floorPlan"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast(t("floorplanNotCreated", { ns: ["floorPlan"] }), "error");
          } else if (error?.response?.status === 401) {
            showToast(t("unauthorized", { ns: ["common"] }), "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditFloorPlan(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(t("floorplanUpdated", { ns: ["floorPlan"] }), "success");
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
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default FloorPlanFormHandlers;
