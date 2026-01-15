import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import { AddFloor, EditFloor } from "../../provider/SitesProvider";
import {
  BUILDING_NAME,
  DESCRIPTION,
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";

const BuildingFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  buildingId,
}: any) => {
  const { t } = useTranslation(["common", "floors"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);

  const defaultSite = useSelector((store: any) => store.appState);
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
    buildingId: yup.number(),
    name: yup
      .string()
      .required(t("floorNameRequired", { ns: ["floors"] }))
      .min(2, t("floorsMinLength", { ns: ["floors"] }))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(BUILDING_NAME, t("floorNamePattern", { ns: ["floors"] }))
      .trim(),
    description: yup
      .string()
      .nullable()
      .transform((value) => (value === null || value === "" ? null : value))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(DESCRIPTION, t("descriptionPattern", { ns: ["sites"] }))
      .trim(),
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
  });
  const watchedInputValue = watch(defaultValues);
  useEffect(() => {
    if (watchedInputValue?.floorId !== 0) {
      trigger();
    }
  }, [trigger]);
  const onSubmit = async (data: any) => {
    if (disabled) return;
    setDisabled(true);
    data.buildingId = buildingId;
    try {
      if (data?.floorId === 0) {
        const res = await AddFloor(data);
        if (res.status === 201) {
          showToast(t("floorCreated", { ns: ["floors"] }), "success");
          updateList();
          handleDrawerClose();
        }
      } else {
        const res = await EditFloor(data);
        if (res.status === 200) {
          showToast(t("floorUpdated", { ns: ["floors"] }), "success");
          updateList();
          handleDrawerClose();
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, "error");
      } else if (error?.response?.status === 500) {
        showToast("Floor not created", "error");
      } else if (error?.response?.status === 401) {
        showToast("Unauthorized", "error");
      }
    } finally {
      setDisabled(false);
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
    handleDrawerClose,
    updateList,
    defaultSite,
    disabled,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default BuildingFormHandler;
