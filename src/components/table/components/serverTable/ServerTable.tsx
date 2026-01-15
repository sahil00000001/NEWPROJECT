import * as React from "react";
import {
  Box,
  TextField,
  Typography,
  Button,
  ClickAwayListener,
  InputAdornment,
  Paper,
  Popper,
  styled,
  Switch,
  Select,
  MenuItem,
  FormControl,
  IconButton,
  CircularProgress,
} from "@mui/material";
import "./table.scss";
import { DataGrid } from "@mui/x-data-grid";
import useServerTableHandler from "./handlers/ServerTableHandler";
import { useTranslation } from "react-i18next";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ExportToExcel from "../../../export/Export";
import AppsIcon from "@mui/icons-material/Apps";
import { TestId } from "../../constant/TableConstant";
import { palette } from "../../../../theme/palette";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import { useState } from "react";
import CAutocomplete from "../../../formComponents/AutoComplete";
import CustomTooltip from "../../../Tooltip/portalTooltip";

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
    boxShadow: "unset",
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

// Custom Pagination Component
const CustomPagination = React.memo(
  ({
    paginationModel,
    totalCount,
    pageSizeOptions,
    onPaginationModelChange,
    t,
  }: any) => {
    const colors = palette();
    const currentPage = paginationModel?.page + 1;
    const pageSize = paginationModel?.pageSize;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startItem = paginationModel?.page * pageSize + 1;
    const endItem = Math.min(
      (paginationModel?.page + 1) * pageSize,
      totalCount
    );
    const hasNoData = totalCount === 0;

    const handlePageSizeChange = (newPageSize: number) => {
      if (hasNoData) return;
      onPaginationModelChange({ page: 0, pageSize: newPageSize }, "pagination");
    };

    const handlePageChange = (newPage: number) => {
      if (hasNoData) return;
      onPaginationModelChange(
        { ...paginationModel, page: newPage - 1 },
        "pagination"
      );
    };

    if (currentPage !== 1 && currentPage > totalPages) {
      onPaginationModelChange({ ...paginationModel, page: 0 }, "pagination");
    }

    const getVisiblePages = () => {
      const delta = 2;
      const range = [];
      const rangeWithDots = [];

      for (
        let i = Math.max(2, currentPage - delta);
        i <= Math.min(totalPages - 1, currentPage + delta);
        i++
      ) {
        range.push(i);
      }

      if (currentPage - delta > 2) {
        rangeWithDots.push(1, "...");
      } else {
        rangeWithDots.push(1);
      }

      rangeWithDots.push(...range);

      if (currentPage + delta < totalPages - 1) {
        rangeWithDots.push("...", totalPages);
      } else if (totalPages > 1) {
        rangeWithDots?.push(totalPages);
      }

      return rangeWithDots;
    };

    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "end",
          alignItems: "center",
          px: 2,
        }}
        className="custom-pagination"
      >
        {/* Left side - Items per page */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography variant="body2">
            {t("itemPerPage", { ns: "search" })}:
          </Typography>
          <FormControl size="small">
            <Select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              disabled={hasNoData}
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
              {pageSizeOptions?.map((size: number) => (
                <MenuItem key={size} value={size}>
                  {size}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              marginRight: 2,
            }}
          >
            <Typography variant="body2" color="">
              {/*  Show proper text when no data */}
              {hasNoData
                ? "0-0 of 0"
                : `${startItem}-${endItem} of ${totalCount}`}
            </Typography>
          </Box>
        </Box>

        {/* Right side - Pagination controls */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {/* First page */}
          <IconButton
            size="small"
            disabled={currentPage === 1 || hasNoData}
            onClick={() => handlePageChange(1)}
            sx={{
              color: "#000000de",
              width: 32,
              height: 32,
              border: `none`,
              boxShadow: "none",
              "&:disabled": {
                backgroundColor: "transparent",
                borderColor: "transparent",
              },
            }}
          >
            <FirstPageIcon fontSize="small" />
          </IconButton>

          {/* Previous page */}
          <IconButton
            size="small"
            disabled={currentPage === 1 || hasNoData} // disable when no data
            onClick={() => handlePageChange(currentPage - 1)}
            sx={{
              color: "#000000de",
              width: 32,
              height: 32,
              border: `none`,
              boxShadow: "none",
              "&:disabled": {
                backgroundColor: "transparent",
                borderColor: "transparent",
              },
            }}
          >
            <KeyboardArrowLeftIcon fontSize="small" />
          </IconButton>

          {/* Page numbers */}
          {getVisiblePages()?.map((page, index) => (
            <React.Fragment key={index}>
              {page === "..." ? (
                <Typography
                  variant="body2"
                  sx={{
                    px: 1,
                    py: 0.5,
                    fontSize: "14px",
                    color: colors.text.secondary,
                  }}
                >
                  ...
                </Typography>
              ) : (
                <Button
                  size="small"
                  variant={currentPage === page ? "contained" : "outlined"}
                  onClick={() => handlePageChange(Number(page))}
                  disabled={hasNoData} //  Disable when no data
                  sx={{
                    minWidth: 20,
                    width: 25,
                    height: 25,
                    fontSize: "14px",
                    boxShadow: "none",
                    borderRadius: "5px",
                    fontWeight: 400,
                    backgroundColor:
                      currentPage === page ? `#dde6ed` : "transparent",
                    color: currentPage === page ? "#000" : colors.text.primary,
                    border: `none`,
                    "&:hover": {
                      backgroundColor:
                        currentPage === page ? `#dde6ed` : `#dde6ed`,
                      borderColor: "unset",
                      border: `none`,
                    },
                    "&:disabled": {
                      //  Add disabled styling
                      opacity: 0.5,
                      cursor: "not-allowed",
                    },
                  }}
                >
                  {page}
                </Button>
              )}
            </React.Fragment>
          ))}

          {/* Next page */}
          <IconButton
            size="small"
            disabled={currentPage === totalPages || hasNoData}
            onClick={() => handlePageChange(currentPage + 1)}
            sx={{
              color: "#000000de",
              width: 32,
              height: 32,
              border: `none`,
              "&:disabled": {
                backgroundColor: "transparent",
                borderColor: "transparent",
              },
            }}
          >
            <KeyboardArrowRightIcon fontSize="small" />
          </IconButton>

          {/* Last page */}
          <IconButton
            size="small"
            disabled={currentPage === totalPages || hasNoData}
            onClick={() => handlePageChange(totalPages)}
            sx={{
              fontSize: "14px",
              color: "#000000de",
              width: 32,
              height: 32,
              border: `none`,
              "&:disabled": {
                backgroundColor: "transparent",
                borderColor: "transparent",
              },
            }}
          >
            <LastPageIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
    );
  }
);

// Custom Dropdowns Component - Separated UI logic
const CustomDropdowns = ({ dropdownConfig }: { dropdownConfig: any }) => {
  if (!dropdownConfig?.enabled || !dropdownConfig?.dropdowns) {
    return null;
  }

  return (
    <Box
      className="custom-dropdowns"
      sx={{ display: "flex", gap: 1, alignItems: "center" }}
    >
      {dropdownConfig.dropdowns.map((dropdown: any, index: number) => (
        <Box
          key={dropdown.name || index}
          sx={{ minWidth: 180, position: "relative" }}
        >
          <CAutocomplete
            control={dropdown.control}
            options={dropdown.options || []}
            name={dropdown.name}
            label={dropdown.label}
            placeholder={dropdown.placeholder}
            disabled={dropdown.loading}
            clearable={dropdown.clearable}
            customSX={{
              minWidth: 200,
              "& .MuiFormControl-root": {
                marginBottom: 0,
                minHeight: "auto",
                height: "auto",
              },
              "& .MuiInputBase-root": {
                height: "40px",
                fontSize: "14px",
              },
              "& .MuiInputLabel-root": {
                fontSize: "14px",
                transform: "translate(14px, 12px) scale(1)",
                "&.MuiInputLabel-shrink": {
                  transform: "translate(14px, -9px) scale(0.75)",
                },
              },
            }}
          />
          {dropdown.loading && (
            <CircularProgress
              size={16}
              sx={{
                position: "absolute",
                right: 35,
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 10,
              }}
            />
          )}
        </Box>
      ))}
    </Box>
  );
};

const ServerTable: React.FC<any> = ({ tableInfo, handleTableChanges }: any) => {
  const colors = palette();
  const { t } = useTranslation(["common", "search"]);

  const {
    paginationModel,
    sortModel,
    searchTerm,
    searchColumnQuery,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    dataList,
    handleSortModelChange,
    handleSearchChange,
    handleClearSearch,
    onFilterChange,
    setSearchColumnQuery,
    handleToggleList,
    handleClickAway,
    handleSelectedColumnToggle,
    handleColumnSave,
    handleReset,
  } = useServerTableHandler({ tableInfo, handleTableChanges });

  const [lastFilterState, setLastFilterState] = useState(
    tableInfo?.manageAdvancedFilter?.isActive
  );
  if (
    tableInfo?.manageAdvancedFilter?.isActive !== lastFilterState &&
    paginationModel
  ) {
    handleTableChanges(
      { page: 0, pageSize: paginationModel.pageSize },
      "pagination"
    );
    setLastFilterState(tableInfo?.manageAdvancedFilter?.isActive);
  }

  const getFilteredColumns = () => {
    const filteredColumns = new Set();

    if (tableInfo?.manageAdvancedFilter?.appliedFilters) {
      Object.entries(tableInfo.manageAdvancedFilter.appliedFilters).forEach(
        ([key, value]) => {
          // Skip if value is null, undefined, empty string, or false
          if (
            value !== null &&
            value !== undefined &&
            value !== "" &&
            value !== false
          ) {
            const columnMapping =
              tableInfo?.manageAdvancedFilter?.columnMapping || {};
            const columnField = columnMapping[key] || key;
            filteredColumns.add(columnField);
          }
        }
      );
    }
    return filteredColumns;
  };

  const filteredColumns = getFilteredColumns();

  function CustomNoRowsOverlay() {
    return (
      <div className="no-data">
        <img src={"/image/generic/no-data.svg"} alt="No Data" />
        {!tableInfo?.showLoader && (
          <p>
            {tableInfo?.noDataMessage ||
              t("No Records Available", { ns: ["common"] })}
          </p>
        )}
      </div>
    );
  }

  // Apply saved widths to columns
  const modifiedColumns = tableInfo?.columns?.map((column: any) => ({
    ...column,
    headerClassName: filteredColumns.has(column.field)
      ? `filtered-column-header ${column.headerClassName}`
      : column.headerClassName,
    sortable: true,
    renderHeader: (params: any) => {
      const headerText = params?.colDef?.headerName;
      const isFiltered = filteredColumns.has(params.field);

      return (
        <CustomTooltip value={headerText}>
          <Box
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              width: "100%",
              height: "100%",
              overflow: "hidden",
              cursor: "pointer",
            }}
          >
            {isFiltered && (
              <Box
                sx={{
                  position: "absolute",
                  right: "4px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  backgroundColor: "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 1,
                  pointerEvents: "none",
                }}
              >
                <FilterListIcon
                  sx={{
                    width: "20px",
                    height: "20px",
                    color: "black",
                    fontSize: "20px",
                  }}
                />
              </Box>
            )}
            <Typography
              variant="body2"
              sx={{
                fontWeight: "bold",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                paddingRight: isFiltered ? "30px" : "0px",
                width: "100%",
                pointerEvents: "none",
              }}
            >
              {headerText}
            </Typography>
          </Box>
        </CustomTooltip>
      );
    },
    renderCell:
      column.renderCell ??
      ((params: any) => (
        <CustomTooltip value={params?.value}>{params?.value}</CustomTooltip>
      )),
  }));

  return (
    <>
      <Box
        className={`custom-margin table-header ${tableInfo?.tableHeaderClassName}`}
      >
        <Box component="div">
          {tableInfo?.search && (
            <TextField
              variant="outlined"
              size="small"
              onChange={handleSearchChange}
              value={searchTerm}
              placeholder={t("searchHere", { ns: "search" })}
              data-testId="searchbar"
              sx={{
                marginLeft: 2,
                marginRight: 1,
                width: "400px",
                "& .MuiInputBase-root": {
                  borderRadius: "8px",
                },
                "&.MuiInputBase-input ": {
                  borderColor: colors.grey[500],
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    {searchTerm && (
                      <CloseIcon
                        onClick={handleClearSearch}
                        sx={{ cursor: "pointer", fontSize: "15px" }}
                      />
                    )}
                  </InputAdornment>
                ),
              }}
            />
          )}

          {/* Custom Dropdowns - Inline with search */}
          <CustomDropdowns dropdownConfig={tableInfo?.dropdownConfig} />

          {/* Legacy dropdown support for backward compatibility */}
          {tableInfo?.Isdropdown && (
            <Box className="is-dropdown" sx={{ minWidth: 180, flexShrink: 0 }}>
              <CAutocomplete
                control={tableInfo?.Isdropdown?.control}
                options={tableInfo?.Isdropdown?.options}
                name={tableInfo?.Isdropdown?.name}
                label={t("select", { ns: "common" })}
                customSX={{
                  "& .MuiInputBase-root": {
                    height: "40px",
                  },
                }}
              />
            </Box>
          )}
        </Box>
        <Box
          component="div"
          className="buttons"
          sx={{ display: "flex", gap: "10px" }}
        >
          <Box component="div">
            {tableInfo?.export && (
              <ExportToExcel
                filename={`${tableInfo?.exportName}`}
                searchQuery={`${searchTerm}`}
                exportEndpoint={tableInfo?.exportEndpoint}
                exportPayload={tableInfo?.exportPayload}
                DisableExport={tableInfo?.disableExport}
              />
            )}
          </Box>

          <Box component="div">
            {tableInfo?.manageAdvancedFilter?.advancedFilter && (
              <Button
                className="custom-export-button"
                variant="outlined"
                data-testid="export-btn"
                startIcon={
                  tableInfo?.manageAdvancedFilter?.isActive ? (
                    <FilterListOffIcon sx={{ color: colors.common.white }} />
                  ) : (
                    <FilterListIcon sx={{ color: colors.grey[800] }} />
                  )
                }
                sx={{
                  minHeight: 40,
                  fontSize: 13,
                  flexShrink: 0,
                  color: tableInfo?.manageAdvancedFilter?.isActive
                    ? colors.common.white
                    : colors.grey[800],
                  border: `1px solid ${colors.grey[400]}`,
                  boxShadow: "none",
                  textTransform: "none",
                  backgroundColor: tableInfo?.manageAdvancedFilter?.isActive
                    ? colors.grey["800"]
                    : "transparent",
                  "&:hover": {
                    border: `1px solid ${colors.grey[600]}`,
                    color: tableInfo?.manageAdvancedFilter?.isActive
                      ? colors.common.white
                      : colors.grey[800],
                    backgroundColor: tableInfo?.manageAdvancedFilter?.isActive
                      ? colors.grey["800"]
                      : "transparent",
                  },
                }}
                onClick={() =>
                  tableInfo?.manageAdvancedFilter?.handleFilterDrawer(true)
                }
              >
                {t("Filters", { ns: ["common"] })}
              </Button>
            )}
          </Box>

          <Box component="div">
            {tableInfo?.manageColumn && (
              <Box component="div">
                <div className="apps-icon-wrapper">
                  <CustomTooltip
                    value={t("manageColumns", { ns: ["home"] })}
                    alwaysShow
                    isText={false}
                  >
                    <AppsIcon
                      className="icon-custom"
                      sx={{ cursor: "pointer" }}
                      onClick={handleToggleList}
                      data-testid={TestId.columndropdownBtn}
                    />
                  </CustomTooltip>
                </div>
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
                            value={searchColumnQuery}
                            onChange={(e) =>
                              setSearchColumnQuery(
                                e.target.value.replace(
                                  /^\s+|\s{2,}|\s+$/g,
                                  (_, offset) => (offset === 0 ? "" : " ")
                                )
                              )
                            }
                            placeholder={t("seachhere", { ns: ["common"] })}
                            data-testid={TestId.searchbar}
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
                                  {t(option.headerName, { ns: ["common"] })}
                                </Typography>
                                <AntSwitch
                                  sx={{ marginRight: "4px" }}
                                  color="default"
                                  size="small"
                                  checked={columnStates[option?.field]}
                                  onChange={() =>
                                    handleSelectedColumnToggle(option?.field)
                                  }
                                  data-testid={TestId.antswitch}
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
                            data-testid={TestId.clearbtn}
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
                            data-testid={TestId.savebtn}
                            sx={{
                              textTransform: "none",
                              minWidth: "auto",
                              lineHeight: 1.2,
                              color: colors.common.white,
                              backgroundColor: colors.orange.main,
                              "&:hover": {
                                backgroundColor: colors.orange.main,
                              },
                            }}
                            onClick={handleColumnSave}
                            disabled={isSaveDisabled}
                          >
                            {t("save", { ns: ["common"] })}
                          </Button>
                        </Box>
                      </Paper>
                    </Popper>
                  </ClickAwayListener>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {dataList && (
          <DataGrid
            slots={{
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoRowsOverlay,
            }}
            rowHeight={42}
            columnHeaderHeight={42}
            disableRowSelectionOnClick={false}
            disableVirtualization
            hideFooter={true}
            sx={{
              "& .MuiDataGrid-sortButton": {
                padding: "0px 0px 0px 0px !important",
                width: "20px",
                height: "20px",
              },
              "& .MuiDataGrid-sortIcon": {
                width: "20px",
                height: "20px",
                marginLeft: "0px !important",
              },
              "& .MuiDataGrid-columnHeader .MuiDataGrid-iconButtonContainer": {
                marginLeft: "0px !important",
              },
              "& .MuiDataGrid-columnHeaderTitleContainer .MuiIconButton-root": {
                marginLeft: "0px !important",
              },
              "& .MuiDataGrid-row--borderBottom .MuiDataGrid-filler": {
                background: colors.grey[1000],
              },
              "& .MuiDataGrid-cell": {
                borderTop: "unset",
                whiteSpace: "normal !important",
                wordWrap: "break-word",
                lineHeight: "1.2",
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                alignItems: "center",
                justifyContent: "center",
                padding: "10px",
                minHeight: "42px",
                boxSizing: "border-box",
              },
              "& .MuiDataGrid-columnSeparator": {
                visibility: "visible",
                color: "gray",
              },
              "& .MuiDataGrid-columnHeaders": {
                borderBottom: "1px solid #ccc",
              },
              "& .MuiDataGrid-row:nth-of-type(odd)": {
                backgroundColor: colors.background.paper,
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: colors.grey[1200],
                border: `1px dashed ${colors.grey[200]}`,
              },
              "& .filtered-column-header": {
                position: "relative",
                overflow: "hidden",
                backgroundColor: `${colors.background.filterColor} !important`,
              },
              "& .super-theme--header ": {
                backgroundColor: `${colors.grey[1000]}`,
              },
              "& .status-cell-operational.MuiDataGrid-cell--textLeft ": {
                fontWeight: 700,
                color: colors.success.light,
              },
              "& .status-cell-construction": {
                fontWeight: 700,
                color: colors.warning.light,
              },
              "& .status-cell-design": {
                fontWeight: 700,
                color: colors.error.light,
              },
              "& .MuiDataGrid-scrollbarFiller .MuiDataGrid-scrollbarFiller--header":
                {
                  backgroundColor: `${colors.grey[1200]} `,
                },
              "& .MuiSvgIcon-fontSizeMedium": {
                fontSize: "18px",
              },
              "& .css-3eek4p-MuiDataGrid-main": {
                height: "60vh",
                overflow: "auto",
              },
              "--DataGrid-overlayHeight": "300px",
              "& .MuiDataGrid-main": {
                height: "calc(95vh - 300px)",
                overflow: "auto",
              },
              "& .MuiDataGrid-virtualScroller": {
                overflowY: "auto",
                backgroundColor: colors.grey[150],
              },
              "& .MuiDataGrid-row": {
                maxHeight: "none!important",
              },
              "& .MuiDataGrid-scrollbarFiller--header": {
                width: "0 !important",
                minWidth: "0 !important",
                backgroundColor: `${colors.grey[1200]} !important`,
              },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                outline: "none !important",
                backgroundColor: "transparent !important",
              },
              "& .MuiDataGrid-actionsCell": {
                "&:focus, &:focus-within": {
                  outline: "none !important",
                  backgroundColor: "transparent !important",
                },
              },
              "& .MuiDataGrid-cell:hover, & .MuiDataGrid-cell:focus-within:hover":
                {
                  backgroundColor: "transparent !important",
                },
              "& .MuiDataGrid-actionsCell .MuiButtonBase-root:hover": {
                backgroundColor: "transparent !important",
              },
              "& .MuiDataGrid-row:hover": {
                outline: "none !important",
              },
            }}
            rows={tableInfo?.data}
            columns={modifiedColumns}
            rowCount={tableInfo?.totalCount}
            filterMode="server"
            onFilterModelChange={onFilterChange}
            disableColumnMenu={tableInfo?.disableColumnMenu ?? false}
            sortingMode="server"
            sortModel={sortModel}
            columnVisibilityModel={tableInfo?.columnVisibilityModel}
            onSortModelChange={(model) => {
              // Skip actions column sorting
              if (model.length === 0 || model[0]?.field !== "actions") {
                handleSortModelChange(model);
              }
            }}
          />
        )}

        {/* Custom Pagination */}
        {tableInfo?.pagination && (
          <CustomPagination
            paginationModel={paginationModel}
            totalCount={tableInfo?.totalCount}
            pageSizeOptions={tableInfo?.paginationOptions?.size}
            onPaginationModelChange={handleTableChanges}
            t={t}
          />
        )}
      </Box>
    </>
  );
};

export default ServerTable;
