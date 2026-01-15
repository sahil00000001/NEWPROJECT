import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { UploadAttachment } from "./UploadAttachment";
import AddTaskAttachmentsModalHandler from "../handlers/AddTaskAttachmentModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";

const AddTaskAttachmentModal = ({ taskId, open, handleClose }: any) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const {
    selectedFile,
    setSelectedFile,
    handleFileSelected,
    handleTaskAttachment,
  } = AddTaskAttachmentsModalHandler({ handleClose });

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
        },
      }}
    >
      <DialogTitle
        sx={{
          p: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        Add Attachment
        <IconButton
          onClick={() => {
            handleClose();
            setSelectedFile(null);
          }}
          sx={{
            color: buttonTheme.background,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <UploadAttachment
          onFileSelected={handleFileSelected}
          initialFile={selectedFile}
        />
      </DialogContent>
      <DialogActions sx={{ p: 2, borderTop: "1px solid #e0e0e0" }}>
        <Button
          variant="outlined"
          onClick={() => {
            handleClose();
            setSelectedFile(null);
          }}
          sx={{
            borderRadius: "8px",
            borderColor: buttonTheme.background,
            textTransform: "none",
            color: buttonTheme.background,
            "&:hover": {
              backgroundColor: `${buttonTheme.background}1A`,
              borderColor: buttonTheme.background,
            },
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            handleTaskAttachment(selectedFile, taskId);
            setSelectedFile(null);
          }}
          disabled={!selectedFile}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            backgroundColor: buttonTheme.background,
            "&:hover": {
              backgroundColor: buttonTheme.background,
            },
          }}
        >
          Upload
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddTaskAttachmentModal;
