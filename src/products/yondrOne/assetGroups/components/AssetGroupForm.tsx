import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import AssetGroupFormHandler from "../handlers/AssetGroupFormHandler";
import Button from "../../../../components/formComponents/Button";
import QAutoComplete from "../../../../components/formComponents/QDropdown";
import { Controller } from "react-hook-form";
import TransferList from "../../../../components/formComponents/TransferList";
import { useAssetGroupsStyles } from "../AssetGroupsStyles";
import CTextArea from "../../../../components/formComponents/TextArea";
import { TestId } from "../constants/FormConstants";

const AssetGroupForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  assetDetails,
  assetType,
  assetLocation,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    assetAssoUnasscoItems,
    watchedInputValue,
    locationOptions,
    assetTypeLoading,
    locationLoading,
    assetTypeOptions,
    isSubmitting,
    associatedAssetsError,
    locationSearchTerm,
    assetTypeSearchTerm,

    setLocationSearchTerm,
    setAssetTypeSearchTerm,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = AssetGroupFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    assetDetails,
    assetType,
    assetLocation,
  });
  const { t } = useTranslation(["common", "assetGroups", "home"]);
  const colors = palette();
  const classes = useAssetGroupsStyles();
  return (
    <Box className={classes.formrootBox}>
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {defaultValues.id === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewAssetGroup", { ns: ["common", "assetGroups"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("EditAssetGroup", { ns: ["common", "assetGroups"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="assetsGroupForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <QAutoComplete
              options={assetTypeOptions || []}
              backGroundColor={colors.common.white}
              noOptionsText={`${t("NoAssetType", {
                ns: ["assetGroups"],
              })}`}
              defaultValues={defaultValues}
              searchTerm={assetTypeSearchTerm}
              setSearchTerm={setAssetTypeSearchTerm}
              name="assetTypeId"
              label={`${t("assetType", { ns: ["assetGroups"] })}`}
              isRequired={true}
              control={control}
              loading={assetTypeLoading}
              disabled={defaultValues.id !== 0}
              datatestid={TestId.assetType}
              crossIcon={true}
              triggerApiOnChange={false}
              selectByName={false}
              onBlur={() => setAssetTypeSearchTerm("")}
            />
            <CInput
              name="groupName"
              placeholder={`${t("assetGroupNamePlaceholder", {
                ns: ["assetGroups"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("groupName", { ns: ["assetGroups"] })}`}
              isRequired={true}
              datatestid={TestId.groupName}
              maxLength={100}
              disabled={!watchedInputValue?.assetTypeId}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <QAutoComplete
              options={locationOptions ? locationOptions : []}
              backGroundColor={colors.common.white}
              noOptionsText={`${t("NoLocations", {
                ns: ["assetregister"],
              })}`}
              defaultValues={defaultValues}
              searchTerm={locationSearchTerm}
              setSearchTerm={setLocationSearchTerm}
              name={`location`}
              label={`${t("location", { ns: ["assetGroups"] })}`}
              isRequired={true}
              control={control}
              loading={locationLoading}
              selectByName={true}
              disabled={!watchedInputValue?.assetTypeId}
              datatestid={TestId.location}
              onBlur={() => setLocationSearchTerm("")}
              crossIcon
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginBottom: 2 }}>
            <CTextArea
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["common", "assetGroups"],
              })}`}
              control={control}
              formData={defaultValues}
              rows={2}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["assetGroups"] })}`}
              maxLength={4000}
              disabled={!watchedInputValue?.assetTypeId}
              datatestid={TestId.description}
            />
          </Box>
          <Box sx={{ marginTop: 2, paddingTop: 2 }}>
            <Controller
              name="associatedAssetsId"
              control={control}
              render={({ field }) => {
                return (
                  <TransferList
                    data-testId={TestId.associatedAssetsId}
                    leftItems={assetAssoUnasscoItems?.associatedItems}
                    rightItems={assetAssoUnasscoItems?.unassciatedItems}
                    fieldName="associatedAssetsId"
                    value={field?.value}
                    onChange={(_fieldName, selectedItems) =>
                      field.onChange(selectedItems)
                    }
                    leftItemsLabel={t("associated", {
                      ns: ["assetGroups"],
                    })}
                    rightItemsLabel={t("unAssociated", {
                      ns: ["assetGroups"],
                    })}
                    collapseLabel={t("assets", { ns: ["assetGroups"] })}
                    isRequired={true}
                    disabled={!watchedInputValue?.assetTypeId}
                    error={associatedAssetsError}
                  />
                );
              }}
            />
          </Box>
        </form>
      </Box>

      <Box
        sx={{
          bottom: 0,
          left: 0,
          right: 0,
          padding: "16px",
          backgroundColor: colors.grey[100],
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="outlined"
          type="button"
          customStyle={{ marginRight: "8px" }}
          onClick={() => {
            isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
          }}
          label={t("cancel", { ns: ["common"] })}
          data-testId={TestId.cancelbtn}
        />
        <Button
          onClick={onSubmit}
          variant="contained"
          type="submit"
          form="assetsGroupForm"
          label={t("save", { ns: ["common"] })}
          disabled={!isValid || !isDirty || isSubmitting}
          data-testId={TestId.savebtn}
        />
      </Box>
      <DeleteConfirmationPopup
        open={warningDialogOpen}
        dialogCancelContent={dialogCancelContent}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={() => handleDrawerClose()}
        warning={true}
      />
    </Box>
  );
};

export default AssetGroupForm;
