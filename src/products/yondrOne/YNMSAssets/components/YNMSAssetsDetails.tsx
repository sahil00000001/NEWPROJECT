import React, { useEffect } from "react";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useWatch } from "react-hook-form";

import CInput from "../../../../components/formComponents/Input";
import { palette } from "../../../../theme/palette";
import AssetDetailsHandler from "../handlers/YNMSAssetsDetailsHandler";
import CSwitch from "../../../../components/formComponents/Switch";
import { TestId } from "../constants/YNMSAssetsConstants";
import CTextArea from "../../../../components/formComponents/TextArea";
import SearchableDropdown from "../../../../components/formComponents/SearchableDropdown";

const AssetDetails: React.FC<any> = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
  assetOptions,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const {
    errors,
    control,
    register,
    setValue,
  } = AssetDetailsHandler({
    defaultValues,
    onInputChange,
    onFormStateChange,
  });

  const descriptionValue = useWatch({ control, name: "description", defaultValue: "" });
  const DESCRIPTION_MAX_LENGTH = 200;

  // Auto-set Category to "Asset" (id: 1) on component mount
  useEffect(() => {
    const assetCategory = assetOptions?.["categories"]?.find(
      (cat: any) => cat.name.toLowerCase() === "asset"
    );

    // Auto-set category if not already set
    if (assetCategory && !defaultValues?.categoryId) {
      setValue("categoryId", assetCategory.id, { shouldValidate: true, shouldDirty: false });
    }
  }, [assetOptions, defaultValues?.categoryId, setValue]);

  return (
    <form>
      {/* Hidden field - auto-populated in background */}
      <input type="hidden" {...register("assetId")} name="assetId" value={0} />
      <input type="hidden" {...register("categoryId")} name="categoryId" />

      {/* Asset Name and Status */}
      <Box
        sx={{
          display: "flex",
          marginTop: 1,
        }}
      >
        <Box sx={{ flexGrow: 1 }}>
          <CInput
            name="assetName"
            placeholder={`${t("AssetNamePlaceholder", {
              ns: ["assetregister"],
            })}`}
            control={control}
            formData={defaultValues}
            errors={errors}
            backGroundColor={colors.common.white}
            label={`${t("AssetName", { ns: ["assetregister"] })}`}
            isRequired={true}
            maxLength={100}
            datatestid={TestId.assetName}
          />
        </Box>
        <Box sx={{ marginLeft: 1, marginTop: 0 }}>
          <CSwitch
            name="status"
            control={control}
            formData={defaultValues}
            errors={errors}
            labelPlacement="start"
            label={t("status", { ns: ["assetregister"] }) + "*"}
            datatestid={TestId.status}
          />
        </Box>
      </Box>

      {/* Asset Type Dropdown */}
      <Box sx={{ marginTop: 1 }}>
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="assetTypeId"
          control={control}
          isMultiple={false}
          formData={defaultValues}
          errors={errors}
          options={assetOptions?.assetTypes || []}
          label={t("assetType", { ns: ["assetregister"] })}
          backGroundColor={colors.common.white}
          datatestid={TestId.SelectAssetType}
          isRequired={true}
        />
      </Box>

      {/* Client Asset Alias and Site Asset Alias */}
      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CInput
          name="clientAssetAlias"
          placeholder={`${t("ClientAssetAliasPlaceholder", {
            ns: ["assetregister"],
          })}`}
          control={control}
          formData={defaultValues}
          errors={errors}
          backGroundColor={colors.common.white}
          label={`${t("ClientAssetAlias", {
            ns: ["assetregister"],
          })}`}
          maxLength={100}
          datatestid={TestId.ClientAssetAlias}
        />

        <CInput
          name="siteAssetAlias"
          placeholder={`${t("SiteAssetAliasPlaceholder", {
            ns: ["assetregister"],
          })}`}
          control={control}
          formData={defaultValues}
          errors={errors}
          backGroundColor={colors.common.white}
          label={`${t("SiteAssetAlias", { ns: ["assetregister"] })}`}
          maxLength={100}
          datatestid={TestId.SiteAssetAlias}
        />
      </Box>


      {/* Comments */}
      <Box sx={{ marginTop: 1 }}>
        <CTextArea
          name="comments"
          placeholder={``}
          control={control}
          formData={defaultValues}
          rows={2}
          errors={errors}
          backGroundColor={colors.common.white}
          label={`${t("Comments", { ns: ["assetregister"] })}`}
          maxLength={250}
          datatestid={TestId.Comments}
        />
      </Box>

      {/* Description */}
      <Box sx={{ marginTop: 4, marginBottom: 2 }}>
        <CTextArea
          name="description"
          placeholder={``}
          control={control}
          formData={defaultValues}
          rows={2}
          errors={errors}
          backGroundColor={colors.common.white}
          label={`${t("Description", { ns: ["assetregister"] })}`}
          maxLength={200}
          datatestid={TestId.Description}
        />
        {descriptionValue && descriptionValue.length > 0 && (
          <Box
            sx={{
              fontSize: '14px',
              textAlign: 'right',
              marginTop: '4px',
              color: (descriptionValue?.length || 0) >= 200 ? colors.error.main : colors.text.secondary,
              fontWeight: descriptionValue.length >= 200 ? '600' : 'normal'
            }}
          >
            {descriptionValue.length} / {DESCRIPTION_MAX_LENGTH}
          </Box>
        )}
      </Box>
    </form>
  );
};

export default AssetDetails;