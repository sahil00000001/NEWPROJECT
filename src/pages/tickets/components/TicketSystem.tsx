import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Collapse,
  Typography,
  styled,
  Tooltip,
  ClickAwayListener,
  Popper,
  TextField,
  InputAdornment,
  Switch,
  Button,
  Select,
  MenuItem,
  Checkbox,
} from "@mui/material";
import ProcessFlow from "./ProcessFlow";
import SearchBar from "../../../components/table/components/searchbar/Searchbar";
import TicketSystemHandler from "../handlers/TicketSystemHandler";
import BulkAssignModal from "./BulkAssignModal";
import InfoTooltip from "./InfoTooltip";
import AppsIcon from "@mui/icons-material/Apps";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import SearchIcon from "@mui/icons-material/Search";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExportToExcel from "../../../components/export/Export";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import {
  BUSINESS_CRITICAL,
  COLUMN_FIELDS,
  Stat_utory,
  TICKETTYPES,
  TICKET_STATUS,
  TICKET_STATUS_CONFIG,
} from "../constants/TicketsConstants";
import { Fragment } from "react/jsx-runtime";
import { useEffect, useState, useRef, useCallback } from "react";
import { useThemeContext } from "../../../theme/ThemeProvider";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import React from "react";
import { BusinessCriticalChip } from "../../../components/chips/businessCriticalChip";
import { StatutoryChip } from "../../../components/chips/StatutoryChip";

import "./Tickets.scss"; // Import SCSS file for consistent scroll styles
// import { CustomFormattedDateTime } from "../../../components/DateDropDown/DateDropDown";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const compactRowStyles = {
  cursor: "pointer",
  "& .MuiTableCell-root": {
    padding: "0px 2px !important", // Use !important
    verticalAlign: "middle",
    border: "none", // Remove borders that add height
    lineHeight: 0.8,
    fontSize: "12px",
  },
  "& .MuiTableCell-body": {
    padding: "0px 2px !important",
  },
  // ... your other styles (hover, bgcolor, etc.)
};

const CustomPagination = ({
  totalCount,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}: any) => {
  const totalPages = Math.ceil(totalCount / rowsPerPage);
  const { t } = useTranslation(["AllTickets", "common"]);
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "end",
        alignItems: "center",
        px: 2,
      }}
    >
      {/* Items per page */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2">
          {t("Items per page", { ns: ["AllTickets"] })}:
        </Typography>
        <Select
          value={rowsPerPage}
          onChange={onRowsPerPageChange}
          size="small"
          sx={{
            fontSize: "14px",
            "& .MuiOutlinedInput-notchedOutline": {
              border: "none",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              border: "none",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              border: "none",
            },
          }}
        >
          {[5, 10, 50, 100].map((size) => (
            <MenuItem key={size} value={size}>
              {size}
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Box sx={{ mx: 1 }}>
        <Typography variant="body2">
          {Math.min(page * rowsPerPage + 1, totalCount)}-
          {Math.min((page + 1) * rowsPerPage, totalCount)} of {totalCount}
        </Typography>
      </Box>

      <Stack spacing={2}>
        <Pagination
          count={totalPages}
          page={page + 1}
          onChange={(event, value) => onPageChange(event, value - 1)}
          shape="rounded"
          color="primary"
          showFirstButton
          showLastButton
          sx={{
            "& .MuiPaginationItem-root": {
              minWidth: 20,
              width: 25,
              height: 25,
              fontSize: "14px",
              boxShadow: "none",
              borderRadius: "5px",
              fontWeight: 400,
              color: "black",
              "&:hover": {
                backgroundColor: `#dde6ed`,
              },
            },
            "& .MuiPaginationItem-root.Mui-selected": {
              minWidth: 20,
              width: 25,
              height: 25,
              fontSize: "14px",
              boxShadow: "none",
              borderRadius: "5px",
              fontWeight: 400,
              backgroundColor: `#dde6ed`,
              color: "black",
              "&:hover": {
                backgroundColor: `#dde6ed`,
              },
            },
            "& .MuiPaginationItem-firstLast": {
              minWidth: 25,
              width: 25,
              height: 25,
              fontSize: "14px",
              "&:hover": {
                backgroundColor: `#dde6ed`,
              },
            },
          }}
        />
      </Stack>
    </Box>
  );
};

const AntSwitch = styled(Switch)(({ theme }) => ({
  width: 28,
  height: 16,
  padding: 0,
  display: "flex",
  "&:active": {
    "& .MuiSwitch-thumb": {
      width: 15,
    },
    "& .MuiSwitch-switchBase.Mui-checked": {
      transform: "translateX(9px)",
    },
  },
  "& .MuiSwitch-switchBase": {
    padding: 2,
    "&.Mui-checked": {
      transform: "translateX(12px)",
      color: "black",
      "& + .MuiSwitch-track": {
        backgroundColor: "#e6e6e6",
        opacity: 1,
      },
    },
    "&.Mui-unchecked": {
      color: "#000",
      "& + .MuiSwitch-track": {
        backgroundColor: "#e6e6e6",
        opacity: 1,
      },
    },
  },
  "& .MuiSwitch-thumb": {
    backgroundColor: "black",
    boxShadow: "0 2px 4px 0 rgb(0 35 11 / 20%)",
    width: 12,
    height: 12,
    borderRadius: 6,
    transition: theme.transitions.create(["width"], {
      duration: 200,
    }),
  },
  "& .MuiSwitch-track": {
    borderRadius: 16 / 2,
    backgroundColor: "#e6e6e6",
    opacity: 1,
    boxSizing: "border-box",
  },
}));

// Column Resize Handle Component
const ResizeHandle = styled("div")`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  margin: 14px 2px;
  padding: 10px 0;
  cursor: col-resize;
  background: transparent;
  opacity: 1;
  border-right: 1px solid gray !important; /* Force always visible */
  z-index: 10;
  opacity: 1 !important;

  &:hover {
    border-right-color: #637381;
  }

  &.resizing {
    border-right-color: rgba(25, 118, 210, 0.1);
    background: rgba(25, 118, 210, 0.1);
  }
`;

// Updated StyledTableCell with multiline support and resize handle
const StyledTableCell = styled(TableCell)(() => ({
  fontSize: 14,
  padding: 0,
  position: "relative",
  height: "auto",
  minHeight: "20px", // Ensure minimum height for 2 lines
  "&:hover .sort-icon": {
    opacity: 1,
  },
  "&:last-child": {
    borderRight: "none",
  },
  // Support for multiline content
  "& .multiline-content": {
    whiteSpace: "normal",
    wordWrap: "break-word",
    lineHeight: "1.2",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    maxHeight: "2.em", // Approximately 2 lines
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: 1,
  whiteSpace: "nowrap",
  backgroundColor: theme.palette.background.paper,
}));

export const ChipGenarater = ({ field }: { field: string }) => {
  const colors = palette();
  if (!field || typeof field !== "string") {
    return "-";
  }

  const getColors = (status: string) => {
    const Green = {
      backgroundColor: colors.plannerStatus.approved,
      color: `${colors.common.white}`,
      borderColor: colors.plannerStatus.approved,
    };
    const Red = {
      backgroundColor: `${colors.statusColors.orange.main}`,
      color: `${colors.common.white}`,
      borderColor: `${colors.statusColors.orange.border}`,
    };

    switch (status) {
      case "Critical":
        return Red;
      case "Statutory":
        return Red;
      case "Non-Critical":
        return Green;
      case "Non-Statutory":
        return Green;
      case "Non-Statutory":
        return Green;

      default:
        return TICKET_STATUS_CONFIG[status] ?? Red;
    }
  };

  const color = getColors(field);
  return (
    <Chip
      label={field?.toUpperCase()}
      size="small"
      sx={{
        backgroundColor: color.backgroundColor,
        color: color.color,
        border: `1px solid ${color.borderColor}`,
        fontWeight: 500,
        height: "24px",
        "& .MuiChip-label": {
          padding: "0 12px",
          marginTop: "1.5px",
        },
        "&:hover": {
          backgroundColor: color.backgroundColor,
        },
      }}
    />
  );
};

// Updated isDateField function without targetStart and targetFinish
const isDateField = (fieldName: string): boolean => {
  const dateFields = [
    "createdOn",
    "lastLogDate",
    "closed",
    "targetDate",
    "targetStart",
    "targetFinish",
  ];
  return dateFields.includes(fieldName);
};

// New function to check for target date fields
// const isTargetDateField = (fieldName: string): boolean => {
//   const targetDateFields = ["targetStart", "targetFinish"];
//   return targetDateFields.includes(fieldName);
// };

// // Function to validate and prepare date fo FormattedDateTime component
// const validateTargetDate = (value: string): string | null => {
//   if (!value) return null;

//   // Add any date validation logic here if needed
//   // For example, check if the date is valid, handle different date formats, etc.

//   return value;
// };

const shouldShowTime = (fieldName: string): boolean => {
  const timeFields = ["createdOn", "lastLogDate", "closed"];
  return timeFields.includes(fieldName);
};

const isChipField = (fieldName: string): boolean => {
  return ["status", "businessCritical", "statutory"].includes(fieldName);
};

// Define which fields should have multiline support
const isMultilineField = (fieldName: string): boolean => {
  const multilineFields = [
    "title",
    "lastLogDetails",
    "taskName",
    "activeWorkflow",
    "asset",
    "location",
    "description",
    "comments",
  ];
  return multilineFields.includes(fieldName);
};

// Updated custom hook to check if text is truncated with better reliability
const useIsTextTruncated = () => {
  const checkIfTruncated = useCallback(
    (element: HTMLElement | null): boolean => {
      if (!element) return false;

      // For multiline content (using -webkit-line-clamp)
      if (element.classList.contains("multiline-content")) {
        return element.scrollHeight > element.clientHeight;
      }

      // For single line content (using text-overflow: ellipsis)
      // Use a small tolerance to account for browser rounding
      return element.scrollWidth > element.clientWidth + 1;
    },
    []
  );

  return checkIfTruncated;
};

// Enhanced ConditionalTooltip component with better truncation detection
const ConditionalTooltip = ({
  children,
  title,
  className = "",
  localColumnWidths = {},
  ...tooltipProps
}: {
  children: React.ReactElement;
  title: string | React.ReactElement;
  className?: string;
  localColumnWidths?: { [key: string]: number };
  [key: string]: any;
}) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const elementRef = useRef<HTMLElement>(null);
  const checkIfTruncated = useIsTextTruncated();

  useEffect(() => {
    const checkTruncation = () => {
      if (elementRef.current) {
        const isTruncated = checkIfTruncated(elementRef.current);
        setShowTooltip(isTruncated);
      }
    };

    // Check initially with a small delay to ensure rendering is complete
    const timeoutId = setTimeout(checkTruncation, 10);

    // Check on resize
    const resizeObserver = new ResizeObserver(() => {
      // Add small delay for resize observer as well
      setTimeout(checkTruncation, 10);
    });

    if (elementRef.current) {
      resizeObserver.observe(elementRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      resizeObserver.disconnect();
    };
  }, [checkIfTruncated, title, localColumnWidths]); // Add localColumnWidths as dependency

  // Clone the child element and add ref
  const childWithRef = React.cloneElement(children, {
    ref: elementRef,
    className: `${children.props.className || ""} ${className}`.trim(),
  });

  if (!showTooltip) {
    return childWithRef;
  }

  if (typeof title === "string") {
    return <CustomTooltip value={title}>{childWithRef}</CustomTooltip>;
  } else {
    return (
      <Tooltip
        title={title}
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              color: "white !important",
              fontSize: "0.9rem",
              boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
              borderRadius: "4px",
              maxWidth: "300px",
              whiteSpace: "pre-wrap",
            },
          },
        }}
        {...tooltipProps}
      >
        {childWithRef}
      </Tooltip>
    );
  }
};

const TicketSystem = ({
  tableInfo,
  handleTicketType,
  ticketsTypeList,

  siteTimeZone,
  ticketType = "ALLTICKETS",
}: any) => {
  const {
    expandedRow,
    tickets,
    anchorEl,
    popperRef,
    searchColumnQuery,
    columnStates,
    filteredColumnOptions,
    FlowItems,
    isExpanded,
    columnWidths,
    tableHeight,
    containerRef,
    isColumnChanged,
    selectedRows,
    handleRowSelect,
    formatDate,
    handleSelectAll,
    isAllSelected,
    selectedTicketsData,
    getSelectedTicketsSummary,
    getEligibleTickets,
    isBulkAssignModalOpen,
    selectedAssignee,
    handleOpenBulkAssignModal,
    handleCloseBulkAssignModal,
    handleAssigneeChange,
    handleSaveBulkAssignment,
    setExpandedRow,
    handleToggleList,
    handleSelectedColumnToggle,
    handleClickAway,
    setSearchColumnQuery,
    handleColumnSave,
    handleReset,
    GetFlowData,
    userList,
  } = TicketSystemHandler({ tableInfo, siteTimeZone, ticketType });

  // Column resize state and handlers
  const [localColumnWidths, setLocalColumnWidths] = useState<{
    [key: string]: number;
  }>({});
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const resizeStartX = useRef<number>(0);
  const resizeStartWidth = useRef<number>(0);
  const resizingColumn = useRef<string>("");

  // Info tooltip state
  const [infoAnchorEl, setInfoAnchorEl] = useState(null);

  // Initialize local column widths
  useEffect(() => {
    const initialWidths: { [key: string]: number } = {};
    tableInfo.columns.forEach((column: any) => {
      initialWidths[column.field] =
        columnWidths[column.field] || column.width || 150;
    });
    setLocalColumnWidths(initialWidths);
  }, [tableInfo.columns, columnWidths]);

  // Info tooltip handlers
  const handleOpenInfoTooltip = (event: any) => {
    event.stopPropagation();
    setInfoAnchorEl(event.currentTarget);
  };

  const handleCloseInfoTooltip = () => {
    setInfoAnchorEl(null);
  };

  // Handle resize start
  const handleResizeStart = useCallback(
    (e: React.MouseEvent, columnField: string) => {
      e.preventDefault();
      e.stopPropagation();

      setIsResizing(columnField);
      resizingColumn.current = columnField;
      resizeStartX.current = e.clientX;
      resizeStartWidth.current = localColumnWidths[columnField] || 150;

      // Calculate minimum width needed for "X..." (one character + ellipsis)
      const calculateMinWidth = (columnField: string) => {
        const hasSort = tableInfo.columns.find(
          (col: any) => col.field === columnField
        )?.sortable;
        const basePadding = 16; // Base padding
        const sortIconWidth = hasSort ? 32 : 0; // Sort icon space
        const resizeHandleWidth = 4; // Resize handle space
        const ellipsisWidth = 20; // Minimum space for "X..." (character + ellipsis)

        return basePadding + sortIconWidth + resizeHandleWidth + ellipsisWidth;
      };

      const minWidth = calculateMinWidth(columnField);

      const handleMouseMove = (e: MouseEvent) => {
        const diff = e.clientX - resizeStartX.current;
        const newWidth = Math.max(minWidth, resizeStartWidth.current + diff);

        setLocalColumnWidths((prev) => ({
          ...prev,
          [columnField]: newWidth,
        }));
      };

      const handleMouseUp = () => {
        setIsResizing(null);
        resizingColumn.current = "";
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [localColumnWidths, tableInfo.columns]
  );

  const colors = palette();
  const { t } = useTranslation(["common", "search", "AllTickets"]);
  const { mode } = useThemeContext();
  const currentTheme = colors.tableheader[mode] || colors.tableheader.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentThemeID = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const [selectedRowId, setSelectedRowId] = useState(null);
  const handleRowClick = (ticketId: React.SetStateAction<null>) => {
    setSelectedRowId(selectedRowId === ticketId ? null : ticketId);
  };

  // Force re-render on isActive change
  const [filterActive, setFilterActive] = useState(false);

  useEffect(() => {
    if (tableInfo?.manageAdvancedFilter?.isActive !== filterActive) {
      setFilterActive(tableInfo?.manageAdvancedFilter?.isActive);
    }
  }, [tableInfo?.manageAdvancedFilter?.isActive]);

  const showTicketTypeDropdown = ticketType !== "HISTORICALTICKETS";

  const renderCellContent = (column: any, ticket: any) => {
    let value = ticket[column.field];
    const currentWidth =
      localColumnWidths[column.field] ||
      columnWidths[column.field] ||
      column.width ||
      150;
    // Use minimal padding for very narrow columns
    const padding = currentWidth < 60 ? 4 : 16;

    if (column.field?.toLowerCase() === COLUMN_FIELDS.TICKET_ID.toLowerCase()) {
      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <Typography
            sx={{
              color: currentThemeID.background,
              fontSize: currentWidth < 60 ? "12px" : "14px",
            }}
          >
            {value}
          </Typography>
          {ticket?.attachmentCount != null && ticket.attachmentCount > 0 && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
              <AttachFileIcon
                sx={{ fontSize: "14px", color: colors.grey[600] }}
              />
              <Typography sx={{ fontSize: "12px", color: colors.grey[600] }}>
                {ticket.attachmentCount}
              </Typography>
            </Box>
          )}
        </Box>
      );
    }

    if (column.field === BUSINESS_CRITICAL) {
      return React.createElement(BusinessCriticalChip, {
        value: ticket.businessCritical,
      });
    }

    if (column.field === Stat_utory) {
      return React.createElement(StatutoryChip, {
        value: ticket.statutory,
      });
    }

    if (!value) return "-";

    if (isChipField(column.field)) {
      return <ChipGenarater field={value} />;
    }

    // Handle target date fields with FormattedDateTime component
    // if (isTargetDateField(column.field)) {
    //   const validatedDate = validateTargetDate(value);

    //   if (!validatedDate) return "-";

    //   // Use the same component for tooltip content
    //   const tooltipContent = (
    //     <CustomFormattedDateTime date={validatedDate} showTime={false} />
    //   );

    //   return (
    //     <ConditionalTooltip
    //       title={tooltipContent}
    //       localColumnWidths={localColumnWidths}
    //     >
    //       <Box
    //         sx={{
    //           whiteSpace: "nowrap",
    //           overflow: "hidden",
    //           textOverflow: "ellipsis",
    //           width: `${Math.max(currentWidth - padding, 10)}px`,
    //           display: "block",
    //           fontSize: currentWidth < 60 ? "12px" : "14px",
    //           lineHeight: 1,
    //           fontWeight: "500",
    //         }}
    //       >
    //         <CustomFormattedDateTime date={validatedDate} showTime={false} />
    //       </Box>
    //     </ConditionalTooltip>
    //   );
    // }

    // Handle regular date fields
    if (isDateField(column.field)) {
      const formattedDate = formatDate(value, shouldShowTime(column.field));
      return (
        <ConditionalTooltip
          title={formattedDate}
          localColumnWidths={localColumnWidths}
        >
          <Typography
            sx={{
              whiteSpace: "nowrap", //single line content
              overflow: "hidden",
              textOverflow: "ellipsis",
              width: `${Math.max(currentWidth - padding, 10)}px`,
              display: "block",
              color:
                column.field === "ticketId"
                  ? currentThemeID.background
                  : "black",
              fontSize: currentWidth < 60 ? "12px" : "14px",
              lineHeight: 1, // Single line height
            }}
          >
            {formattedDate}
          </Typography>
        </ConditionalTooltip>
      );
    }
    // Apply multiline styling for specific fields
    if (isMultilineField(column.field)) {
      return (
        <ConditionalTooltip title={value} localColumnWidths={localColumnWidths}>
          <Typography
            className="multiline-content"
            sx={{
              width: `${Math.max(currentWidth - padding, 10)}px`,
              display: "block",
              color:
                column.field === "ticketId"
                  ? currentThemeID.background
                  : "black",
              paddingY: "4px",
              fontSize: currentWidth < 60 ? "12px" : "14px",
            }}
          >
            {value}
          </Typography>
        </ConditionalTooltip>
      );
    }

    // Default single-line content
    return (
      <ConditionalTooltip title={value} localColumnWidths={localColumnWidths}>
        <Typography
          sx={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: `${Math.max(currentWidth - padding, 10)}px`,
            display: "block",
            color:
              column.field === "ticketId" ? currentThemeID.background : "black",
            fontSize: currentWidth < 60 ? "12px" : "14px",
          }}
        >
          {value}
        </Typography>
      </ConditionalTooltip>
    );
  };

  function CustomNoRowsOverlay() {
    return (
      <div style={{ display: "relative" }}>
        <img src={"/image/generic/no-data.svg"} alt="No Data" />
        {!tableInfo?.showLoader && (
          <p style={{ marginRight: "36px", marginTop: "-30px" }}>
            {t("NoRecordsAvailable", { ns: ["AllTickets"] })}
          </p>
        )}
      </div>
    );
  }

  return (
    <Box
      ref={containerRef}
      className="container-scroll"
      sx={{
        width: "100%",
        height: "calc(100vh - 200px)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        className="table-header"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mr: 2,
        }}
      >
        {/* Left-side controls */}
        <Box
          sx={{
            display: "flex",
            alignItems: "start",
            gap: 3,
          }}
        >
          <SearchBar
            searchValue={tableInfo.searchState.searchValue}
            handleClearSearch={tableInfo.searchState.handleClearSearch}
            handleChange={tableInfo.searchState.handleChange}
          />
          {showTicketTypeDropdown && (
            <Select
              labelId="category-select-label"
              className="custom-export-button"
              id="category-select"
              value={ticketsTypeList}
              onChange={(e) => handleTicketType(e?.target.value)}
              sx={{
                ".MuiSelect-select": {
                  padding: "9px",
                  fontSize: "13px",
                  borderRadius: "8px",
                },
              }}
            >
              {TICKETTYPES?.map((type: any) => (
                <MenuItem
                  sx={{ fontSize: "13px" }}
                  value={type.id}
                  key={type.id}
                >
                  {t(type.name, { ns: ["AllTickets"] })}
                </MenuItem>
              ))}
            </Select>
          )}
          {getSelectedTicketsSummary().length > 1 && (
            <Button
              variant="outlined"
              startIcon={<PersonAddIcon sx={{ color: colors.grey[800] }} />}
              onClick={handleOpenBulkAssignModal}
              sx={{
                minHeight: 40,
                fontSize: 12,
                color: colors.grey[800],
                border: `1px solid ${colors.grey[400]}`,
                borderRadius: "8px",
                boxShadow: "none",
                textTransform: "none",
                backgroundColor: "transparent",
                "&:hover": {
                  border: `1px solid ${colors.grey[600]}`,
                  backgroundColor: "transparent",
                },
              }}
            >
              {t("AssignUser", { ns: ["AllTickets"] })}
            </Button>
          )}
          {showTicketTypeDropdown && (
            <IconButton onClick={handleOpenInfoTooltip}>
              <InfoOutlinedIcon sx={{ color: "#ff5722" }} />
            </IconButton>
          )}
        </Box>

        {/* Right-side controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {tableInfo.export && (
            <ExportToExcel
              DisableExport={tableInfo?.data.length}
              filename={`${tableInfo?.exportName}`}
              exportPayload={tableInfo?.exportPayload}
              exportEndpoint={`${tableInfo?.exportEndpoint ?? ""}`}
            />
          )}
          <Button
            className="custom-export-button"
            variant="outlined"
            data-testid="export-btn"
            startIcon={
              filterActive ? (
                <FilterListOffIcon sx={{ color: colors.common.white }} />
              ) : (
                <FilterListIcon sx={{ color: colors.grey[800] }} />
              )
            }
            sx={{
              minHeight: 40,
              fontSize: 13,
              color: filterActive ? colors.common.white : colors.grey[800],
              border: `1px solid ${colors.grey[400]}`,
              boxShadow: "none",
              textTransform: "none",
              backgroundColor: filterActive
                ? colors.grey["800"]
                : "transparent",
              "&:hover": {
                border: `1px solid ${colors.grey[600]}`,
                color: filterActive ? colors.common.white : colors.grey[800],
                backgroundColor: filterActive
                  ? colors.grey["800"]
                  : "transparent",
              },
            }}
            onClick={() => {
              tableInfo?.manageAdvancedFilter?.handleFilterDrawer(true);
            }}
          >
            {t("Filters", { ns: ["common"] })}
          </Button>
          <CustomTooltip
            value={t("manageColumns", { ns: ["home"] })}
            isText={false}
            alwaysShow
          >
            <IconButton onClick={handleToggleList}>
              <AppsIcon className="icon-custom" />
            </IconButton>
          </CustomTooltip>
        </Box>

        {/* Column Management Popper */}
        {Boolean(anchorEl) && (
          <ClickAwayListener
            onClickAway={handleClickAway}
            mouseEvent="onMouseDown"
            touchEvent="onTouchStart"
          >
            <Popper
              open={Boolean(anchorEl)}
              anchorEl={anchorEl}
              placement="bottom-end"
              sx={{ zIndex: 999 }}
              ref={popperRef}
            >
              <Paper
                elevation={3}
                sx={{
                  borderRadius: 2.4,
                  padding: 1.7,
                  width: 190,
                  height: 240,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box sx={{ marginBottom: 1.3 }}>
                  <TextField
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            sx={{
                              height: "14px",
                              width: "20px",
                              transform: "scaleX(1.1)",
                              marginLeft: "-10px",
                              marginRight: "-5px",
                              marginTop: "2px",
                            }}
                          />
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: "7px",
                        "& input": { fontSize: "13px" },
                        "& input::placeholder": { fontSize: "11px" },
                      },
                    }}
                    value={searchColumnQuery.trimStart()}
                    onChange={(e) => setSearchColumnQuery(e.target.value)}
                    placeholder={t("seachhere", { ns: ["common"] })}
                    size="medium"
                    variant="outlined"
                    sx={{
                      width: "155px",
                      height: "10px",
                      "& .MuiOutlinedInput-root": {
                        height: "24px",
                        width: "163px",
                        marginLeft: "-5px",
                        borderRadius: "4px",
                        borderColor: "grey !important",
                        "&:hover fieldset": {
                          borderColor: "grey !important",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "grey !important",
                        },
                      },
                      borderRadius: "15px",
                      marginLeft: "5px",
                      marginRight: "5px",
                    }}
                  />
                </Box>

                <Box
                  className="dropdown-scroll"
                  sx={{
                    flexGrow: 1,
                    maxHeight: 180,
                    marginBottom: 0.1,
                  }}
                >
                  {filteredColumnOptions?.length > 0 ? (
                    filteredColumnOptions?.map(
                      (option: any) =>
                        option.disableColumnMenu && (
                          <Box
                            key={option.field}
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "4px 0",
                            }}
                          >
                            <Typography sx={{ fontSize: "0.75rem" }}>
                              <>{t(option.headerName, { ns: ["common"] })}</>
                            </Typography>
                            <AntSwitch
                              sx={{ marginRight: "4px" }}
                              color="default"
                              size="small"
                              checked={columnStates[option?.field]}
                              onChange={() =>
                                handleSelectedColumnToggle(option?.field)
                              }
                            />
                          </Box>
                        )
                    )
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "100%",
                        textAlign: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ fontSize: "12px" }}
                      >
                        {t("matchingnotfound", { ns: ["common"] })}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    gap: "10px",
                    justifyContent: "center",
                    marginTop: "3px",
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleReset}
                    sx={{
                      textTransform: "none",
                      minWidth: "auto",
                      lineHeight: 1.2,
                      borderColor: "black",
                      color: "black",
                      "&:hover": {
                        borderColor: "black",
                        boxShadow:
                          "0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)",
                      },
                      "&:active": {
                        borderColor: "black",
                      },
                    }}
                  >
                    {t("clear", { ns: ["common"] })}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    color="error"
                    onClick={handleColumnSave}
                    disabled={!isColumnChanged}
                    sx={{
                      textTransform: "none",
                      minWidth: "auto",
                      lineHeight: 1.2,
                      color: buttonTheme.text,
                      backgroundColor: buttonTheme.background,
                      "&:hover": {
                        backgroundColor: buttonTheme.background,
                      },
                    }}
                  >
                    {t("save", { ns: ["common"] })}
                  </Button>
                </Box>
              </Paper>
            </Popper>
          </ClickAwayListener>
        )}

        {/* Info Tooltip Component */}
        <InfoTooltip
          open={Boolean(infoAnchorEl)}
          anchorEl={infoAnchorEl}
          onClose={handleCloseInfoTooltip}
        />
      </Box>
      <TableContainer
        component={Paper}
        elevation={1}
        className="table-scroll"
        sx={{
          height: tableHeight,
          userSelect: isResizing ? "none" : "auto", // Prevent text selection during resize
        }}
      >
        <Table stickyHeader>
          <StyledTableHead>
            <TableRow
              sx={{
                padding: 0,
                backgroundColor: "#DDE6ED",
                fontSize: "14px",
                "& td": {
                  fontSize: "14px",
                },
              }}
            >
              <StyledTableCell
                width={50}
                sx={{ backgroundColor: currentTheme.background }}
              >
                {getEligibleTickets().length > 0 ? (
                  <Checkbox
                    checked={isAllSelected}
                    indeterminate={selectedRows.size > 0 && !isAllSelected}
                    onChange={handleSelectAll}
                    size="small"
                    sx={{
                      padding: 0,
                      display: "none",
                      color: currentTheme.text,
                      "&.Mui-checked": {
                        color: currentTheme.text,
                        padding: "0px 10px 0px 10px",
                      },
                      "&.MuiCheckbox-indeterminate": {
                        color: currentTheme.text,
                        padding: "0px 10px 0px 10px",
                      },
                    }}
                  />
                ) : null}
              </StyledTableCell>
              <StyledTableCell
                width={50}
                sx={{ backgroundColor: currentTheme.background }}
              />
              {tableInfo.columns.map(
                (column: any) =>
                  (column.headerName === "Actions" ||
                    tableInfo.columnVisibilityModel[column.field]) && (
                    <StyledTableCell
                      key={column.field}
                      sx={{
                        backgroundColor: currentTheme.background,
                        cursor: `${column.sortable ? "pointer" : "default"}`,
                        padding: 0,
                        color: currentTheme.text,
                        width:
                          localColumnWidths[column.field] ||
                          columnWidths[column.field] ||
                          column.width ||
                          150,
                        maxWidth:
                          localColumnWidths[column.field] ||
                          columnWidths[column.field] ||
                          column.width ||
                          150,
                        minWidth: 0, // Minimum width to accommodate "X..." with proper spacing
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          padding:
                            (localColumnWidths[column.field] ||
                              columnWidths[column.field] ||
                              column.width ||
                              150) < 60
                              ? "8px 4px"
                              : "16px",
                          height: "100%",
                          position: "relative",
                          minWidth: 0, // Allow flex items to shrink below content size
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            flex: 1,
                            minWidth: 0,
                          }}
                        >
                          <ConditionalTooltip
                            title={t(column.headerName, { ns: ["common"] })}
                            className="header-text-truncate"
                            localColumnWidths={localColumnWidths}
                          >
                            <Typography
                              sx={{
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                minWidth: 0, // Allow text to shrink
                                fontSize:
                                  (localColumnWidths[column.field] ||
                                    columnWidths[column.field] ||
                                    column.width ||
                                    150) < 80
                                    ? "12px"
                                    : "14px",
                                fontWeight: 600,
                                display: "block",
                              }}
                            >
                              {t(column.headerName, { ns: ["common"] })}
                            </Typography>
                          </ConditionalTooltip>
                          <Box
                            sx={{
                              flexShrink: 0,
                              width: "30px",
                              height: "30px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {column.sortable && (
                              <IconButton
                                size="small"
                                sx={{
                                  minWidth: 0,
                                  width: "30px",
                                  height: "30px",
                                  padding: 0,
                                }}
                                onClick={() => {
                                  if (column.sortable) {
                                    tableInfo.handleSort(column.field);
                                  }
                                }}
                              >
                                {column.field ===
                                tableInfo.SortState.sortField ? (
                                  tableInfo.SortState.sortOrder === "asc" ? (
                                    <ArrowUpwardIcon
                                      fontSize={
                                        (localColumnWidths[column.field] ||
                                          columnWidths[column.field] ||
                                          column.width ||
                                          150) < 80
                                          ? "inherit"
                                          : "small"
                                      }
                                      className="sort-icon"
                                      sx={{ opacity: 1 }}
                                    />
                                  ) : (
                                    <ArrowDownwardIcon
                                      fontSize={
                                        (localColumnWidths[column.field] ||
                                          columnWidths[column.field] ||
                                          column.width ||
                                          150) < 80
                                          ? "inherit"
                                          : "small"
                                      }
                                      className="sort-icon"
                                      sx={{ opacity: 1 }}
                                    />
                                  )
                                ) : (
                                  <ArrowUpwardIcon
                                    fontSize={
                                      (localColumnWidths[column.field] ||
                                        columnWidths[column.field] ||
                                        column.width ||
                                        150) < 80
                                        ? "inherit"
                                        : "small"
                                    }
                                    className="sort-icon"
                                    sx={{ opacity: 0 }}
                                  />
                                )}
                              </IconButton>
                            )}
                          </Box>
                        </Box>

                        <ResizeHandle
                          className={
                            isResizing === column.field ? "resizing" : ""
                          }
                          onMouseDown={(e) =>
                            handleResizeStart(e, column.field)
                          }
                        />
                      </Box>
                    </StyledTableCell>
                  )
              )}
            </TableRow>
          </StyledTableHead>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow sx={{ position: "absolute", top: "50%", left: "43%" }}>
                <TableCell
                  colSpan={tableInfo.columns.length + 2}
                  align="center"
                >
                  {CustomNoRowsOverlay()}
                </TableCell>
              </TableRow>
            ) : (
              tickets?.map((ticket, index) => (
                <Fragment key={index}>
                  <TableRow
                    hover
                    onClick={() => handleRowClick(ticket.ticketId)}
                    sx={{
                      ...compactRowStyles, // Use the styles defined above
                      "&:hover": {
                        bgcolor:
                          selectedRowId === ticket.ticketId
                            ? "#ececec"
                            : "#f9f9f9",
                      },
                      bgcolor:
                        selectedRowId === ticket.ticketId
                          ? "#ececec"
                          : expandedRow === ticket.ticketId
                          ? "#f5f5f5"
                          : index % 2 === 0
                          ? "white"
                          : colors.grey[1200],
                      transition: "background-color 0.2s ease",
                      ...(selectedRowId === ticket.ticketId && {
                        fontWeight: 500,
                      }),
                    }}
                  >
                    <StyledTableCell>
                      {ticket.status === TICKET_STATUS.PENDING ||
                      ticket.status === TICKET_STATUS.IN_PROGRESS ? (
                        <Checkbox
                          checked={selectedRows.has(ticket.id)}
                          sx={{
                            color: currentTheme.text,
                            "&.Mui-checked": {
                              color: currentTheme.text,
                            },
                            "&.MuiCheckbox-indeterminate": {
                              color: currentTheme.text,
                            },
                          }}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleRowSelect(ticket.id);
                          }}
                          size="small"
                        />
                      ) : null}
                    </StyledTableCell>
                    <StyledTableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedRow(
                            expandedRow === ticket.id ? null : ticket.id
                          );

                          if (expandedRow !== ticket.id) {
                            GetFlowData({ ticket });
                          }
                        }}
                        sx={{ cursor: "pointer" }}
                      >
                        {expandedRow === ticket.id ? (
                          <ArrowDropDownIcon />
                        ) : (
                          <ArrowRightIcon />
                        )}
                      </IconButton>
                    </StyledTableCell>

                    {tableInfo.columns.map(
                      (column: any) =>
                        (column.headerName === "Actions" ||
                          tableInfo.columnVisibilityModel[column.field]) && (
                          <StyledTableCell
                            key={column.field}
                            sx={{
                              width:
                                localColumnWidths[column.field] ||
                                columnWidths[column.field] ||
                                column.width ||
                                150,
                              maxWidth:
                                localColumnWidths[column.field] ||
                                columnWidths[column.field] ||
                                column.width ||
                                150,
                              minWidth: 50, // Minimum width to accommodate "X..." with proper spacing
                              overflow: "hidden",
                              padding:
                                (localColumnWidths[column.field] ||
                                  columnWidths[column.field] ||
                                  column.width ||
                                  150) < 60
                                  ? "8px 4px"
                                  : "8px 4px",
                              // Add slight text emphasis for selected row
                              ...(selectedRowId === ticket.ticketId && {
                                color: colors.grey[800] || "#424242",
                              }),
                            }}
                          >
                            {renderCellContent(column, ticket)}
                          </StyledTableCell>
                        )
                    )}
                  </TableRow>
                  <TableRow>
                    <TableCell
                      style={{
                        padding: 0,
                    overflow: "hidden",
                  }}
              colSpan={
                tableInfo.columns.filter(
                  (col: any) =>
                    col.headerName === "Actions" ||
                    tableInfo.columnVisibilityModel[col.field]
                ).length + 2
              }
            >
                      <Collapse
                        sx={{ 
                          padding: 0,
                          width: "100%",
                        }}
                        in={expandedRow === ticket.id}
                        timeout="auto"
                        unmountOnExit
                      >
                        <ProcessFlow
                          currentStep={ticket.currentStep}
                          ticket={ticket}
                          FlowItems={FlowItems}
                          isExpanded={isExpanded}
                          siteTimeZone={siteTimeZone}
                        />
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </Fragment>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <CustomPagination
        totalCount={tableInfo.totalCount}
        page={tableInfo.paginationOptions.page}
        rowsPerPage={tableInfo.paginationOptions.rowsPerPage}
        onPageChange={tableInfo.paginationOptions.handleChangePage}
        onRowsPerPageChange={
          tableInfo.paginationOptions.handleChangeRowsPerPage
        }
      />
      <BulkAssignModal
        open={isBulkAssignModalOpen}
        onClose={handleCloseBulkAssignModal}
        selectedTicketsData={selectedTicketsData}
        userList={userList || []}
        selectedAssignee={selectedAssignee}
        onAssigneeChange={handleAssigneeChange}
        onSave={handleSaveBulkAssignment}
      />
    </Box>
  );
};

export default TicketSystem;
