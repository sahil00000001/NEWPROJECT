import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import CInput from "../../../../components/formComponents/Input";
import BuildingFormHandler from "../../handler/formHandlers/BuildingFormHandler";
import { TestId } from "../../constants/SitesConstants";

const BuildingForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  siteName,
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
  } = BuildingFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    siteName,
  });

  const { t } = useTranslation(["common", "buildings", "home"]);
  const colors = palette();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {defaultValues.buildingId === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("addNewBuilding", { ns: ["buildings"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("editBuilding", { ns: ["buildings"] })}
          </Typography>
        )}
        <Typography
          sx={{ fontWeight: "bold", color: colors.grey[600], fontSize: "13px" }}
        >
          {t("site", { ns: ["sites"] })}({siteName})
        </Typography>
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "auto",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="buildingForm">
          <input
            type="hidden"
            {...register("buildingId")}
            name="buildingId"
            value={defaultValues?.buildingId}
          />
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="name"
              placeholder={`${t("buildingNamePlaceholder", {
                ns: ["buildings"],
              })}`}
              control={control}
              datatestid={TestId.buildingname}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("buildingName", { ns: ["buildings"] })}`}
              isRequired = {true}
              maxLength={50}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 0 }}>
            <CInput
              name="description"
              placeholder={`${t("DescriptionPlaceholder", {
                ns: ["buildings"],
              })}`}
              control={control}
              formData={defaultValues}
              datatestid={TestId.buildingdescription}
              rows={4}
              errors={errors}
              multiline={true}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["buildings"] })}`}
              maxLength={500}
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
              datatestid={TestId.savebtn}
              type="submit"
              form="buildingForm"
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

export default BuildingForm;
