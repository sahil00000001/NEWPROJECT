import React, { useEffect } from "react";
import { Box } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useWatch } from "react-hook-form";

import CInput from "../../../../components/formComponents/Input";
import { palette } from "../../../../theme/palette";
import AssetDetailsHandler from "../handlers/assetDetailsHandler";
import QAutoComplete from "../../../../components/formComponents/QDropdown";
import SearchableDropdown from "../../../../components/formComponents/SearchableDropdown";
import CheckBox from "../../../../components/formComponents/CheckBox";
import CSwitch from "../../../../components/formComponents/Switch";
import { TestId } from "../constants/AssetsConstants";
import { sortFunction } from "../../../../core/utilities/Misc";
import CTextArea from "../../../../components/formComponents/TextArea";

const AssetDetails: React.FC<any> = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
  assetOptions,
  parentAsset,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const {
    errors,
    control,
    FilterOption,
    loading,
    register,
    searchTerm,
    setSearchTerm,    
    setValue,
  } = AssetDetailsHandler({
    defaultValues,
    onInputChange,
    onFormStateChange,
    parentAsset,
    assetOptions, 
  });

  const watchedCategoryId = useWatch({
    control,
    name: "categoryId",
  });

   const descriptionValue = useWatch({ control, name: "description", defaultValue: "" });
   const DESCRIPTION_MAX_LENGTH = 200;

  const subQuantityInfo = React.useMemo(() => {
    if (!watchedCategoryId) return { shouldShow: false, number: "" };

    const selectedCategory = assetOptions?.["categories"]?.find((cat: any) => cat.id === watchedCategoryId);

    if (!selectedCategory?.name) return { shouldShow: false, number: "" };

    const categoryName = selectedCategory.name.toLowerCase().trim();
    const isSubComponent = categoryName.includes("sub-component");

    if (isSubComponent) {
      const match = categoryName.match(/(\d+)/); 
      const value = match ? match[1] : "";

      return { shouldShow: true, value };
    }

    return { shouldShow: false, value: "" };
  }, [watchedCategoryId, assetOptions]);
  const prevCategoryRef = React.useRef(watchedCategoryId);

  useEffect(() => {
    const prevCategory = prevCategoryRef.current;
    const currentCategory = watchedCategoryId;
    
    prevCategoryRef.current = currentCategory;
    
    if (prevCategory === undefined || prevCategory === currentCategory) {
      return; 
    }
    
    if (!subQuantityInfo.shouldShow) {
      setValue("quantity", null, { shouldValidate: false, shouldDirty: false, shouldTouch: false });
    }
    
  }, [watchedCategoryId, subQuantityInfo.shouldShow, setValue]);

  return (
    <form>

      {/* This is asset id. It is hidden and taken care by code automatically. */}
      <input type="hidden" {...register("assetId")} name="assetId" value={0} />
      {/* Asset Name */}
      <Box
        sx={{
          display: "flex",
          marginTop: 1,
        }}
      >
        {/* Input field for Asset Name */}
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
            isRequired = {true}
            maxLength={100}
            datatestid={TestId.assetName}
          />
        </Box>
        {/* Switch for selecting Active/Inactive */}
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
      {/* Parent Assets */}

      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="categoryId"
          backGroundColor={colors.common.white}
          control={control}
          handleDropdown={""}
          isMultiple={true}
          formData={defaultValues}
          datatestid={TestId.SelectAssetCategory}
          errors={errors}
          options={sortFunction(assetOptions?.["categories"], "name") ?? []}
          placeholder={`${t("SelectAssetCategory", {
            ns: ["assetregister"],
          })}`}
          label={`${t("category", { ns: ["assetregister"] })}`}
          isRequired ={true}
        />

        {subQuantityInfo.shouldShow ? (
          <CInput
            name="quantity"
            placeholder={`${t("EnterSubQuantity", {
              ns: ["assetregister"],
            })}`}
            control={control}
            formData={defaultValues}
            errors={errors}
            backGroundColor={colors.common.white}
            label={
              subQuantityInfo.number
                ? `${t("SubQuantity", { ns: ["assetregister"] })} ${subQuantityInfo.number}`
                : `${t("SubQuantity", { ns: ["assetregister"] })}`
            }
            type="number"
            maxLength={10}
            isRequired={true}
            datatestid={TestId.assetSubQuantity}
          />
        )  : (
            <SearchableDropdown
            errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
            name="assetTypeId"
            backGroundColor={colors.common.white}
            control={control}
            handleDropdown={""}
            isMultiple={true}
            formData={defaultValues}
            errors={errors}
            options={sortFunction(assetOptions?.["assetTypes"], "name") ?? []}
            datatestid={TestId.SelectAssetType}
            placeholder={`${t("SelectAssetType", {
              ns: ["assetregister"],
            })}`}
            label={`${t("AssetType", { ns: ["assetregister"] })}`}
            isRequired ={true}
          />
        )}
      </Box>

      {/* Asset Type dropdown - shows below when Sub-Quantity is visible */}
      {subQuantityInfo.shouldShow && (
        <Box sx={{ marginTop: 1 }}>
          <SearchableDropdown
            errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
            name="assetTypeId"
            backGroundColor={colors.common.white}
            control={control}
            handleDropdown={""}
            isMultiple={true}
            formData={defaultValues}
            errors={errors}
            options={sortFunction(assetOptions?.["assetTypes"], "name") ?? []}
            datatestid={TestId.SelectAssetType}
            placeholder={`${t("SelectAssetType", {
              ns: ["assetregister"],
            })}`}
            label={`${t("AssetType", { ns: ["assetregister"] })}`}
            isRequired ={true}
          />
        </Box>
      )}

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

      <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
        <CInput
          name="plantType"
          placeholder={`${t("PlantTypePlaceholder", {
            ns: ["assetregister"],
          })}`}
          control={control}
          formData={defaultValues}
          backGroundColor={colors.common.white}
          errors={errors}
          label={`${t("PlantType", { ns: ["assetregister"] })}`}
          maxLength={100}
          datatestid={TestId.plantType}
        />
        <SearchableDropdown
          errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
          name="manufacturerId"
          control={control}
          isMultiple={true}
          formData={defaultValues}
          errors={errors}
          options={sortFunction(assetOptions?.["manufacturers"], "name") ?? []}
          label={t("manufacturer", { ns: ["assetregister"] }) }
          isRequired = {true}
          backGroundColor={colors.common.white}
          datatestid={TestId.manufacturer}
        />
      </Box>
      <Box
        sx={{
          display: "flex",
          marginTop: 1,
        }}
      >
        <Box sx={{ flexGrow: 1 }}>
          <QAutoComplete
            options={FilterOption ? sortFunction(FilterOption, "name") : []}
            //  disabled={watchedInputValue?.isParent && true}
            backGroundColor={colors.common.white}
            noOptionsText={`${t("NoParentAssetFound", {
              ns: ["assetregister"],
            })}`}
            defaultValues={defaultValues}
            setSearchTerm={setSearchTerm}
            name={`parentAssetId`}
            label={`${t("ParentAsset", { ns: ["assetregister"] })}`}
            control={control}
            loading={loading}
            searchTerm={searchTerm}
            datatestid={TestId.ParentAsset}
            onBlur={() => setSearchTerm("")}
            crossIcon
          />
        </Box>

        {/* <Box sx={{ marginLeft: 1, marginTop: 1 }}>
          <CheckBox
            name="isParent"
            control={control}
            formData={defaultValues}
            errors={errors}
            labelPlacement="start"
            label={`${t("isParentLabel", { ns: ["assetregister"] })}`}
            datatestid={TestId.isParentLabel}
          />
        </Box> */}
      </Box>

    <Box
  sx={{
    display: "flex",
    marginTop: 1,
  }}
>
  <Box sx={{ flexGrow: 1 }}>
    <CInput
      name="sku"
      placeholder={`${t("skuPlaceholder", {
        ns: ["assetregister"],
      })}`}
      control={control}
      formData={defaultValues}
      errors={errors}
      backGroundColor={colors.common.white}
      label={`${t("sku", { ns: ["assetregister"] })}`}
      maxLength={50}
      datatestid={"sku"}
    />
  </Box>

  <Box sx={{ marginLeft: 1, marginTop: 1 }}>
    <CheckBox
      name="isClientAsset"
      control={control}
      formData={defaultValues}
      errors={errors}
      labelPlacement="start"
      label={`${t("ClientAsset", { ns: ["assetregister"] })}`}
      datatestid={"ClientAsset"}
    />
  </Box>

  {/* ADDED: Has Refrigerant Checkbox */}
  <Box sx={{ marginLeft: 1, marginTop: 1 }}>
    <CheckBox
      name="hasRefrigerant"
      control={control}
      formData={defaultValues}
      errors={errors}
      labelPlacement="start"
      label={`${t("hasRefrigerant", { ns: ["assetregister"] })}`}
      datatestid={"hasRefrigerant"}
    />
  </Box>
</Box>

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