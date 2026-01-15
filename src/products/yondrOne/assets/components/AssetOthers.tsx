import React from "react";
import { Box, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { TestId } from "../constants/AssetsConstants";
import { palette } from "../../../../theme/palette";
import { AssetOthersProps } from "../modal/AssetsInterface";
import CSearchableDropdown from "../../../../components/formComponents/SearchableDropdown";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import AssetOthersHandler from "./../handlers/assetOtherHandler";
import CInput from "../../../../components/formComponents/Input";

const AssetOthers: React.FC<AssetOthersProps> = ({
  options,
  onFormStateChange,
  defaultValues,
  onInputChange,
}) => {
  const { control, errors, adjustedYearOfReplacement } = AssetOthersHandler({
    defaultValues,
    onInputChange,
    onFormStateChange,
  });
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();

  return (
    <form>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CInput
          name="expectedLifeCycleInYears"
          control={control}
          formData={defaultValues}
          backGroundColor={colors.common.white}
          label={`${t("expectedLifeCycleInYears", { ns: ["assetregister"] })}`}
          maxLength={100}
          showAdornment={false}
          errors={errors}
          placeholder={`${t("expectedLifeCycleInYears", {
            ns: ["assetregister"],
          })}`}
          datatestid={TestId.expectedLifeCycleInYears}
        />
        <CDatePicker
          name="replacementYear"
          control={control}
          format={`MMMM/YYYY`}
          views={["month", "year"]}
          errors={errors}
          label={t("replacementYear", { ns: ["assetregister"] })}
          formData={defaultValues}
          disabled={false}
          backgroundColor={colors.common.white}
          datatestid={TestId.replacementYear}
          placeholder={"Month/Year"}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CSearchableDropdown
          name="varFactorExtEnv"
          control={control}
          formData={defaultValues?.varFactorExtEnv}
          errors={errors}
          label={`${t("variationFactor1", {
            ns: ["assetregister"],
          })}`}
          options={options ?? []}
          errorMessage={""}
          isMultiple={false}
          backGroundColor={colors.common.white}
          datatestid={TestId.varFactorExtEnv}
        />
        <CSearchableDropdown
          name="varFactorIntEnv"
          control={control}
          formData={defaultValues?.varFactorIntEnv}
          errors={errors}
          label={`${t("variationFactor2", {
            ns: ["assetregister"],
          })}`}
          options={options ?? []}
          errorMessage={""}
          isMultiple={true}
          backGroundColor={colors.common.white}
          datatestid={TestId.varFactorIntEnv}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CSearchableDropdown
          name="varFactorTech"
          control={control}
          formData={defaultValues?.varFactorTech}
          errors={errors}
          label={`${t("variationFactor3", {
            ns: ["assetregister"],
          })}`}
          options={options ?? []}
          errorMessage={""}
          isMultiple={false}
          backGroundColor={colors.common.white}
          datatestid={TestId.variationFactor3}
        />
        <CSearchableDropdown
          name="varFactorHrsOperation"
          control={control}
          formData={defaultValues?.varFactorHrsOperation}
          errors={errors}
          label={`${t("variationFactor4", {
            ns: ["assetregister"],
          })}`}
          options={options ?? []}
          errorMessage={""}
          isMultiple={false}
          backGroundColor={colors.common.white}
          datatestid={TestId.variationFactor4}
        />
      </Box>

      <Box sx={{ display: "flex", gap: 2, width: "100%", marginTop: 1, marginBottom: -1 }}>
        <CSearchableDropdown
          name="varFactorMaint"
          control={control}
          formData={defaultValues?.varFactorMaint}
          errors={errors}
          label={`${t("variationFactor5", {
            ns: ["assetregister"],
          })}`}
          options={options ?? []}
          errorMessage={""}
          isMultiple={false}
          backGroundColor={colors.common.white}
          datatestid={TestId.variationFactor5}
        />
        <Box sx={{ width: "100%" }}>
          <TextField
            disabled
            sx={{
              "&.MuiFormControl-root": {
                width: "100%",
              },
            }}
            InputProps={{
              sx: {
                borderRadius: "10px",
                width: "100%",
                height: "54px",
                background: colors.common.white,
              },
            }}
            label={`${t("adjustedYearOfReplacement", {
              ns: ["assetregister"],
            })}`}
            name="adjustedYearOfReplacement"
            id="outlined-disabled"
            defaultValue={
              adjustedYearOfReplacement ? adjustedYearOfReplacement : ""
            }
            value={adjustedYearOfReplacement ? adjustedYearOfReplacement : ""}
          />
        </Box>
      </Box>
    </form>
  );
};

export default AssetOthers;
