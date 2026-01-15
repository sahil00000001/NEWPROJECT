import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getUserDateFormat } from "../../../../components/dateFormat/DateFromat";

const AssetConfigureDatesHandler = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const assetSchema = yup.object().shape({
    warrantyStartDate: yup
      .date()
      .nullable()
      .notRequired()
      .test(
        'start-before-end',
        t("warrantyStartDateValidation", { ns: ["assetregister"] }) || 
          "Start date cannot be after end date",
        function(startDate) {
          const endDate = this.parent.warrantyEndDate;
          if (startDate && endDate) {
            return startDate < endDate;
          }
          return true;
        }
      ),
    warrantyEndDate: yup
      .date()
      .min(
        yup.ref("warrantyStartDate"),
        t("EndStartDate", { ns: ["assetregister"] })
      )
      .nullable()
      .notRequired()
      .test(
        'end-after-start',
        t("warrantyEndDateValidation", { ns: ["assetregister"] }) || 
          "End date cannot be before start date",
        function(endDate) {
          const startDate = this.parent.warrantyStartDate;
          // Only validate if both dates exist
          if (startDate && endDate) {
            return endDate > startDate;
          }
          return true;
        }
      ),
    installDate: yup
      .date()
      .nullable()
      .notRequired(),
    deactivedDate: yup
      .date()
      .nullable()
      .notRequired()
      .test(
        'deactive-after-install',
        t("EndStartDate", { ns: ["assetregister"] }),
        function(deactivedDate) {
          const installDate = this.parent.installDate;
          if (installDate && deactivedDate) {
            return deactivedDate >= installDate;
          }
          return true;
        }
      ),
  });

  const {
    register,
    control,
    reset,
    watch,
    formState: { errors, isValid, isDirty },
    trigger,
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });
  const watchedValues = watch();
    const watchedWarrantyStartDate = watch('warrantyStartDate');
  const watchedWarrantyEndDate = watch('warrantyEndDate');
  useEffect(() => {
    if (watchedWarrantyEndDate) {
      trigger('warrantyStartDate');
    }
  }, [watchedWarrantyEndDate, trigger]);

  useEffect(() => {
    if (watchedWarrantyStartDate) {
      trigger('warrantyEndDate');
    }
  }, [watchedWarrantyStartDate, trigger]);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
  }, []);

  useEffect(() => {
    onInputChange(watchedValues);
  }, [watchedValues, onInputChange]);

  useEffect(() => {
    onFormStateChange({
      isValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty, onFormStateChange]);

  return {
    errors,
    isValid,
    isDirty,
    watchedInputValue: watchedValues,
    control,
    dateFormat,
    register,
  };
};

export default AssetConfigureDatesHandler;