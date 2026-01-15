import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import {
  AddMaintenanceCost,
  EditMaintenanceCost,
} from "../providers/TicketsProvider";
import { showToast } from "../../../components/toast/Toast";
import {
  CostFormHandlerProps,
  CostFormValues,
} from "../model/TicketsInterface";

const CostFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  ticketId,
  taskId,
}: CostFormHandlerProps) => {
  const { t } = useTranslation(["common"]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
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
    purchaseOrder: yup
      .string()
      .trim()
      .required(t("purchaseOrderRequired", { ns: ["AllTickets"] }))

      .matches(/^[a-zA-Z0-9 ]*$/, t("poNumberPattern", { ns: ["AllTickets"] }))
      .matches(
        /^(?!.* {2}).*$/,
        "PO Number must not contain consecutive spaces."
      )

      .max(
        30,
        t("maxLengthExceeded", {
          ns: ["common", "assetregister"],
          field: "Purchase Order",
          max: 30,
        })
      ),

    additionalCost: yup
      .number()
      .typeError(t("costvalidation", { ns: ["AllTickets"] }))
      .required(t("costRequired", { ns: ["AllTickets"] }))
      .min(0, t("costNegative", { ns: ["AllTickets"] }))
      .test(
        "no-spaces",
        t("No spaces allowed.", { ns: ["AllTickets"] }), // <-- custom message
        (value) => !/\s/.test(value?.toString() ?? "")
      )
      .test(
        "max-two-decimals",
        t("costDecimalValidation", { ns: ["AllTickets"] }),
        (value) => /^\d+(\.\d{1,2})?$/.test(value?.toString() ?? "")
      ),
    detail: yup
      .string()
      .required(t("descriptionRequired", { ns: ["AllTickets"] }))
      .test(
        "no-html-tags",
        t("htmlTagsNotAllowed", {
          ns: ["common", "assetregister"],
          field: "detail",
        }),
        (value) => !value || !/<[^>]*>/g.test(value)
      )
      .matches(
        /^(?!.* {2}).*$/,
        "Description must not contain consecutive spaces."
      )
      .transform((value) => (value?.trim() === "" ? null : value?.trim()))
      .max(
        1000,
        t("maxLengthExceeded", {
          ns: ["manufacturers"],
          field: "Detail",
          max: 1000,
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
  } = useForm<CostFormValues>({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch();
  useEffect(() => {
    if (watchedInputValue?.id !== 0) {
      trigger();
    }
  }, [trigger]);

  const onSubmit = (data: CostFormValues) => {
    data.taskId = taskId;
    data.ticketId = ticketId;
    if (data?.id === 0) {
      AddMaintenanceCost(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(
              t("maintenaceCostAddedSuccessfully", {
                ns: ["AllTickets"],
              }),
              "success"
            );
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast(
              t("maintenaceCostNotCreated", {
                ns: ["AllTickets"],
              }),
              "error"
            );
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditMaintenanceCost(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(
              t("maintenaceCostUpdatedSuccessfully", {
                ns: ["AllTickets"],
              }),
              "success"
            );
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast(
              t("maintenaceCostNotCreated", {
                ns: ["AllTickets"],
              }),
              "error"
            );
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
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
  };
};

export default CostFormHandler;
