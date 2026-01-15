import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import AssetTypeFormHandler from "../handlers/AssetTypeFormHandler";
import { useAssetTypeStyle } from "../AssetTypeStyles";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import { CRITICAL, NON_CRITICAL } from "../constants/AssetTypesConstant";

const AssetTypeForm: React.FC<any> = ({
  defaultValues,
  disciplines,
  handleDrawerClose,
  updateList,
  permissionDetails,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = AssetTypeFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    permissionDetails,
  });
  const { t } = useTranslation(["common", "assetTypes"]);
  const colors = palette();
  const classes = useAssetTypeStyle();
  return (
    <Box className={classes.assetTypeformContainer}>
      <Box className={classes.assetTypeforminnerContainer}>
        {defaultValues.id === 0 ? (
          <Typography className={classes.assetTypeformtitle}>
            {t("addNewAssetType", { ns: ["common", "assetTypes"] })}
          </Typography>
        ) : (
          <Typography className={classes.assetTypeformtitle}>
            {t("EditAssetType", { ns: ["common", "assetTypes"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="assetTypeForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes.assetTypeInputBox1}
          sx={{marginBottom: "10px !important", marginTop: "0px !important"}}>
            <CInput
              name="maintenancePlan"
              placeholder={t("maintenancePlanPlaceholder", {
                ns: ["assetTypes"],
              })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={t("maintenancePlan", { ns: ["assetTypes"] })}
              isRequired = {true}
            />
            <CInput
              name="assetType"
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={t("assetTypeName", { ns: ["assetTypes"] })}
              placeholder={t("enterassetTypeName", { ns: ["assetTypes"] })}
              isRequired = {true}
              maxLength={100}
              disabled={defaultValues.id !== 0}
            />
          </Box>
          <Box 
            sx = {{marginBottom: "10px"}}>
            <CInput
              name="description"
              placeholder={t("enterdescription", { ns: ["assetTypes"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              maxLength={500}
              label={t("description", { ns: ["assetTypes"] })}
            />
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box sx={{ flex: "0 0 49%" }}>
              <CAutocomplete
                {...register("disciplineId")}
                name="disciplineId"
                label={`${
                  t("Discipline", { ns: ["assetTypes"] }) || "Discipline"
                }`}
                control={control}
                options={disciplines}
                isRequired = {true}
                defaultValue={defaultValues?.disciplineId}
                multiple={false}
              />
            </Box>
            <Box sx={{ flex: "0 0 48%" }}>
              <CAutocomplete
                name="businessCritical"
                control={control}
                defaultValue={defaultValues?.businessCritical}
                // datatestid={TestId?.businessCritical}
                label={`${t("businessCritical", { ns: ["assetTypes"] })}`}
                options={[
                  { id: CRITICAL, name: "Critical" },
                  { id: NON_CRITICAL, name: "Non-Critical" },
                ]}
                multiple={false}
                isRequired = {true}
              />
            </Box>
          </Box>

          <Box className={classes.assetTypebtncontainer}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["assetTypes"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="assetTypeForm"
              label={t("save", { ns: ["assetTypes"] })}
              disabled={!isValid || !isDirty || isSubmitting}
            />
          </Box>
        </form>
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

export default AssetTypeForm;
