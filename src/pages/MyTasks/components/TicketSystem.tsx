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
  TablePagination,
} from "@mui/material";
import ProcessFlow from "./ProcessFlow";
import SearchBar from "../../../components/table/components/searchbar/Searchbar";
import TicketSystemHandler from "../handlers/TicketSystemHandler";
import AppsIcon from "@mui/icons-material/Apps";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import SearchIcon from "@mui/icons-material/Search";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import { ResizableCell } from "./ResizableCell";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import ExportToExcel from "../../../components/export/Export";
import {
  BUSINESS_CRITICAL,
  CRITICAL,
  NON_CRITICAL,
  Stat_utory,
  Statutory,
  Non_Statutory,
} from "../constants/TicketsConstants";
import { Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";

import { useThemeContext } from "../../../theme/ThemeProvider";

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

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontSize: 14,
  padding: theme.spacing(2),
  position: "relative",
  "&:hover .sort-icon": {
    opacity: 1,
  },
  "&:last-child": {
    borderRight: "none",
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: 1,
  backgroundColor: theme.palette.background.paper,
}));

export const ChipGenarater = ({ field }: { field: string }) => {
  const colors = palette();
  if (!field || typeof field !== "string") {
    return "-";
  }

  const getColors = (status: string) => {
    const Green = {
      background: colors.plannerStatus.approved,
      color: `${colors.common.white}`,
      borderColor: colors.plannerStatus.approved,
    };
    const Red = {
      background: colors.warning.light,
      color: `${colors.common.white}`,
      borderColor: colors.warning.light,
    };
    switch (status) {
      case "InProgress":
        return {
          background: `${colors.statusColors.yellow.main}`,
          color: `${colors.common.black}`,
          borderColor: `${colors.statusColors.yellow.border}`,
        };
      case "Resolved":
        return Green;
      case "Pending":
        return Red;
      case "Cancelled":
        return {
          background: `${colors.statusColors.lightBlue.main}`,
          color: `${colors.common.white}`,
          borderColor: `${colors.statusColors.lightBlue.border}`,
        };
      case "Deferred":
        return {
          background: `${colors.statusColors.grey.main}`,
          color: `${colors.common.white}`,
          borderColor: `${colors.statusColors.grey.border}`,
        };
      case "Blocked":
        return {
          background: `${colors.statusColors.deepOrange.main}`,
          color: `${colors.common.white}`,
          borderColor: `${colors.statusColors.deepOrange.border}`,
        };
      case "Critical":
        return Red;
      case "Statutory":
        return Red;
      case "Non-Critical":
        return Green;
      case "Non-Statutory":
        return Green;
      default:
        return Red;
    }
  };

  const color = getColors(field);
  return (
    <Chip
      label={field?.toUpperCase()}
      size="small"
      sx={{
        backgroundColor: color.background,
        color: color.color,
        border: `1px solid ${color.borderColor}`,
        fontWeight: 500,
        height: "24px",
        "& .MuiChip-label": {
          padding: "0 12px",
          marginTop: "1.5px",
        },
        "&:hover": {
          backgroundColor: color.background,
        },
      }}
    />
  );
};

const isDateField = (fieldName: string): boolean => {
  const dateFields = [
    "createdOn",
    "targetStart",
    "targetFinish",
    "lastLogDate",
    "Closed",
  ];
  return dateFields.includes(fieldName);
};

const shouldShowTime = (fieldName: string): boolean => {
  const timeFields = ["createdOn", "lastLogDate", "Closed"];
  return timeFields.includes(fieldName);
};

const isChipField = (fieldName: string): boolean => {
  return ["status", "businessCritical", "statutory"].includes(fieldName);
};

const TicketSystem = ({ tableInfo }: any) => {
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
    setExpandedRow,
    handleToggleList,
    handleSelectedColumnToggle,
    handleClickAway,
    setSearchColumnQuery,
    handleColumnSave,
    handleReset,
    GetFlowData,
    handleColumnResize,
  } = TicketSystemHandler({ tableInfo });
  const colors = palette();
  const { t } = useTranslation(["common", "search", "AllTickets"]);
  const { mode } = useThemeContext();
  const currentTheme = colors.tableheader[mode] || colors.tableheader.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentThemeID = colors.CP_THEME[mode] || colors.CP_THEME.default;

  // Force re-render on isActive change
  const [filterActive, setFilterActive] = useState(false);

  useEffect(() => {
    if (tableInfo?.manageAdvancedFilter?.isActive !== filterActive) {
      setFilterActive(tableInfo?.manageAdvancedFilter?.isActive);
    }
  }, [tableInfo?.manageAdvancedFilter?.isActive]);

  const renderCellContent = (column: any, ticket: any) => {
    let value = ticket[column.field];
    const currentWidth = columnWidths[column.field] || column.minWidth || 150;

    if (column.field === BUSINESS_CRITICAL) {
      value = ticket.businessCritical ? CRITICAL : NON_CRITICAL;
    }

    if (column.field === Stat_utory) {
      value = ticket.statutory ? Statutory : Non_Statutory;
    }

    if (!value) return "-";

    if (isChipField(column.field)) {
      return <ChipGenarater field={value} />;
    }

    if (isDateField(column.field)) {
      return (
        <FormattedDateTimeGrid
          date={value}
          showTime={shouldShowTime(column.field)}
        />
      );
    }

    return (
      <Tooltip
        title={value}
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              color: "white !important",
              fontSize: "0.9rem",
              boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
              borderRadius: "4px",
            },
          },
        }}
      >
        <Typography
          sx={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: `${currentWidth - 32}px`, // Subtract padding
            display: "block",
            color:
              column.field === "ticketId" ? currentThemeID.background : "black",
          }}
        >
          {value}
        </Typography>
      </Tooltip>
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
        )}{" "}
        {/* // TODO: Add translation */}
      </div>
    );
  }

  return (
    <Box
      ref={containerRef}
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
        }}
      >
        <Box sx={{ display: "flex", alignItems: "start", gap: 3 }}>
          <SearchBar
            searchValue={tableInfo.searchState.searchValue}
            handleClearSearch={tableInfo.searchState.handleClearSearch}
            handleChange={tableInfo.searchState.handleChange}
          />
          <Button
            // style={{ display: "none" }}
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
              marginBottom: 1,
              fontSize: 13,
              marginLeft: 1,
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
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                border: "none",
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                ".MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
              },
            }}
            onClick={() => {
              tableInfo?.manageAdvancedFilter?.handleFilterDrawer(true);
            }}
          >
            {t("Filters", { ns: ["common"] })}
          </Button>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {tableInfo.export && (
            <ExportToExcel
              DisableExport={tableInfo?.data.length}
              filename={`${tableInfo?.exportName}`}
              searchQuery={""}
              exportEndpoint={`${tableInfo?.exportEndpoint ?? ""}`}
            />
          )}
          <div className="apps-icon-wrapper">
            <Tooltip
              title={t("manageColumns", { ns: ["home"] })}
              arrow
              componentsProps={{
                tooltip: {
                  sx: {
                    bgcolor: "red",
                    color: "white !important",
                    fontSize: "0.9rem",
                    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
                    borderRadius: "4px",
                  },
                },
                arrow: {
                  sx: {
                    color: "red",
                  },
                },
              }}
            >
              <AppsIcon
                className="icon-custom"
                sx={{ cursor: "pointer" }}
                onClick={handleToggleList}
              />
            </Tooltip>
          </div>
        </Box>
        {Boolean(anchorEl) && (
          <ClickAwayListener
            onClickAway={handleClickAway}
            mouseEvent="onMouseDown"
            touchEvent="onTouchStart"
          >
            <Popper
              open={Boolean(anchorEl)}
              anchorEl={anchorEl}
              placement="bottom-start"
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
                  sx={{
                    flexGrow: 1,
                    maxHeight: 180,
                    overflowY: "auto",
                    marginBottom: 0.1,
                  }}
                >
                  {filteredColumnOptions?.length > 0 ? (
                    filteredColumnOptions?.map((option: any) => (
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
                    ))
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
      </Box>
      <TableContainer
        component={Paper}
        elevation={1}
        sx={{ height: tableHeight, overflowY: "auto" }}
      >
        <Table stickyHeader>
          <StyledTableHead>
            <TableRow sx={{ backgroundColor: "#DDE6ED" }}>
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
                          columnWidths[column.field] || column.minWidth || 150,
                      }}
                    >
                      <ResizableCell
                        width={
                          columnWidths[column.field] || column.minWidth || 150
                        }
                        onResize={(width: any) =>
                          handleColumnResize(column.field, width)
                        }
                        minWidth={column.minWidth}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            padding: 2,
                            height: "100%",
                          }}
                        >
                          {column.headerName}
                          {column.sortable && (
                            <>
                              {column.field ===
                              tableInfo.SortState.sortField ? (
                                tableInfo.SortState.sortOrder === "asc" ? (
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      if (column.sortable) {
                                        tableInfo.handleSort(column.field);
                                      }
                                    }}
                                  >
                                    <ArrowUpwardIcon
                                      fontSize="small"
                                      className="sort-icon"
                                      sx={{ opacity: 1 }}
                                    />
                                  </IconButton>
                                ) : (
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      if (column.sortable) {
                                        tableInfo.handleSort(column.field);
                                      }
                                    }}
                                  >
                                    <ArrowDownwardIcon
                                      fontSize="small"
                                      className="sort-icon"
                                      sx={{ opacity: 1 }}
                                    />
                                  </IconButton>
                                )
                              ) : (
                                <IconButton
                                  size="small"
                                  onClick={() => {
                                    if (column.sortable) {
                                      tableInfo.handleSort(column.field);
                                    }
                                  }}
                                >
                                  <ArrowUpwardIcon
                                    fontSize="small"
                                    className="sort-icon"
                                    sx={{ opacity: 0 }}
                                  />
                                </IconButton>
                              )}
                            </>
                          )}
                        </Box>
                      </ResizableCell>
                    </StyledTableCell>
                  )
              )}
            </TableRow>
          </StyledTableHead>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow sx={{ position: "absolute", top: "50%", left: "43%" }}>
                <TableCell
                  colSpan={tableInfo.columns.length + 1}
                  align="center"
                >
                  {CustomNoRowsOverlay()}
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket, index) => (
                <Fragment key={index}>
                  <TableRow
                    hover
                    onClick={() => {
                      setExpandedRow(
                        expandedRow === ticket.ticketId ? null : ticket.ticketId
                      );

                      if (expandedRow !== ticket.ticketId) {
                        GetFlowData({ ticket });
                      }
                    }}
                    sx={{
                      cursor: "pointer",
                      "&:hover": { bgcolor: "grey.50" },
                      bgcolor:
                        expandedRow === ticket.ticketId ? "grey.50" : "inherit",
                    }}
                  >
                    <StyledTableCell>
                      <IconButton size="small">
                        {expandedRow === ticket.ticketId ? (
                          <ArrowDropUpIcon />
                        ) : (
                          <ArrowDropDownIcon />
                        )}
                      </IconButton>
                    </StyledTableCell>
                    {tableInfo.columns.map(
                      (column: any) =>
                        (column.headerName === "Actions" ||
                          tableInfo.columnVisibilityModel[column.field]) && (
                          <StyledTableCell key={column.field}>
                            {renderCellContent(column, ticket)}
                          </StyledTableCell>
                        )
                    )}
                  </TableRow>
                  <TableRow>
                    <TableCell
                      style={{
                        padding: 0,
                      }}
                      colSpan={14}
                    >
                      <Collapse
                        sx={{ padding: 0 }}
                        in={expandedRow === ticket.ticketId}
                        timeout="auto"
                        unmountOnExit
                      >
                        <ProcessFlow
                          currentStep={ticket.currentStep}
                          ticket={ticket}
                          FlowItems={FlowItems}
                          isExpanded={isExpanded}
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
      <TablePagination
        labelRowsPerPage={t("itemPerPage" , {ns: ["search"]})}
        rowsPerPageOptions={tableInfo.paginationOptions.size}
        component="div"
        count={tableInfo.totalCount}
        rowsPerPage={tableInfo.paginationOptions.rowsPerPage}
        page={tableInfo.paginationOptions.page}
        onPageChange={tableInfo.paginationOptions.handleChangePage}
        onRowsPerPageChange={
          tableInfo.paginationOptions.handleChangeRowsPerPage
        }
      />
    </Box>
  );
};

export default TicketSystem;
