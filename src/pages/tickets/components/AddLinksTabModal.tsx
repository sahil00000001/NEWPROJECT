import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import AddLinksTabModalHandler from "../handlers/AddLinksTabModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import CInput from "../../../components/formComponents/Input";
import { t } from "i18next";

interface AddLinksTabModalProps {
  open: boolean;
  handleClose: () => void;
  cardDatamain: any;
}
const AddLinksTabModal = ({
  open,
  handleClose,
  cardDatamain,
}: AddLinksTabModalProps) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const {
    formData,
    control,
    handleSubmit,
    onSubmit,
    handleLinkClose,
    isValid,
  } = AddLinksTabModalHandler({
    cardDatamain,
    handleClose,
  });

  return (
    <Dialog
      open={open}
      onClose={() => {
        handleLinkClose();
        handleClose();
      }}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
        },
      }}
    >
      <DialogTitle sx={{ borderBottom: "1px" }}>
        {t("AddLink", { ns: ["AllTickets"] })}
      </DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ mt: 2, height: "280px" }}>
          <div style={{ marginBottom: "16px" }}>
            <CInput
              name="Link"
              label={t("Link", { ns: ["AllTickets"] })}
              placeholder={t("example", { ns: ["AllTickets"] })}
              control={control}
              formData={formData}
              datatestid="link-input"
              height="54px"
              errors={undefined}
            />
          </div>
          <div style={{ marginBottom: "16px" }}>
            <CInput
              name="Description"
              label={t("Description", { ns: ["AllTickets"] })}
              placeholder={t("enterdescription", { ns: ["AllTickets"] })}
              control={control}
              formData={formData}
              multiline={true}
              rows={4}
              datatestid="description-input"
              height="auto"
              errors={undefined}
            />
          </div>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: "1px" }}>
          <Button
            onClick={() => {
              handleLinkClose();
              handleClose();
            }}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              borderColor: buttonTheme.background,
              color: buttonTheme.background,
              "&:hover": {
                borderColor: buttonTheme.background,
                backgroundColor: `${buttonTheme.background}1A`,
              },
            }}
          >
            {t("Close", { ns: ["AllTickets"] })}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!isValid}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: buttonTheme.background,
              "&:hover": {
                backgroundColor: buttonTheme.background,
              },
              "&:disabled": {
                backgroundColor: colors.grey[400],
                color: colors.grey[600],
              },
            }}
          >
            {t("Save", { ns: ["AllTicket"] })}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
export default AddLinksTabModal;
