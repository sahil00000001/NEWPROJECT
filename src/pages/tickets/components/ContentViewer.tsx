import React from "react";
import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Box,
  Typography,
  Paper,
  Divider,
  FormControl,
  FormHelperText,
  InputLabel,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import VisibilityIcon from "@mui/icons-material/Visibility";
import FileIcon from "@mui/icons-material/Description";
import { HtmlContentViewerProps } from "../model/TicketsInterface";
import ContentViewerHandler from "../handlers/ContentViewerHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import { t } from "i18next";

const ContentViewer: React.FC<HtmlContentViewerProps> = ({
  fieldPath,
  label,
  htmlContent,
  documentTitle,
  onChange,
  hasError = false,
  errorText = "",
  isRequired = false,
  isDisabled = false,
}) => {
  const {
    isModalOpen,
    isGeneratingPdf,
    setIsModalOpen,
    handleView,
    handleContentChange,
    handleDownload,
    getRelativePath,
  } = ContentViewerHandler({ onChange });
  const colors = palette();
  const { mode } = useThemeContext();
  // const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;

  const isDocxFile = (path: string) => {
    return path.toLowerCase().endsWith(".docx");
  };

  return (
    <FormControl
      fullWidth
      error={hasError}
      required={isRequired}
      disabled={isDisabled}
      sx={{ mb: 2 }}
    >
      <InputLabel
        shrink
        htmlFor={fieldPath}
        sx={{ position: "relative", transform: "none", mb: 1 }}
      >
        {label}
      </InputLabel>

      <Paper
        elevation={1}
        sx={{
          p: 2,
          borderRadius: "4px",
          border: hasError
            ? "1px solid #d32f2f"
            : "1px solid rgba(0, 0, 0, 0.23)",
          mb: 0.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          bgcolor: isDisabled ? "rgba(0, 0, 0, 0.12)" : "white",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <FileIcon
            sx={{
              mr: 2,
              color: currentThemebutton.background,
              "&:hover": {
                color: currentThemebutton.background,
              },
            }}
          />
          <Typography noWrap sx={{ maxWidth: "300px", mr: 1 }}>
            {documentTitle || "HTML Content"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Button
            variant="contained"
            onClick={handleView}
            size="small"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: currentThemebutton.background,
              "&:hover": {
                backgroundColor: currentThemebutton.background,
              },
            }}
          >
            <VisibilityIcon />
          </Button>
          &nbsp; &nbsp;
          <Button
            variant="contained"
            onClick={() => {
              const relativePath = getRelativePath(htmlContent);
              const fileName = relativePath.split("/").pop() || "";
              handleDownload(relativePath, fileName);
            }}
            disabled={isGeneratingPdf}
            size="small"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: currentThemebutton.background,
              "&:hover": {
                backgroundColor: currentThemebutton.background,
              },
            }}
          >
            <DownloadIcon />
          </Button>
        </Box>
      </Paper>

      {hasError && <FormHelperText>{errorText}</FormHelperText>}

      {/* Hidden input to store the actual value */}
      <input
        type="hidden"
        id={fieldPath}
        name={fieldPath}
        value={htmlContent}
        onChange={(e) => handleContentChange(e.target.value)}
      />

      {/* Modal for viewing HTML content */}
      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: "8px",
            height: "90vh",
            maxWidth: "80vw",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2,
          }}
        >
          <Typography variant="h6">{t("RCADocument", {ns: ["AllTickets"]})}</Typography>
          <Box>
            <IconButton
              onClick={() => setIsModalOpen(false)}
              size="small"
              sx={{ color: "text.secondary" }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <Divider />

        <DialogContent
          sx={{
            p: 0,
            height: "100%",
          }}
        >
          <Box>
            {isDocxFile(htmlContent) ? (
              <Box sx={{ height: "100%", width: "100%" }}>
                <DocViewer
                  documents={[
                    {
                      uri: `${import.meta.env.VITE_API_URL.replace(
                        "/api",
                        ""
                      )}${getRelativePath(htmlContent)}`,
                    },
                  ]}
                  pluginRenderers={DocViewerRenderers}
                  style={{ width: "100%", height: "500px" }}
                  config={{
                    header: {
                      disableHeader: true,
                      disableFileName: true,
                    },
                  }}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  flex: 1,
                  width: "100%",
                  overflow: "auto",
                  p: 2,
                }}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </FormControl>
  );
};

export default ContentViewer;
