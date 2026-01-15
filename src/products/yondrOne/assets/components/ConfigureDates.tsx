import React from "react";
import { Box, colors } from "@mui/material";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import { useTranslation } from "react-i18next";
import { AssetConfirgureDatesProps } from "../modal/AssetsInterface";
import AssetConfigureDatesHandler from "./../handlers/assetConfigureDatesHandler";
import dayjs from "dayjs";
import { TestId } from "../constants/AssetsConstants";

const AssetConfigureDates: React.FC<AssetConfirgureDatesProps> = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
  AssetConfigureDates,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const { control, errors, dateFormat } = AssetConfigureDatesHandler({
    defaultValues,
    onInputChange,
    onFormStateChange,
  });

  return (
    <form>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CDatePicker
          name="warrantyStartDate"
          control={control}
          label={t("warrantyStartDate", { ns: ["assetregister"] })}
          formData={defaultValues}
          disabled={false}
          minDate={null}
          errors={errors}
          format={dateFormat}
          backgroundColor={colors.common.white}
          datatestid={TestId.warrantyStartDate}
        />
        <CDatePicker
          name="warrantyEndDate"
          control={control}
          autoClearCondition={!AssetConfigureDates?.warrantyStartDate}
          label={t("warrantyEndDate", { ns: ["assetregister"] })}
          formData={
            AssetConfigureDates?.warrantyStartDate === null
              ? null
              : defaultValues
          }
          disabled={!AssetConfigureDates?.warrantyStartDate}
          minDate={dayjs(
            AssetConfigureDates?.warrantyStartDate
              ? AssetConfigureDates?.warrantyStartDate
              : null
          ).add(1, "day")}
          errors={errors}
          format={dateFormat}
          backgroundColor={colors.common.white}
          datatestid={TestId.warrantyEndDate}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1, marginBottom: -1 }}>
        <CDatePicker
          name="installDate"
          control={control}
          label={t("installDate", { ns: ["assetregister"] })}
          formData={defaultValues}
          minDate={null}
          disabled={false}
          format={dateFormat}
          errors={errors}
          backgroundColor={colors.common.white}
          datatestid={TestId.installDate}
        />
        <CDatePicker
          name="deactivedDate"
          autoClearCondition={!AssetConfigureDates?.installDate}
          control={control}
          label={t("deActivationDate", { ns: ["assetregister"] })}
          formData={
            AssetConfigureDates?.installDate === null ? null : defaultValues
          }
          disabled={!AssetConfigureDates?.installDate}
          format={dateFormat}
          minDate={dayjs(
            AssetConfigureDates?.installDate
              ? AssetConfigureDates?.installDate
              : null
          ).add(1, "day")}
          errors={errors}
          backgroundColor={colors.common.white}
          datatestid={TestId.deactivedDate}
        />
      </Box>
    </form>
  );
};

export default AssetConfigureDates;
