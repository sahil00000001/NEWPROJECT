import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import Button from "../../../../components/formComponents/Button";
import CostFormHandler from "../../handlers/CostFormHandler";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";

const CostForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,

  ticketId,
  taskId,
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
  } = CostFormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
    ticketId,
    taskId,
  });

  const { t } = useTranslation(["common", "AllTickets", "home"]);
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
            {t("addMaintenaceCost", { ns: ["common", "AllTickets"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("editMaintenaceCost", { ns: ["common", "AllTickets"] })}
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
        <form onSubmit={handleSubmit(onSubmit)} id="maintenanceCostForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />

          <Box sx={{ display: "flex", gap: 2, marginTop: 1.1 }}>
            <CInput
              name="purchaseOrder"
              placeholder={`${t("poPlaceholder", {
                ns: ["AllTickets"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("pONumber", { ns: ["AllTickets"] })}`}
              isRequired = {true}
              maxLength={30}
              disabled={false}
            />

            <CInput
              name="additionalCost"
              placeholder={`${t("maintenaceCostPlaceholder", {
                ns: ["AllTickets"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("maintenaceCost", { ns: ["AllTickets"] })}`}
              isRequired = {true}
              disabled={false}
              maxLength={10}
            />
          </Box>
          <Box sx={{ display: "flex", gap: 2, marginTop: 1.1 }}>
            <CInput
              name="detail"
              placeholder={`${t("detailPlaceholder", {
                ns: ["AllTickets"],
              })}`}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={`${t("description", { ns: ["AllTickets"] })}`}
              isRequired = {true}
              maxLength={1000}
              multiline={true}
              rows={2}
              disabled={false}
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
            />
            <Button
              variant="contained"
              type="submit"
              form="maintenanceCostForm"
              label={t("save", { ns: ["common"] })}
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

export default CostForm;
