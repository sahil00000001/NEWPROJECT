import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";

import Button from "../../../../components/formComponents/Button";

import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import RelationFormHandler from "../../handlers/Relations/RelationFormHandler";
import QAutoComplete from "../../../../components/formComponents/QDropdown";

const RelationForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  ticketId,
  taskId,
}: any) => {
  const {
    control,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    isSubmitting,
    setWarningDialogOpen,
    onSubmit,
    handleSubmit,
    relationSearchTerm,
    relationOptions,
    relationLoading,
    setrelationSearchTerm,
  } = RelationFormHandler({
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
        <Typography sx={{ fontWeight: "bold" }}>
          {t("addRelation", { ns: ["common", "AllTickets"] })}
        </Typography>
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "auto",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="relationForm">
          <Box sx={{ display: "flex", gap: 2, marginTop: 1.1 }}>
            <QAutoComplete
              placeholder="Search Ticket ID..."
              options={relationOptions || []}
              backGroundColor={colors.common.white}
              noOptionsText={
                relationOptions?.length === 0 || relationSearchTerm.length > 0
                  ? `${t("No ticket found", {
                      ns: ["AllTickets"],
                    })}`
                  : `Search Ticket ID...`
              }
              defaultValues={defaultValues}
              searchTerm={relationSearchTerm}
              setSearchTerm={setrelationSearchTerm}
              name="ticketIdRelation"
              label={`${t("Ticket ID", { ns: ["AllTickets"] })}`}
              isRequired={true}
              control={control}
              loading={relationLoading}
              crossIcon={true}
              triggerApiOnChange={false}
              selectByName={false}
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
              form="relationForm"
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

export default RelationForm;
