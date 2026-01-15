import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";

import CInput from "../../../../components/formComponents/Input";
import { palette } from "../../../../theme/palette";
import SearchableDropdown from "../../../../components/formComponents/SearchableDropdown";
import AssetConditionCapacitiesHandler from "../handlers/AssetConditionCapacitiesHandler";
import { sortFunction } from "../../../../core/utilities/Misc";

const AssetConditionCapacities = ({
  onFormStateChange,
  onInputChange,
  defaultValues,
  assetOptions,
}: any) => {
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const {
    errors,
    control,
    capacityMetricOptions,
    currencySymbol,
    isCapacityEnabled,
  } = AssetConditionCapacitiesHandler({
    onFormStateChange,
    onInputChange,
    defaultValues,
    assetOptions,
  });

  return (
    <form>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <SearchableDropdown
          name="assetConditionId"
          backGroundColor={colors.common.white}
          control={control}
          formData={defaultValues}
          isMultiple={true}
          errors={errors}
          placeholder={`${t("SelectAssetCondition..", {
            ns: ["assetregister"],
          })}`}
          label={`${t("AssetCondition", { ns: ["assetregister"] })}`}
          isRequired ={true}
          options={assetOptions?.["assetConditions"] ?? []}
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
        />
        <CInput
          name="assetPurchasePrice"
          control={control}
          formData={defaultValues}
          label={`${t("AssetPurchasePrice", {
            ns: ["assetregister"],
          })}`}
          backGroundColor={colors.common.white}
          errors={errors}
          placeholder={`${t("AssetPurchasePrice", {
            ns: ["assetregister"],
          })}`}
          showAdornment={true}
          currencySymbol={currencySymbol}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CInput
          name="modelNo"
          placeholder={`${t("EnterModalNumber..", {
            ns: ["assetregister"],
          })}`}
          control={control}
          backGroundColor={colors.common.white}
          formData={defaultValues}
          errors={errors}
          label={`${t("modelNo", { ns: ["assetregister"] })}`}
          maxLength={20}
        />
        <CInput
          name="serialNumber"
          placeholder={`${t("EnterSerialNumber..", {
            ns: ["assetregister"],
          })}`}
          control={control}
          backGroundColor={colors.common.white}
          formData={defaultValues}
          errors={errors}
          label={`${t("SerialNumber", { ns: ["assetregister"] })}`}
          maxLength={20}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="refrigerantTypeId"
          control={control}
          handleDropdown={""}
          isMultiple={false}
          formData={defaultValues}
          errors={errors}
          placeholder={`${t("SelectRefrigerantType..", {
            ns: ["assetregister"],
          })}`}
          options={assetOptions?.["refrigerantTypes"] ?? []}
          backGroundColor={colors.common.white}
          label={`${t("RefrigerantType", {
            ns: ["assetregister"],
          })}`}
        />
        <CInput
          name="assetRating"
          control={control}
          backGroundColor={colors.common.white}
          formData={defaultValues}
          label={`${t("AssetRating", { ns: ["assetregister"] })}`}
          minLength={1}
          maxLength={1000}
          errors={errors}
          placeholder={`${t("AssetRating", { ns: ["assetregister"] })}`}
        />
      </Box>
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="capacityTypeId"
          control={control}
          handleDropdown={""}
          isMultiple={true}
          formData={assetOptions ?? []}
          placeholder={`${t("SelectCapacityType..", {
            ns: ["assetregister"],
          })}`}
          errors={errors}
          backGroundColor={colors.common.white}
          options={sortFunction(assetOptions?.["capacityTypes"], "name") ?? []}
          label={`${t("capacityType", { ns: ["assetregister"] })}`}
        />
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="capacityMetricId"
          control={control}
          handleDropdown={""}
          isMultiple={true}
          formData={defaultValues}
          errors={errors}
          placeholder={`${t("SelectCapacityMetric..", {
            ns: ["assetregister"],
          })}`}
          backGroundColor={colors.common.white}
          options={capacityMetricOptions ?? []}
          label={`${t("CapacityMetric", { ns: ["assetregister"] })}`}
        />
      </Box>

      <Box sx={{ marginTop: 1, marginBottom: -2 }}>
        {" "}
        <CInput
          name="capacity"
          control={control}
          backGroundColor={colors.common.white}
          formData={defaultValues}
          label={`${t("Capacity", { ns: ["assetregister"] })}`}
          errors={errors}
          minLength={1}
          placeholder={`${t("Capacity", { ns: ["assetregister"] })}`}
          disabled={!isCapacityEnabled}
        />
      </Box>
    </form>
  );
};

export default AssetConditionCapacities;
