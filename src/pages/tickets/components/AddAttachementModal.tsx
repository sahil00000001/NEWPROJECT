import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Menu,
  MenuItem,
  TextField,
  Box,
  Typography,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
} from "@mui/material";
// import { UploadAttachment } from "./UploadAttachment";
import { useState, useRef, ChangeEvent } from "react";
import CloseIcon from "@mui/icons-material/Close";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import LinkIcon from "@mui/icons-material/Link";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DescriptionIcon from "@mui/icons-material/Description";
import ImageIcon from "@mui/icons-material/Image";
import { t } from "i18next";

// Type definitions
interface FileData {
  name: string;
  size: number;
  type: string;
  file: File;
}

interface UrlData {
  urlLink: string;
  description: string;
}

interface AttachmentAddedPayload {
  type: "file" | "url" | "fileRemoved";
  data: FileData[] | UrlData;
}

interface AttachmentsButtonProps {
  onAttachmentAdded?: (payload: AttachmentAddedPayload) => void;
}

const AttachmentsButton: React.FC<AttachmentsButtonProps> = ({
  onAttachmentAdded,
}) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [openUrlModal, setOpenUrlModal] = useState<boolean>(false);
  const [openUploadAttachment, setOpenUploadAttachment] =
    useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);

  const [urlData, setUrlData] = useState<UrlData>({
    urlLink: "",
    description: "",
  });

  // Handle opening the attachment menu
  const handleOpenAttachmentMenu = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    setAnchorEl(event.currentTarget);
  };

  // Handle closing the attachment menu
  const handleCloseAttachmentMenu = () => {
    setAnchorEl(null);
  };

  // Handle file input click
  const handleAttachClick = () => {
    setOpenUploadAttachment(true);
    handleCloseAttachmentMenu();
  };

  // Handle URL option click
  const handleUrlClick = () => {
    setOpenUrlModal(true);
    handleCloseAttachmentMenu();
  };

  // Handle file change
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newFiles: FileData[] = Array.from(files).map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
      }));

      setSelectedFiles((prev) => [...prev, ...newFiles]);

      // Call the callback if provided
      if (onAttachmentAdded) {
        onAttachmentAdded({
          type: "file",
          data: newFiles,
        });
      }
    }
  };

  // Handle files selected from UploadAttachment component
  // const handleFilesSelected = (files: FileData[]) => {
  //   setSelectedFiles(files);

  //   // Call the callback if provided
  //   if (onAttachmentAdded) {
  //     onAttachmentAdded({
  //       type: "file",
  //       data: files,
  //     });
  //   }

  //   // Close the upload dialog after selection
  //   setOpenUploadAttachment(false);
  // };

  // Handle removing a file
  const handleRemoveFile = (index: number) => {
    const updatedFiles = [...selectedFiles];
    updatedFiles.splice(index, 1);
    setSelectedFiles(updatedFiles);

    // Inform parent component if needed
    if (onAttachmentAdded) {
      onAttachmentAdded({
        type: "fileRemoved",
        data: updatedFiles,
      });
    }
  };

  // Handle URL data change
  const handleUrlChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setUrlData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle saving URL data
  const handleSaveUrl = () => {
    if (urlData.urlLink) {
      // Call the callback if provided
      if (onAttachmentAdded) {
        onAttachmentAdded({
          type: "url",
          data: { ...urlData },
        });
      }

      setOpenUrlModal(false);
      setUrlData({ urlLink: "", description: "" });
    }
  };

  // Handle closing URL modal
  const handleCloseUrlModal = () => {
    setOpenUrlModal(false);
    setUrlData({ urlLink: "", description: "" });
  };

  // Handle closing upload dialog
  const handleCloseUploadDialog = () => {
    setOpenUploadAttachment(false);
  };

  // Helper function to get file icon based on file type
  const getFileIcon = (fileType: string) => {
    if (fileType.includes("pdf")) {
      return <PictureAsPdfIcon sx={{ color: "#f44336" }} />;
    } else if (fileType.includes("word") || fileType.includes("doc")) {
      return <DescriptionIcon sx={{ color: "#2196f3" }} />;
    } else if (fileType.includes("image")) {
      return <ImageIcon sx={{ color: "#4caf50" }} />;
    } else {
      return <InsertDriveFileIcon sx={{ color: "#ff9800" }} />;
    }
  };

  // Helper function to format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) {
      return bytes + " B";
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + " KB";
    } else if (bytes < 1024 * 1024 * 1024) {
      return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    } else {
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    }
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          py: 2,
          backgroundColor: "#FEF5E7",
          padding: 2,
          borderRadius: 2,
          mb: 5,
        }}
      >
        <Typography sx={{ fontWeight: "bold" }}>
          {t("Attachments", { ns: ["AllTickets"] })}
        </Typography>
        <Button
          variant="contained"
          onClick={handleOpenAttachmentMenu}
          startIcon={<AttachFileIcon />}
          sx={{
            backgroundColor: "#f4511e",
            "&:hover": {
              backgroundColor: "#e64a19",
            },
          }}
        >
          {t("Attachments", { ns: ["AllTickets"] })}
        </Button>
      </Box>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
        multiple
      />

      {/* Enhanced Attachment Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseAttachmentMenu}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: {
            width: 135,
            padding: "8px 0",
            border: "1px solid rgba(0, 0, 0, 0.12)",
            boxShadow: "0px 5px 15px rgba(0, 0, 0, 0.15)",
          },
        }}
      >
        <MenuItem
          onClick={handleAttachClick}
          sx={{
            padding: "10px 16px",
            "&:hover": {
              backgroundColor: "rgba(244, 81, 30, 0.08)",
            },
          }}
        >
          <AttachFileIcon sx={{ marginRight: 1, color: "#f4511e" }} />
          <Typography>{t("Attach", { ns: ["AllTickets"] })}</Typography>
        </MenuItem>
        <MenuItem
          onClick={handleUrlClick}
          sx={{
            padding: "10px 16px",
            "&:hover": {
              backgroundColor: "rgba(244, 81, 30, 0.08)",
            },
          }}
        >
          <LinkIcon sx={{ marginRight: 1, color: "#f4511e" }} />
          <Typography>{t("Links", { ns: ["AllTickets"] })}</Typography>
        </MenuItem>
      </Menu>

      {/* URL Entry Modal */}
      <Dialog
        open={openUrlModal}
        onClose={handleCloseUrlModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
            maxHeight: "400px",
          },
        }}
      >
        <DialogTitle sx={{ borderBottom: "1px solid #e0e0e0", py: 2 }}>
          {t("AddURLEntry", { ns: ["AllTickets"] })}
          <IconButton
            aria-label="close"
            onClick={handleCloseUrlModal}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2, pt: 2 }}>
          <TextField
            name="urlLink"
            label="URL Link"
            value={urlData.urlLink}
            onChange={handleUrlChange}
            fullWidth
            required
            sx={{ mb: 2 }}
            placeholder="Enter Link here..."
          />
          <TextField
            name="description"
            label="Description"
            multiline
            rows={4}
            value={urlData.description}
            onChange={handleUrlChange}
            fullWidth
            sx={{ mt: 1, mb: 2 }}
          />
        </DialogContent>
        <DialogActions
          sx={{
            p: 2,
            borderTop: "1px solid #e0e0e0",
            justifyContent: "space-between",
          }}
        >
          <Button
            onClick={handleSaveUrl}
            variant="contained"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: "#f4511e",
              "&:hover": {
                backgroundColor: "#e64a19",
              },
            }}
          >
            {t("Save", { ns: ["AllTickets"] })}
          </Button>

          <Button
            onClick={handleCloseUrlModal}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              borderColor: "#f4511e",
              color: "#f4511e",
              "&:hover": {
                borderColor: "#e64a19",
                backgroundColor: "rgba(244, 81, 30, 0.04)",
              },
            }}
          >
            {t("Close", { ns: ["AllTickets"] })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Attachment Dialog */}
      <Dialog
        open={openUploadAttachment}
        onClose={handleCloseUploadDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "12px",
          },
        }}
      >
        <DialogTitle sx={{ borderBottom: "1px solid #e0e0e0", py: 2 }}>
          {t("UploadAttachments", { ns: ["AllTickets"] })}
          <IconButton
            aria-label="close"
            onClick={handleCloseUploadDialog}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2, pt: 2 }}>
          {/* <UploadAttachment
            onFilesSelected={handleFilesSelected}
            initialFiles={selectedFiles}
          /> */}
        </DialogContent>
        <DialogActions
          sx={{
            p: 2,
            borderTop: "1px solid #e0e0e0",
            // justifyContent: "space-between",
          }}
        >
          <Button
            onClick={handleSaveUrl}
            variant="contained"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: "#f4511e",
              "&:hover": {
                backgroundColor: "#e64a19",
              },
            }}
          >
            {t("Save", { ns: ["AllTickets"] })}
          </Button>

          <Button
            onClick={handleCloseUrlModal}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              borderColor: "#f4511e",
              color: "#f4511e",
              "&:hover": {
                borderColor: "#e64a19",
                backgroundColor: "rgba(244, 81, 30, 0.04)",
              },
            }}
          >
            {t("Close", { ns: ["AllTickets"] })}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Selected Files Display */}
      {selectedFiles.length > 0 && (
        <Paper
          elevation={1}
          sx={{
            mt: 2,
            maxHeight: 300,
            // overflow: "auto",
            border: "1px solid rgba(0, 0, 0, 0.12)",
            borderRadius: 2,
          }}
        >
          <List dense>
            {selectedFiles.map((file, index) => (
              <Box
                sx={{
                  cursor: "pointer",
                  "&:hover": {
                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                  },
                }}
                key={index}
              >
                {index > 0 && <Divider />}
                <ListItem
                  sx={{
                    py: 0.3,
                    ml: 1,
                  }}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      onClick={() => handleRemoveFile(index)}
                      size="small"
                      sx={{ color: "#f4511e" }}
                    >
                      <CloseIcon />
                    </IconButton>
                  }
                >
                  <Box sx={{ mr: 2 }}>{getFileIcon(file.type)}</Box>
                  <ListItemText
                    primary={
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          maxWidth: "300px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {file.name}
                      </Typography>
                    }
                    secondary={formatFileSize(file.size)}
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Paper>
      )}
    </>
  );
};

export default AttachmentsButton;
