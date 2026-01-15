import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import {
  DESCRIPTION,
  NO_LEADING_TRAILING_SPACES,
  ROOM_NAME,
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { AddRoom, EditRoom } from "../../provider/SitesProvider";

const RoomFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  floorId,
}: any) => {
  const { t } = useTranslation(["common", "rooms"]);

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
      .transform((value) => (typeof value === "string" ? value.trim() : value))
      .matches(NO_LEADING_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["manufacturers"],
        }),
        excludeEmptyString: true,
      })
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(ROOM_NAME, t("roomNamePattern", { ns: ["rooms"] }))
      .min(2, t("roomMinCharacter", { ns: ["rooms"] }))
      .max(50, t("roomMaxCaracter", { ns: ["rooms"] }))
      .required(t("roomNameRequired", { ns: ["rooms"] })),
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
    if (watchedInputValue?.roomId !== 0) {
      trigger();
    }
  }, [trigger]);

  const onSubmit = async (data: any) => {
    if (disabled) return;
    setDisabled(true);
    data.floorId = floorId;
    try {
      if (data?.roomId === 0) {
        const res = await AddRoom(data);
        if (res.status === 201) {
          showToast(t("roomCreated", { ns: ["rooms"] }), "success");
          updateList();
          handleDrawerClose();
        }
      } else {
        const res = await EditRoom(data);
        if (res.status === 200) {
          showToast(t("roomUpdated", { ns: ["rooms"] }), "success");
          updateList();
          handleDrawerClose();
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 400) {
        showToast(error?.response?.data?.message, "error");
      } else if (error?.response?.status === 500) {
        showToast("Room not created", "error");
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

export default RoomFormHandler;
