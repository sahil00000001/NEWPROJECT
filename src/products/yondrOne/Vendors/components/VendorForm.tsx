import { Box, Typography } from "@mui/material";
import VendorFormHandler from "../handlers/VendorFormHandler";
import { useVendorsStyles } from "../VendorsStyle";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
const VendorForm: React.FC<any> = ({
  handleDrawerClose,
  defaultValues,
  updateList,
  permissionDetails,
}: any) => { 
  const {
    register,
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    onSubmit,
    handleSubmit,
  } = VendorFormHandler({
    handleDrawerClose,
    defaultValues,
    updateList,
    permissionDetails,
  });
  const { t } = useTranslation(["vendors"]);
  const colors = palette();
  const classes = useVendorsStyles();

  return (
    <Box className={classes.vendorformcontainer}>
      <Box className={classes.vendorforminnercontainer}>
        {defaultValues?.id === 0 ? (
          <Typography 
          sx={{  fontWeight: "bold"}}
          className="vendorformtypography">
            {t("addNewVendors", { ns: ["vendors"] })}
          </Typography>
        ) : (
          <Typography
          sx={{  fontWeight: "bold"}}
           className="vendorformtypography">
            {t("editVendor", { ns: ["vendors"] })}
          </Typography>
        )}
      </Box>
      <Box className={classes.formContainer}>
        <form onSubmit={handleSubmit(onSubmit)} id="vendorForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box className={classes.inputGroup}
          sx ={{marginTop : "-1px !important"}}>
            <CInput
              name="name"
              placeholder={`${t("companyNamePlaceholder", {
                ns: ["vendors"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("companyName", { ns: ["vendors"] })}`}
              isRequired ={true}
              maxLength={50}
            />

            <CInput
              name="address"
              placeholder={`${t("vendorAddressPlaceholder", {
                ns: ["vendors"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("vendorAddress", { ns: ["vendors"] })}`}
              maxLength={100}
              disabled={false}
            />
          </Box>

          <Box className={classes.inputGroup}>
            <CInput
              name="phone"
              placeholder={`${t("PhonePlaceholder", {
                ns: ["vendors"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("phone", { ns: ["vendors"] })}`}
              maxLength={15}
              disabled={false}
            />

            <CInput
              name="email"
              control={control}
              placeholder={`${t("EmailPlaceholder", {
                ns: ["vendors"],
              })}`}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              disabled={false}
              label={`${t("email", { ns: ["vendors"] })}`}
              maxLength={100}
            />
          </Box>

          <Box className={classes.vendorButtons}>
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["vendors"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="vendorForm"
              label={t("save", { ns: ["vendors"] })}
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
export default VendorForm

