import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import LocationFormHandler from "../../handler/formHandlers/LocationFormHandler";
import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import { TestId } from "../../constants/SitesConstants";
const LocationForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  roomId,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    disabled,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = LocationFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    roomId,
  });
  const { t } = useTranslation(["common", "locations", "home"]);
  const colors = palette();
  const { siteName, buildingName, floorName, roomName } = useSelector(
    (state: RootState) => state.assetLocationState.locationData
  );
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Box sx={{ flex: "1 1 33%", display: "flex", alignItems: "center" }}>
          <Typography sx={{ fontWeight: "bold", whiteSpace: "nowrap" }}>
            {defaultValues.locationId === 0
              ? t("addNewLocation", { ns: ["locations"] })
              : t("editLocation", { ns: ["locations"] })}
          </Typography>
        </Box>

        <Box sx={{ flex: "2 1 67%", marginLeft: "10px" }}>
          <Typography
            sx={{
              fontWeight: "bold",
              color: colors.grey[600],
              fontSize: "13px",
              whiteSpace: "normal",
              wordWrap: "break-word",
              wordBreak: "break-all",
            }}
          >
            {t("site", { ns: ["sites"] })} ({siteName}) &gt;{" "}
            {t("building", { ns: ["buildings"] })} ({buildingName}) &gt;{" "}
            {t("floor", { ns: ["floors"] })} ({floorName}) &gt;{" "}
            {t("room", { ns: ["rooms"] })} ({roomName})
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "auto",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="locationForm">
          <input
            type="hidden"
            {...register("locationId")}
            name="locationId"
            value={defaultValues?.locationId}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="name"
              placeholder={`${t("locationNamePlaceholder", {
                ns: ["locations"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("locationName", { ns: ["locations"] })}`}
              isRequired ={true}
              maxLength={50}
              datatestid={TestId.locationName}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="siteLocationAlias"
              placeholder={`${t("siteLocationNamePlaceholder", {
                ns: ["locations"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("siteLocationAlias", { ns: ["locations"] })}`}
              maxLength={50}
              datatestid={TestId.siteLocationAlias}
            />
            <CInput
              name="clientLocationAlias"
              placeholder={`${t("clientLocationNamePlaceholder", {
                ns: ["locations"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("clientLocationAlias", { ns: ["locations"] })}`}
              maxLength={50}
              datatestid={TestId.clientLocationAlias}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["locations"],
              })}`}
              control={control}
              formData={defaultValues}
              rows={4}
              errors={errors}
              multiline={true}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["locations"] })}`}
              maxLength={500}
              datatestid={TestId.locationDescription}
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
              datatestid={TestId.cancelbtn}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="locationForm"
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty || disabled}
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
export default LocationForm;
