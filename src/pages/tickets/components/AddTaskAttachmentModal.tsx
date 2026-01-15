import { Button, Drawer, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { UploadAttachment } from "./UploadAttachment";
import AddTaskAttachmentsModalHandler from "../handlers/AddTaskAttachmentModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import { t } from "i18next";

const AddTaskAttachmentModal = ({ taskId, open, handleClose }: any) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const {
    selectedFiles,
    setSelectedFiles,
    handleFileSelected,
    handleTaskAttachment,
  } = AddTaskAttachmentsModalHandler({ handleClose });

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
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
            {t("AddAttachment", { ns: ["AllTickets"] })}
          </Typography>
          <IconButton
            onClick={() => {
              handleClose();
              setSelectedFiles([]);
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
        <Box
          sx={{
            flex: 1,
            p: 2,
            overflowY: "auto",
            backgroundColor: "#fff",
          }}
        >
          <UploadAttachment
            onFileSelected={handleFileSelected}
            initialFiles={selectedFiles}
            maxFiles={10}
            maxFileSize={10}
          />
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
            variant="outlined"
            onClick={() => {
              handleClose();
              setSelectedFiles([]);
            }}
            size="small"
            sx={{
              borderRadius: "6px",
              borderColor: buttonTheme.background,
              textTransform: "none",
              color: buttonTheme.background,
              minWidth: 80,
              height: 36,
              fontSize: "13px",
              "&:hover": {
                backgroundColor: `${buttonTheme.background}1A`,
                borderColor: buttonTheme.background,
              },
            }}
          >
            {t("Cancel", { ns: ["AllTickets"] })}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              handleTaskAttachment(selectedFiles, taskId);
              setSelectedFiles([]);
            }}
            disabled={selectedFiles.length === 0}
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
                backgroundColor: "#cccccc",
                color: "#666666",
              },
            }}
          >
            {selectedFiles.length > 0
              ? `Upload (${selectedFiles.length})`
              : t("Upload", { ns: ["AllTickets"] })}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default AddTaskAttachmentModal;
