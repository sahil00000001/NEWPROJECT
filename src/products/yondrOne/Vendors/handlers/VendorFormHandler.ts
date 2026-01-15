import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useMemo, useState } from "react";
import { showToast } from "../../../../components/toast/Toast";
import { AddVendor, EditVendor } from "../providers/VendorsProvider";
import { useSelector } from "react-redux";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../../core/utilities/Regex";
const VendorFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["vendors"]);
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

  const currentSiteId = useSelector((store: any) => store.appState);

  const schema = yup.object().shape({
    name: yup
      .string()
      .matches(/^[a-zA-Z\s\-'./,<>&]*$/, t("vendorPattern", { ns: ["vendors"] }))
      .required(t("companynameRequired", { ns: ["vendors"] }))
      .max(50, t("companynameMaxLength", { ns: ["vendors"] }))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .trim(),

    address: yup
      .string()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(500, t("addressMaxLength", { ns: ["vendors"] }))
      .trim(),

    phone: yup
      .string()
      .nullable()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .max(
        15,
        t("PhoneNumberMaxLength", {
          ns: ["vendors"],
          field: "Phone Number",
          max: 15,
        })
      )
      .matches(/^[+0-9()\-\s]*$/, t("PhoneNumberInvalid", { ns: ["vendors"] }))
      .trim(),

    email: yup
      .string()
      .max(100, t("EmailMaxLength", { ns: ["vendors"] }))
      .test(
        "is-valid-email",
        t("EmailInvalid", { ns: ["vendors"] }),
        (value) =>
          !value ||
          /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)
      )
      .notRequired()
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

  const onSubmit = (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    data.siteId = currentSiteId?.currentSiteId;
    if (data?.id === 0) {
      AddVendor(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(t("vendorCreated", { ns: ["vendors"] }), "success");
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("vendor not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditVendor(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(t("vendorUpdated", { ns: ["vendors"] }), "success");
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
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    AddVendor,
  };
};

export default VendorFormHandler;
