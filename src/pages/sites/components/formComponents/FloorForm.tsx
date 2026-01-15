import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import FloorFormHandler from "../../handler/formHandlers/FloorFormHandler";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { TestId } from "../../constants/SitesConstants";
const FloorForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  buildingId,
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
    onSubmit,
    handleSubmit,
    disabled,
  } = FloorFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    buildingId,
  });
  const { t } = useTranslation(["common", "floors", "home"]);
  const colors = palette();
  const { siteName, buildingName } = useSelector(
    (state: RootState) => state.assetLocationState.locationData
  );
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: `1px solid ${colors.grey[300]}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {defaultValues.floorId === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewFloor", { ns: ["floors"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("editFloor", { ns: ["floors"] })}
          </Typography>
        )}

        <Typography
          sx={{ fontWeight: "bold", color: colors.grey[600], fontSize: "13px" }}
        >
          <Typography
            sx={{
              fontWeight: "bold",
              color: colors.grey[600],
              fontSize: "13px",
            }}
          >
            {t("site", { ns: ["sites"] })} ({siteName}) &gt;{" "}
            {t("building", { ns: ["buildings"] })} ({buildingName})
          </Typography>
        </Typography>
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px", 
          overflowY: "auto",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="floorForm">
          <input
            type="hidden"
            {...register("floorId")}
            name="floorId"
            value={defaultValues?.buildingId}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="name"
              placeholder={`${t("floorNamePlaceholder", {
                ns: ["floors"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("floorName", { ns: ["floors"] })}`}
              isRequired = {true}
              maxLength={20}
              datatestid={TestId.floorname}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["floors"],
              })}`}
              control={control}
              formData={defaultValues}
              rows={4}
              errors={errors}
              multiline={true}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["floors"] })}`}
              maxLength={500}
              datatestid={TestId.floorDescription}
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
              datatestid={TestId.cancelbtn}
              customStyle={{ marginRight: "8px" }}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              datatestid={TestId.savebtn}
              variant="contained"
              type="submit"
              form="floorForm"
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty || disabled}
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
export default FloorForm;
