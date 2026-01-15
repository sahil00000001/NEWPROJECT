import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import ManufacturerFormHandler from "../handlers/ManufacturerFormHandler";
import { TestId } from "../constants/FormConstants";

const ManufacturersForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  assetDetails,
  assetType,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    setWarningDialogOpen,
    register,
    isSubmitting,
    onSubmit,
    handleSubmit,
  } = ManufacturerFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    assetDetails,
    assetType,
  });
  const { t } = useTranslation(["common", "manufacturers", "home"]);
  const colors = palette();
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {defaultValues?.id === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewManufacturer", { ns: ["common", "manufacturers"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("editManufacturer", { ns: ["common", "manufacturers"] })}
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "auto",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="manufacturerForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="name"
              placeholder={`${t("namePlaceholder", {
                ns: ["manufacturers"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("name", { ns: ["manufacturers"] })}`}
              isRequired = {true}
              maxLength={50}
              disabled={false}
              datatestid={TestId.name}
            />

            <CInput
              name="contactName"
              placeholder={`${t("contactNamePlaceholder", {
                ns: ["manufacturers"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("contactName", { ns: ["manufacturers"] })}`}
              maxLength={100}
              disabled={false}
              datatestid={TestId.contactName}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 2, marginTop: 1.1 }}>
            <CInput
              name="contactPhone"
              placeholder={`${t("contactNumberPlaceholder", {
                ns: ["manufacturers"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("contactNumber", { ns: ["manufacturers"] })}`}
              maxLength={15}
              disabled={false}
              datatestid={TestId.contactPhone}
            />

            <CInput
              name="contactEmail"
              placeholder={`${t("contactEmailPlaceholder", {
                ns: ["manufacturers"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("contactEmail", { ns: ["manufacturers"] })}`}
              maxLength={100}
              disabled={false}
              datatestid={TestId.contactEmail}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 1.1 }}>
            <CInput
              name="address"
              placeholder={``}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("address", { ns: ["manufacturers"] })}`}
              maxLength={100}
              multiline={true}
              rows={2}
              disabled={false}
              datatestid={TestId.address}
            />
          </Box>
          <Box
            sx={{
              position: "absolute",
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
              datatestid={TestId.cancelbtn}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="manufacturerForm"
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty || isSubmitting}
              datatestid={TestId.savebtn}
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

export default ManufacturersForm;
