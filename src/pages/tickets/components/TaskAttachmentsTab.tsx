import React, { useState } from "react";
import Box from "@mui/material/Box";
import TaskAttachmentHandler from "../handlers/TaskAttachmentHandler";
import {
  Divider,
  IconButton,
  Typography,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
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

const TaskAttachmentsTab = ({ ticketId, field, formatDate }: any) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentTheme = colors.tableheader[mode] || colors.header.default;
  const { t } = useTranslation(["AllTickets", "common"]);

  // PDF worker configuration
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs?url",
    import.meta.url
  ).toString();

  // PDF viewer functions
  function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
    setNumPages(numPages);
    setPageNumber(1);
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

  // Pagination and sorting state (using CostStaticTable structure)
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("fileName");

  // PDF viewer state
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pdfScale, setPdfScale] = useState<number>(1.0);

  const handlerData = TaskAttachmentHandler({
    ticketId,
    field,
  });

  const {
    taskAttach,
    isModalOpen,
    setIsModalOpen,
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
  } = handlerData;

  const columns = [
    { id: "workflowTask", label: "Task Name", align: "left" },
    { id: "fileName", label: "File Name", align: "left" },
    { id: "createdBy", label: "Created By", align: "left" },
    { id: "createdAt", label: "Created On", align: "left" },
    { id: "actions", label: "Actions", align: "center" },
  ];

  const getFileTypeIcon = (fileName: string) => {
    if (isImageFile(fileName)) {
      return <ImageIcon sx={{ fontSize: 16, color: "primary.main", mr: 1 }} />;
    } else if (isPdfFile(fileName)) {
      return (
        <PictureAsPdfIcon sx={{ fontSize: 16, color: "#f44336", mr: 1 }} />
      );
    } else if (isDocumentFile(fileName)) {
      return (
        <DescriptionIcon
          sx={{ fontSize: 16, color: "secondary.main", mr: 1 }}
        />
      );
    }
    return null;
  };

  // Sorting functions (from CostStaticTable)
  const handleRequestSort = (property: React.SetStateAction<string>) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  function descendingComparator(a: any, b: any, orderBy: string) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];

    if (typeof aValue === "string" && typeof bValue === "string") {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (bValue < aValue) return -1;
    if (bValue > aValue) return 1;
    return 0;
  }

  function getComparator(order: string, orderBy: string) {
    return order === "desc"
      ? (a: any, b: any) => descendingComparator(a, b, orderBy)
      : (a: any, b: any) => -descendingComparator(a, b, orderBy);
  }

  function stableSort(array: any[], comparator: any) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }

  const sortedData = stableSort(
    taskAttach || [],
    getComparator(order, orderBy)
  );
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  const totalPages = Math.ceil((taskAttach?.length || 0) / rowsPerPage);

  const renderCellContent = (row: any, columnId: string) => {
    switch (columnId) {
      case "workflowTask":
        return row?.workflowTask || "-";
      case "fileName":
        return (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            {getFileTypeIcon(row.fileName)}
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
              {row?.fileName}
            </Typography>
          </Box>
        );
      case "createdBy":
        return row?.createdBy || "-";
      case "createdAt":
        return formatDate(row?.createdAt);
      case "actions":
        return (
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
            <IconButton
              onClick={() => handleDownload(row.filePath, row.fileName, row.id)}
              size="small"
              sx={{ color: buttonTheme.background }}
              disabled={downloadingFiles && downloadingFiles[row.id]}
              title="Download"
            >
              {downloadingFiles[row.id] ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <DownloadIcon />
              )}
            </IconButton>
            <IconButton
              sx={{ color: buttonTheme.background }}
              onClick={() => {
                if (isImageFile(row.fileName)) {
                  openImageViewer(row.filePath, row.fileName);
                } else if (isPdfFile(row.fileName)) {
                  OpenPDFviewer(row.filePath);
                } else if (isDocumentFile(row.fileName)) {
                  openDocumentViewer(row.filePath, row.fileName);
                } else {
                  handleDownload(row.filePath, row.fileName, row.id);
                }
              }}
              size="small"
              title={
                isImageFile(row.fileName)
                  ? "View Image"
                  : isDocumentFile(row.fileName)
                  ? isPdfFile(row.fileName)
                    ? "View PDF"
                    : "View Document"
                  : "View File"
              }
            >
              <VisibilityIcon />
            </IconButton>
          </Box>
        );
      default:
        return row[columnId] || "-";
    }
  };

  // Pagination handlers (from CostStaticTable)
  const handleChangePage = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  // Enhanced pagination component (from CostStaticTable)
  const renderPagination = () => {
    const startItem = page * rowsPerPage + 1;
    const endItem = Math.min((page + 1) * rowsPerPage, taskAttach?.length || 0);

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f9fafb",
          borderTop: "1px solid #e5e7eb",
          fontSize: "14px",
          color: "#6b7280",
        }}
      >
        <div
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        ></div>

        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span>Items per page</span>
          <select
            value={rowsPerPage}
            onChange={handleChangeRowsPerPage}
            style={{
              padding: "4px 8px",
              border: "unset",
              borderRadius: "4px",
              backgroundColor: "#fff",
              fontSize: "14px",
              color: "#374151",
            }}
          >
            {[5, 10, 50, 100].map((rowsCount) => (
              <option key={rowsCount} value={rowsCount}>
                {rowsCount}
              </option>
            ))}
          </select>
          <span>
            {startItem}–{endItem} of {taskAttach?.length || 0}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <button
              type="button"
              onClick={() => handleChangePage(page - 1)}
              disabled={page === 0}
              style={{
                padding: "6px",
                border: "unset",
                borderRadius: "4px",
                backgroundColor: "transparent",
                cursor: page === 0 ? "not-allowed" : "pointer",
                opacity: page === 0 ? 0.5 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronLeftIcon style={{ fontSize: "25px", color: "#333" }} />
            </button>

            <button
              type="button"
              onClick={() => handleChangePage(page + 1)}
              disabled={page >= totalPages - 1}
              style={{
                padding: "6px",
                border: "transparent",
                borderRadius: "4px",
                backgroundColor: "transparent",
                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                opacity: page >= totalPages - 1 ? 0.5 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronRightIcon style={{ fontSize: "25px" }} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {taskAttach?.length === 0 && <NoDataFound />}

      {taskAttach?.length > 0 && (
        <div
          style={{
            margin: "0 auto",
            backgroundColor: "#ffffff",
            marginTop: "16px",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              boxShadow:
                "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
              borderRadius: "8px",
              overflow: "hidden",
            }}
          >
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  minWidth: "100%",
                  borderCollapse: "collapse",
                }}
              >
                {/* Table Header (using CostStaticTable structure) */}
                <thead>
                  <tr
                    style={{
                      backgroundColor: currentTheme.background,
                      color: `${currentTheme.text} !important`,
                    }}
                  >
                    {columns?.map((column: any) => (
                      <th
                        key={column.id}
                        style={{
                          padding: "10px 10px",
                          textAlign: "left",
                          fontSize: "15px",
                          fontWeight: "500",
                          color: "#000",
                          letterSpacing: "0.05em",
                          cursor:
                            column.id === "actions" ? "default" : "pointer",
                          whiteSpace: "nowrap",
                          userSelect: "none",
                          borderBottom: "1px solid #e5e7eb",
                          transition: "background-color 0.2s",
                        }}
                        onClick={
                          column.id === "actions"
                            ? undefined
                            : () => handleRequestSort(column.id)
                        }
                        onMouseEnter={(e) => {
                          if (column.id !== "actions") {
                            e.currentTarget.style.backgroundColor = "#f3f4f6";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (column.id !== "actions") {
                            e.currentTarget.style.backgroundColor = "";
                          }
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent:
                              column.align === "right"
                                ? "flex-end"
                                : column.align === "center"
                                ? "center"
                                : "flex-start",
                          }}
                        >
                          <span style={{ marginRight: "8px" }}>
                            {column.label}
                          </span>
                          <div
                            style={{ display: "flex", flexDirection: "column" }}
                          >
                            <KeyboardArrowUpIcon
                              style={{
                                display:
                                  column.id === "actions" ? "none" : "block",
                                fontSize: "12px",
                                color:
                                  orderBy === column.id && order === "asc"
                                    ? "#2563eb"
                                    : "#9ca3af",
                              }}
                            />
                            <KeyboardArrowDownIcon
                              style={{
                                display:
                                  column.id === "actions" ? "none" : "block",
                                marginTop: "-4px",
                                fontSize: "12px",
                                color:
                                  orderBy === column.id && order === "desc"
                                    ? "#2563eb"
                                    : "#9ca3af",
                              }}
                            />
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Table Body (using CostStaticTable structure) */}
                <tbody>
                  {paginatedData?.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length}
                        style={{
                          padding: "16px 24px",
                          textAlign: "center",
                          color: "#6b7280",
                          fontSize: "14px",
                          backgroundColor: "#ffffff",
                        }}
                      >
                        <div className="no-data">
                          <img src={"/image/generic/no-data.svg"} alt="No Data" />
                          <p>No Records Available</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((row: any, index: number) => (
                      <tr
                        key={row.id}
                        style={{
                          backgroundColor:
                            index % 2 === 0 ? "#ffffff" : colors.grey[1200],
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#f3f4f6";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor =
                            index % 2 === 0 ? "#ffffff" : "#f9fafb";
                        }}
                      >
                        {columns.map((column: any) => (
                          <td
                            key={column.id}
                            style={{
                              padding: "10px 10px",
                              textAlign:
                                column.align === "right"
                                  ? "right"
                                  : column.align === "center"
                                  ? "center"
                                  : "left",
                              fontSize: "14px",
                              fontWeight: "400",
                              color: "#374151",
                              whiteSpace: "nowrap",
                              borderBottom: "1px solid #e5e7eb",
                            }}
                          >
                            {renderCellContent(row, column.id)}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {renderPagination()}
          </div>
        </div>
      )}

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
            mt: 2,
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
            backgroundColor: currentFileType === "image" ? "#000" : "#fff",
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
                  onClick={() => setImageScale(imageScale === 1 ? 2 : 1)}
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
                    onClick={() => setImageRotation((prev) => prev + 90)}
                    sx={{ color: "white" }}
                    title="Rotate"
                  >
                    <RotateRightIcon />
                  </IconButton>

                  <IconButton
                    size="small"
                    onClick={() => window.open(selectedImageUrl, "_blank")}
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
                        setSelectedImageUrl(imageFiles[prevIndex].url);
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
                        setSelectedImageUrl(imageFiles[nextIndex].url);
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
    </>
  );
};

export default TaskAttachmentsTab;
