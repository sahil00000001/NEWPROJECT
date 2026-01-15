import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { showToast } from "../../../../components/toast/Toast";
import { AddSlas, EditSlas } from "../providers/SlasProvider";
import {
  // Slas_EMAIL,
  // Slas_CONTACT_NAME,
  // Slas_NUMBER,
  // Slas_NAME,
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { useSelector } from "react-redux";

const SlasFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  assetDetails,
}: any) => {
  const { t } = useTranslation(["common"]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [_assetAssoUnasscoItems, setAssetAssoUnasscoItems] =
    useState<any>(assetDetails);
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const currentSiteId = useSelector((store: any) => store.appState);

  const schema = yup.object().shape({
    id: yup.number().required(),
    name: yup
      .string()
      .transform((value) => (typeof value === "string" ? value.trim() : value))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .required("Name is required")
      .max(
        50,
        t("maxLengthExceeded", {
          ns: ["Slass"],
          field: "Name",
          max: 50,
        })
      ),
    contactName: yup
      .string()
      .nullable()
      .transform((value) => (value?.trim() === "" ? null : value?.trim()))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(100, "Contact Name must not exceed 100 characters."),

    address: yup
      .string()
      .nullable()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .test(
        "no-html-tags",
        t("htmlTagsNotAllowed", {
          ns: ["common", "assetregister"],
          field: "Address",
        }),
        (value) => !value || !/<[^>]*>/g.test(value)
      )
      .transform((value) => (value?.trim() === "" ? null : value?.trim()))
      .max(
        100,
        t("maxLengthExceeded", {
          ns: ["Slass"],
          field: "Address",
          max: 100,
        })
      ),
    contactEmail: yup
      .string()
      .nullable()
      .transform((value) => (value?.trim() === "" ? null : value?.trim()))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(100, t("EmailMaxLength", { ns: ["users"] })),
    contactPhone: yup
      .string()
      .nullable()
      .transform((value) => (value?.trim() === "" ? null : value?.trim()))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(
        15,
        t("maxLengthNumber", {
          ns: ["Slass"],
          field: "Contact Number",
          max: 15,
        })
      ),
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
    if (watchedInputValue?.id !== 0) {
      trigger();
    }
  }, [trigger]);

  const onSubmit = (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    data.siteId = currentSiteId?.currentSiteId;

    if (data?.id === 0) {
      AddSlas(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(t("SlasCreated", { ns: ["Slass"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("Slas not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditSlas(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(t("SlasUpdated", { ns: ["Slass"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("vendor not updated", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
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
    setWarningDialogOpen,
    isSubmitting,
    register,
    handleSubmit,
    onSubmit,
    setAssetAssoUnasscoItems,
  };
};

export default SlasFormHandler;
