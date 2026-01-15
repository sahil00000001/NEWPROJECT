import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import RoomFormHandler from "../../handler/formHandlers/RoomFormHandler";
import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import { TestId } from "../../constants/SitesConstants";
const RoomForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  floorId,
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
  } = RoomFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    floorId,
  });
  const { t } = useTranslation(["common", "rooms", "home"]);
  const colors = palette();
  const { siteName, buildingName, floorName,  } = useSelector(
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
        {defaultValues.roomId === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewRoom", { ns: ["rooms"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("editRoom", { ns: ["rooms"] })}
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
            {t("building", { ns: ["buildings"] })} ({buildingName}) &gt;{" "}
            {t("floor", { ns: ["floors"] })} ({floorName})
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
        <form onSubmit={handleSubmit(onSubmit)} id="roomForm">
          <input
            type="hidden"
            {...register("roomId")}
            name="roomId"
            value={defaultValues?.roomId}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="name"
              placeholder={`${t("roomNamePlaceholder", {
                ns: ["rooms"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("roomName", { ns: ["rooms"] })}`}
              isRequired ={true}
              maxLength={50}
              datatestid={TestId.roomName}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["rooms"],
              })}`}
              control={control}
              formData={defaultValues}
              rows={4}
              errors={errors}
              multiline={true}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["rooms"] })}`}
              maxLength={500}
              datatestid={TestId.roomDescription}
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
              datatestid={TestId.savebtn}
              form="roomForm"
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
export default RoomForm;
