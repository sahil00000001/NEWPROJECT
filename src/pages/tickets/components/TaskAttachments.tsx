import Box from "@mui/material/Box";
import TaskAttachmentHandler from "../handlers/TaskAttachmentHandler";
import {
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { Attachment as AttachmentIcon } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import VisibilityIcon from "@mui/icons-material/Visibility";

import DocViewer, { DocViewerRenderers } from "@cyntler/react-doc-viewer";
import RemoveIcon from "@mui/icons-material/Remove";
import CenterFocusStrongIcon from "@mui/icons-material/CenterFocusStrong";
import AddIcon from "@mui/icons-material/Add";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ImageIcon from "@mui/icons-material/Image";
import DescriptionIcon from "@mui/icons-material/Description";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { useTranslation } from "react-i18next";
import NoDataFound from "./NoDataFound";
import { pdfjs, Document, Page } from "react-pdf";
import { useState } from "react";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs?url",
  import.meta.url
).toString();

const TaskAttachments = ({ ticketId, field, formatDate }: any) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const { t } = useTranslation(["AllTickets", "common"]);
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1.0);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
    setPageNumber(1); // Reset to first page when new document loads
  }

  const goToPrevPage = () => {
    setPageNumber((prev: any) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev: any) => Math.min(prev + 1, numPages || 1));
  };

  const zoomIn = () => {
    setPdfScale((prev: any) => Math.min(prev + 0.25, 3.0));
  };

  const zoomOut = () => {
    setPdfScale((prev: any) => Math.max(prev - 0.25, 0.5));
  };

  const resetZoom = () => {
    setPdfScale(1.0);
  };

  const {
    taskAttach,
    isModalOpen,
    setIsModalOpen,
    handleRemoveFile,
    handleDownload,
    downloadingFiles,
    imageFiles,
    selectedImageUrl,
    setSelectedImageUrl,
    imageScale,
    setImageScale,
    imageRotation,
    setImageRotation,
    openImageViewer,
    isImageFile,
    openDocumentViewer,
    isDocumentFile,
    selectedDocumentUrl,
    OpenPDFviewer,
    currentFileType,
    isPdfFile,
  } = TaskAttachmentHandler({
    ticketId,
    field,
  });

  // Helper function to get file type icon
  const getFileTypeIcon = (fileName: string) => {
    if (isImageFile(fileName)) {
      return <ImageIcon sx={{ fontSize: 16, color: "primary.main" }} />;
    } else if (isPdfFile(fileName)) {
      return <PictureAsPdfIcon sx={{ fontSize: 16, color: "#f44336" }} />;
    } else if (isDocumentFile(fileName)) {
      return <DescriptionIcon sx={{ fontSize: 16, color: "secondary.main" }} />;
    }
    return null;
  };

  return (
    <>
      {taskAttach?.length > 0 && (
        <>
          {taskAttach?.length === 0 && <NoDataFound />}

          {taskAttach?.length > 0 && (
            <Box sx={{ padding: "10px 20px 40px 20px" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  mb: 2,
                }}
              >
                <AttachmentIcon sx={{ color: "text.primary" }} />
                <Typography sx={{ fontWeight: "bold" }}>
                  {t("Attachments", { ns: ["AllTickets"] })}
                </Typography>
              </Box>
              <Paper
                elevation={1}
                sx={{
                  mt: 2,
                  maxHeight: 300,
                  border: "1px solid rgba(0, 0, 0, 0.12)",
                  borderRadius: 2,
                  boxShadow: "none",
                  overflowY: "scroll",
                  overflowX: "hidden",
                }}
              >
                <List dense>
                  {taskAttach.map((file: any, index: number) => (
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
                          <>
                            <IconButton
                              edge="end"
                              onClick={() =>
                                handleDownload(
                                  file.filePath,
                                  file.fileName,
                                  file.id
                                )
                              }
                              size="small"
                              sx={{ color: buttonTheme.background }}
                              disabled={downloadingFiles[file.id]}
                            >
                              {downloadingFiles[file.id] ? (
                                <CircularProgress size={20} color="inherit" />
                              ) : (
                                <DownloadIcon />
                              )}
                            </IconButton>
                            <IconButton
                              sx={{ color: buttonTheme.background }}
                              onClick={() => {
                                if (isImageFile(file.fileName)) {
                                  openImageViewer(file.filePath, file.fileName);
                                } else if (isPdfFile(file.fileName)) {
                                  OpenPDFviewer(file.filePath);
                                } else if (isDocumentFile(file.fileName)) {
                                  openDocumentViewer(
                                    file.filePath,
                                    file.fileName
                                  );
                                } else {
                                  // For non-image/non-document files, just download
                                  handleDownload(
                                    file.filePath,
                                    file.fileName,
                                    file.id
                                  );
                                }
                              }}
                              title={
                                isImageFile(file.fileName)
                                  ? "View Image"
                                  : isDocumentFile(file.fileName)
                                  ? isPdfFile(file.fileName)
                                    ? "View PDF"
                                    : "View Document"
                                  : "View File"
                              }
                            >
                              <VisibilityIcon />
                            </IconButton>
                            {import.meta.env.VITE_APP_NAME !==
                              "ClientPortal" && (
                              <IconButton
                                edge="end"
                                onClick={() => handleRemoveFile(file?.id)}
                                size="small"
                                sx={{ color: buttonTheme.background }}
                              >
                                <CloseIcon />
                              </IconButton>
                            )}
                          </>
                        }
                      >
                        <ListItemText
                          primary={
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              {getFileTypeIcon(file.fileName)}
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
                                {file?.fileName}
                              </Typography>
                            </Box>
                          }
                          secondary={formatDate(file?.createdAt, true)}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>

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
                    <Typography variant="h6">
                      {t("ViewAttachment", { ns: ["AllTickets"] })}{" "}
                    </Typography>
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
                      display: "flex",
                      flexDirection: "column",
                      backgroundColor:
                        currentFileType === "image" ? "#000" : "#fff",
                      position: "relative",
                    }}
                  >
                    {currentFileType === "image" && (
                      <>
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "relative",
                            overflow: "hidden",
                          }}
                        >
                          <img
                            src={selectedImageUrl}
                            alt="Image"
                            style={{
                              maxWidth: "100%",
                              maxHeight: "100%",
                              objectFit: "contain",
                              transform: `scale(${imageScale}) rotate(${imageRotation}deg)`,
                              transition: "transform 0.3s ease",
                              cursor: imageScale > 1 ? "grab" : "zoom-in",
                            }}
                            onClick={() =>
                              setImageScale(imageScale === 1 ? 2 : 1)
                            }
                          />

                          {/* Image Controls */}
                          <Box
                            sx={{
                              position: "absolute",
                              bottom: 16,
                              left: "50%",
                              transform: "translateX(-50%)",
                              display: "flex",
                              gap: 1,
                              backgroundColor: "rgba(0, 0, 0, 0.7)",
                              borderRadius: "4px",
                              padding: "8px",
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() =>
                                setImageScale(Math.max(0.5, imageScale - 0.25))
                              }
                              sx={{ color: "white" }}
                              title="Zoom Out"
                            >
                              <RemoveIcon />
                            </IconButton>

                            <IconButton
                              size="small"
                              onClick={() => setImageScale(1)}
                              sx={{ color: "white" }}
                              title="Reset Zoom"
                            >
                              <CenterFocusStrongIcon />
                            </IconButton>

                            <IconButton
                              size="small"
                              onClick={() =>
                                setImageScale(Math.min(4, imageScale + 0.25))
                              }
                              sx={{ color: "white" }}
                              title="Zoom In"
                            >
                              <AddIcon />
                            </IconButton>

                            <IconButton
                              size="small"
                              onClick={() =>
                                setImageRotation((prev) => prev + 90)
                              }
                              sx={{ color: "white" }}
                              title="Rotate"
                            >
                              <RotateRightIcon />
                            </IconButton>

                            <IconButton
                              size="small"
                              onClick={() =>
                                window.open(selectedImageUrl, "_blank")
                              }
                              sx={{ color: "white" }}
                              title="Open in New Tab"
                            >
                              <OpenInNewIcon />
                            </IconButton>
                          </Box>

                          {/* Navigation arrows for multiple images */}
                          {imageFiles.length > 1 && (
                            <>
                              <IconButton
                                sx={{
                                  position: "absolute",
                                  left: 16,
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                                  color: "white",
                                  "&:hover": {
                                    backgroundColor: "rgba(0, 0, 0, 0.7)",
                                  },
                                }}
                                onClick={() => {
                                  const currentIndex = imageFiles.findIndex(
                                    (file) => file.url === selectedImageUrl
                                  );
                                  const prevIndex =
                                    currentIndex > 0
                                      ? currentIndex - 1
                                      : imageFiles.length - 1;
                                  setSelectedImageUrl(
                                    imageFiles[prevIndex].url
                                  );
                                  setImageScale(1);
                                  setImageRotation(0);
                                }}
                              >
                                <ArrowBackIosIcon />
                              </IconButton>

                              <IconButton
                                sx={{
                                  position: "absolute",
                                  right: 16,
                                  top: "50%",
                                  transform: "translateY(-50%)",
                                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                                  color: "white",
                                  "&:hover": {
                                    backgroundColor: "rgba(0, 0, 0, 0.7)",
                                  },
                                }}
                                onClick={() => {
                                  const currentIndex = imageFiles.findIndex(
                                    (file: any) => file.url === selectedImageUrl
                                  );
                                  const nextIndex =
                                    currentIndex < imageFiles.length - 1
                                      ? currentIndex + 1
                                      : 0;
                                  setSelectedImageUrl(
                                    imageFiles[nextIndex].url
                                  );
                                  setImageScale(1);
                                  setImageRotation(0);
                                }}
                              >
                                <ArrowForwardIosIcon />
                              </IconButton>
                            </>
                          )}

                          {/* Image counter */}
                          {imageFiles.length > 1 && (
                            <Box
                              sx={{
                                position: "absolute",
                                top: 16,
                                right: 16,
                                backgroundColor: "rgba(0, 0, 0, 0.7)",
                                color: "white",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                fontSize: "14px",
                              }}
                            >
                              {imageFiles.findIndex(
                                (file) => file.url === selectedImageUrl
                              ) + 1}{" "}
                              / {imageFiles.length}
                            </Box>
                          )}
                        </Box>
                      </>
                    )}

                    {currentFileType === "document" && selectedDocumentUrl && (
                      <Box sx={{ height: "100%", width: "100%" }}>
                        <DocViewer
                          documents={[{ uri: selectedDocumentUrl }]}
                          pluginRenderers={DocViewerRenderers}
                          style={{ height: "100%" }}
                          config={{
                            header: {
                              disableHeader: true,
                              disableFileName: true,
                              retainURLParams: true,
                            },
                            pdfZoom: {
                              defaultZoom: 1.1,
                              zoomJump: 0.2,
                            },
                            pdfVerticalScrollByDefault: true,
                          }}
                          theme={{
                            primary: "#5296d8",
                            secondary: "#ffffff",
                            tertiary: "#5296d899",
                            textPrimary: "#ffffff",
                            textSecondary: "#5296d8",
                            textTertiary: "#00000099",
                            disableThemeScrollbar: false,
                          }}
                        />
                      </Box>
                    )}

                    {currentFileType === "PDF" && (
                      <Box
                        sx={{
                          height: "100%",
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {/* PDF Controls */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            p: 1,
                            backgroundColor: "#f5f5f5",
                            borderBottom: "1px solid #e0e0e0",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={goToPrevPage}
                              disabled={pageNumber <= 1}
                              title="Previous Page"
                            >
                              <ArrowBackIosIcon />
                            </IconButton>
                            <Typography variant="body2">
                              Page {pageNumber} of {numPages || 0}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={goToNextPage}
                              disabled={pageNumber >= (numPages || 1)}
                              title="Next Page"
                            >
                              <ArrowForwardIosIcon />
                            </IconButton>
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={zoomOut}
                              title="Zoom Out"
                            >
                              <RemoveIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={resetZoom}
                              title="Reset Zoom"
                            >
                              <CenterFocusStrongIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={zoomIn}
                              title="Zoom In"
                            >
                              <AddIcon />
                            </IconButton>
                            <Typography
                              variant="body2"
                              sx={{ minWidth: "60px", textAlign: "center" }}
                            >
                              {Math.round(pdfScale * 100)}%
                            </Typography>
                          </Box>
                        </Box>

                        {/* PDF Viewer */}
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "flex-start",
                            overflow: "auto",
                            p: 2,
                            backgroundColor: "#f9f9f9",
                          }}
                        >
                          <Document
                            file={selectedDocumentUrl}
                            onLoadSuccess={onDocumentLoadSuccess}
                            loading={
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  height: "200px",
                                }}
                              >
                                <CircularProgress />
                                <Typography sx={{ ml: 2 }}>
                                  Loading PDF...
                                </Typography>
                              </Box>
                            }
                            error={
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  height: "200px",
                                  flexDirection: "column",
                                }}
                              >
                                <Typography color="error">
                                  Failed to load PDF
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  Please try downloading the file instead
                                </Typography>
                              </Box>
                            }
                          >
                            <Page
                              pageNumber={pageNumber}
                              scale={pdfScale}
                              renderTextLayer={true}
                              renderAnnotationLayer={true}
                            />
                          </Document>
                        </Box>
                      </Box>
                    )}
                  </DialogContent>
                </Dialog>
              </Paper>
            </Box>
          )}
        </>
      )}
    </>
  );
};

export default TaskAttachments;
