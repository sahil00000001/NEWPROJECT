import { Button, Drawer, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddLinksModalHandler from "../handlers/AddLinksModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import CInput from "../../../components/formComponents/Input";
import { t } from "i18next";

interface AddLinksModalProps {
  open: boolean;
  handleClose: () => void;
  cardDatamain: any;
  editData?: any;
  isEdit?: boolean;
}
const AddLinksModal = ({
  open,
  handleClose,
  cardDatamain,
  editData,
  isEdit = false,
}: AddLinksModalProps) => {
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
  } = AddLinksModalHandler({
    cardDatamain,
    handleClose,
    editData,
    isEdit,
  });
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => {
        handleLinkClose();
        handleClose();
      }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: "100%", md: "300px", lg: "400px" },
          height: "auto",
          maxHeight: "60vh !important",
          borderRadius: "12px 0 0 12px",
          position: "fixed",
          bottom: { xs: "29px", sm: "29px", md: "29px", lg: "29px" },
          right: 0,
          left: { xs: 0, sm: 0, md: "auto" },
          top: "36% !important",
        },
      }}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e0e0e0",
            backgroundColor: "#fff",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: "16px",
            }}
          >
            {isEdit
              ? t("EditLink", { ns: ["AllTickets"] })
              : t("AddLink", { ns: ["AllTickets"] })}
          </Typography>
          <IconButton
            onClick={() => {
              handleLinkClose();
              handleClose();
            }}
            sx={{
              color: buttonTheme.background,
              "&:hover": {
                backgroundColor: `${buttonTheme.background}1A`,
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fff",
          }}
        >
          <Box
            sx={{
              flex: 1,
              p: 2,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              // gap: 2,
            }}
          >
            <Box>
              <CInput
                name="Link"
                label={t("Link", { ns: ["AllTickets"] })}
                placeholder={t("example", { ns: ["AllTickets"] })}
                control={control}
                formData={formData}
                datatestid="link-input"
                // height="54px"
                errors={undefined}
                multiline={true}
                rows={2}
                height="auto"
                isRequired={true}
              />
            </Box>
            <Box sx={{ mt: 3 }}>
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
            </Box>
          </Box>

          {/* Actions */}
          <Box
            sx={{
              p: 2,
              borderTop: "1px solid #e0e0e0",
              backgroundColor: "#fff",
              display: "flex",
              gap: 1.5,
              justifyContent: "flex-end",
            }}
          >
            <Button
              onClick={() => {
                handleLinkClose();
                handleClose();
              }}
              variant="outlined"
              size="small"
              sx={{
                borderRadius: "6px",
                textTransform: "none",
                borderColor: buttonTheme.background,
                color: buttonTheme.background,
                minWidth: 80,
                height: 36,
                fontSize: "13px",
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
              size="small"
              sx={{
                borderRadius: "6px",
                textTransform: "none",
                backgroundColor: buttonTheme.background,
                minWidth: 80,
                height: 36,
                fontSize: "13px",
                "&:hover": {
                  backgroundColor: buttonTheme.background,
                },
                "&:disabled": {
                  backgroundColor: colors.grey[400],
                  color: colors.grey[600],
                },
              }}
            >
              {isEdit
                ? t("Update", { ns: ["AllTicket"] })
                : t("Save", { ns: ["AllTicket"] })}
            </Button>
          </Box>
        </form>
      </Box>
    </Drawer>
  );
};
export default AddLinksModal;
