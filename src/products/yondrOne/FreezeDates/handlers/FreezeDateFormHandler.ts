import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { useEffect, useMemo, useState } from "react";
import { showToast } from "../../../../components/toast/Toast";
import {
  AddFreezeDate,
  EditFreezeDate,
} from "../providers/FreezeDatesProvider";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import { SINGLE_SPACE_BETWEEN_WORDS } from "../../../../core/utilities/Regex";
dayjs.extend(isSameOrAfter);
import { getUserDateFormat } from "../../../../components/dateFormat/DateFromat";

const FreezeDateFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "freezedates"]);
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
  const today = dayjs().startOf("day");

  const schema = yup.object().shape({
    clientReference: yup
  .string()
  .matches(SINGLE_SPACE_BETWEEN_WORDS, {
    message: t("singleSpaceBetweenWords", {
      ns: ["common", "assetregister"],
    }),
    excludeEmptyString: true,
  })
  .required(t("clientReferenceIdRequired", { ns: ["freezedates"] }))
  .min(5, t("clientReferenceIdMinLength", { ns: ["freezedates"] }))
  .matches(/^[a-zA-Z0-9\s]*$/, t("alphanumericOrSpaceOnly", { ns: ["freezedates"] }))
  .test(
    'max-length-numeric',
    t("maxNumericLength", { ns: ["freezedates"] }),
    function(value) {
      if (!value) return true;
      if (/^\d+$/.test(value)) {
        return value.length <= 12;
      }
      return true;
    }
  )
  .test(
    'max-length-mixed',
    t("clientReferenceIdMaxLength", { ns: ["freezedates"] }),
    function(value) {
      if (!value) return true;
      if (!/^\d+$/.test(value)) {
        return value.length <= 20;
      }
      return true;
    }
  )
  .trim(),
  startDate: yup
    .mixed()
    .transform((value) => (!value ? null : value))
    .required(t("startDateRequired", { ns: ["freezedates"] }))
    .test(
      "not-in-past",
      t("startDateNotPast", { ns: ["freezedates"] }),
      function (value) {
        if (!value) return false;
        const selectedDate = dayjs(value as string | Date).startOf("day");
        if (selectedDate.isBefore(today)) return false;

        const { endDate } = this.parent;
        if (endDate) {
          const end = dayjs(endDate).startOf("day");
          return selectedDate.isSameOrBefore(end);
        }

        return true;
      }
    ),

  endDate: yup
    .mixed()
    .transform((value) => (!value ? null : value))
    .required(t("endDateRequired", { ns: ["freezedates"] }))
    .test(
      "not-in-past",
      t("endDateNotPast", { ns: ["freezedates"] }),
      function (value) {
        if (!value) return false;
        const selectedDate = dayjs(value as string | Date).startOf("day");
        if (selectedDate.isBefore(today)) return false;
        const { startDate } = this.parent;
        if (startDate) {
          const start = dayjs(startDate).startOf("day");
          return selectedDate.isSameOrAfter(start);
        }
        return true;
      }
    ),
    name: yup
      .string()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .matches(/^[a-zA-Z0-9\s\-\.,]*$/, t("namepattern", { ns: ["freezedates"] }))
      .required(t("reasonRequired", { ns: ["freezedates"] }))
      .min(3, t("reasonMinLength", { ns: ["freezedates"] }))
      .max(255, t("reasonMaxLength", { ns: ["freezedates"] }))
      .trim(),

    file: yup.mixed().nullable(),
    siteId: yup.number().required(),
  });

  const processedDefaultValues = useMemo(() => {
    if (!defaultValues) return {};

    return {
      ...defaultValues,
      startDate: defaultValues.startDate || null,
      endDate: defaultValues.endDate || null,
      siteId: currentSiteId?.currentSiteId || defaultValues.siteId,
    };
  }, [defaultValues, currentSiteId?.currentSiteId]);

  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: processedDefaultValues,
  });
    const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  useEffect(() => {
    if (defaultValues) {
      reset(processedDefaultValues);
    }
  }, [defaultValues, processedDefaultValues, reset]);
  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
  }, []);
  const onSubmit = async (data: any) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const processedData = { ...data };
      processedData.siteId = currentSiteId?.currentSiteId;

      // Format dates correctly
      if (processedData.startDate) {
        processedData.startDate = dayjs(processedData.startDate).format(
          "YYYY-MM-DD"
        );
      }

      if (processedData.endDate) {
        processedData.endDate = dayjs(processedData.endDate).format(
          "YYYY-MM-DD"
        );
      }

      const formData = new FormData();
      Object.keys(processedData).forEach((key) => {
        if (
          !key.startsWith("_") &&
          key !== "file" &&
          key !== "fileName" &&
          key !== "filePath"
        ) {
          formData.append(
            key,
            processedData[key] !== null ? processedData[key] : ""
          );
        }
      });
      if (
        processedData.id &&
        (!processedData.file || !(processedData.file instanceof File))
      ) {
        if (processedData.filePath) {
          formData.append("filePath", processedData.filePath);
        }
      }
      if (processedData.file && typeof processedData.file === "object") {
        formData.append("file", processedData.file);
      }
      let response;
      if (!processedData?.id || processedData?.id === 0) {
        response = await AddFreezeDate(formData);
        if (response?.status === 201) {
          showToast(t("FreezeDateCreated", { ns: ["freezedates"] }), "success");
          updateList();
          handleDrawerClose();
        }
      } else {
        response = await EditFreezeDate(formData);
        if (response?.status === 200) {
          showToast(t("freezeDateUpdated", { ns: ["freezedates"] }), "success");
          updateList(response.data);
          handleDrawerClose();
        }
      }
    } catch (error: any) {
      showToast(t("unexpectedError", { ns: ["freezedates"] }), "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const watchedInputValue = watch(defaultValues);
  const startDate = watch("startDate");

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
    startDate,
    dateFormat,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    watch,
    setValue,
  };
};
export default FreezeDateFormHandler;
