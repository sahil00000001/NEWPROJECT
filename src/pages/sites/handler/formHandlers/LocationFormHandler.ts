import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import { LOCATION_NAME, NO_HTML_TAGS } from "../../../../core/utilities/Regex";
import { AddLocation, EditLocation } from "../../provider/SitesProvider";

const LocationFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  roomId,
}: any) => {
  const { t } = useTranslation(["common", "locations"]);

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
    locationId: yup.number(),
    name: yup
      .string()
      .required(t("locationNameRequired", { ns: ["locations"] }))
      .transform((value) => {
        return value?.replace(/\s+/g, ' ').trim();
      })
      .matches(LOCATION_NAME, t("locationNamePattern", { ns: ["locations"] }))
      .min(2, t("locationMinCharacter", { ns: ["locations"] }))
      .max(50, t("locationMaxCaracter", { ns: ["locations"] })),
    siteLocationAlias: yup
      .string()
      .nullable()
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
      .matches(NO_HTML_TAGS, t("invalidInput", { ns: ["locations"] }))
      .trim(),
    clientLocationAlias: yup
      .string()
      .nullable()
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
      .matches(NO_HTML_TAGS, t("invalidInput", { ns: ["locations"] }))
      .trim(),
    description: yup
      .string()
      .nullable()
      .transform((value) => (value === null || value === "" ? null : value))
      .matches(/^(?!.*\s{2,})/, t("singleSpaceAllowed", { ns: ["roles"] }))
      .matches(NO_HTML_TAGS, t("invalidInput", { ns: ["locations"] }))
      .trim(),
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
  const onSubmit = async (data: any) => {
    if (disabled) return;
    setDisabled(true);
    data.roomId = roomId;
    try {
      if (data?.locationId === 0) {
        const res = await AddLocation(data);
        if (res?.status === 201) {
          showToast(t("locationCreated", { ns: ["locations"] }), "success");
          updateList();
          handleDrawerClose();
        }
      } else {
        const res = await EditLocation(data);
        if (res?.status === 200) {
          showToast(t("locationUpdated", { ns: ["locations"] }), "success");
          updateList();
          handleDrawerClose();
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, "error");
      } else if (error?.response?.status === 500) {
        showToast("Location not created", "error");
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
    disabled,
    defaultSite,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default LocationFormHandler;
