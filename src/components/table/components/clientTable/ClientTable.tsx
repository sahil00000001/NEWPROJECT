import { DataGrid } from "@mui/x-data-grid";
import ClientTableHandler from "./handler/ClientTableHandler";
import SearchBar from "../searchbar/Searchbar";
import SearchIcon from "@mui/icons-material/Search";
import { TestId } from "../../constant/TableConstant";
import {
  Box,
  Button,
  ClickAwayListener,
  InputAdornment,
  Paper,
  Popper,
  styled,
  Switch,
  TextField,
  Typography,
  Pagination,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import { palette } from "../../../../theme/palette";
import "./ClientTable.scss";
import { useTranslation } from "react-i18next";
import "../../../../index.css";
import ExportToExcel from "../../../export/Export";
import AppsIcon from "@mui/icons-material/Apps";
import { useThemeContext } from "../../../../theme/ThemeProvider";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import { useState, useEffect, useMemo } from "react"; // Added useEffect import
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

export const CircularActionButton = ({ 
  icon: Icon, 
  onClick, 
  testId, 
  color = 'rgba(0, 0, 0, 0.54)' 
}: { 
  icon: any; 
  onClick: () => void; 
  testId?: string;
  color?: string;
}) => (
  <Box
    sx={{
      width: 32,
      height: 32,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: 'rgba(0, 0, 0, 0.08)',
      },
    }}
    data-testid={testId}
    onClick={onClick}
  >
    <Icon sx={{ fontSize: 18, color }} />
  </Box>
);

// Custom Pagination Component
const CustomPagination = ({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
}: {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}) => {
  const { t } = useTranslation(["common", "search"]);
  const totalPages = Math.ceil(totalItems / pageSize);
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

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
      {/* Items per page selector */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2">
          {t("itemPerPage", { ns: "search" })}:
        </Typography>
        <FormControl size="small">
          <Select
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
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <MenuItem key={size} value={size}>
                {size}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Page info and navigation */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="body2" color="">
          {startItem}-{endItem} of {totalItems}
        </Typography>

        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={(_, page) => onPageChange(page)}
          color="primary"
          size="small"
          showFirstButton
          showLastButton
          sx={{
            "& .MuiPaginationItem-root.Mui-selected": {
              backgroundColor: `#dde6ed`,
              borderRadius: "5px",
              color: "black",
              "&:hover": {
                backgroundColor: `#dde6ed`,
              },
            },
          }}
        />
      </Box>
    </Box>
  );
};

const ClientTable = ({ tableInfo }: any) => {
  const {
    dataList,
    searchValue,
    searchData,
    searchColumnQuery,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    sortModel,
    handleClearSearch,
    handleChange,
    handleSelectedColumnToggle,
    setSearchColumnQuery,
    handleToggleList,
    handleClickAway,
    handleColumnSave,
    handleReset,
    handleSortModelChange,
  } = ClientTableHandler(tableInfo);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(
    tableInfo?.paginationOptions?.currentPage || 1
  );
  const [pageSize, setPageSize] = useState(
    tableInfo?.paginationOptions?.pageSize || 50
  );
  const [lastFilterState, setLastFilterState] = useState(
    tableInfo?.manageAdvancedFilter?.isActive
  );

  // ADD THIS: Reset pagination when search value changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchValue]);

  // ADD THIS: Reset pagination when searchData length changes (for other filters)
  useEffect(() => {
    if (currentPage > 1) {
      const totalPages = Math.ceil(searchData.length / pageSize);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(1);
      }
    }
  }, [searchData.length, pageSize, currentPage]);

  let effectiveCurrentPage = currentPage;
  if (tableInfo?.manageAdvancedFilter?.isActive !== lastFilterState) {
    effectiveCurrentPage = 1;
    setCurrentPage(1);
    setLastFilterState(tableInfo?.manageAdvancedFilter?.isActive);
  }

  const colors = palette();
  const { t } = useTranslation(["common", "search"]);
  const { mode } = useThemeContext();
  const currentTheme = colors.tableheader[mode] || colors.header.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  // Calculate paginated data
  const totalItems = searchData.length;
  const startIndex = (effectiveCurrentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedData = searchData.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (tableInfo?.onPageChange) {
      tableInfo.onPageChange(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Always reset to page 1 when changing page size
    if (tableInfo?.onPageSizeChange) {
      tableInfo.onPageSizeChange(size);
    }
  };

  function CustomNoRowsOverlay() {
    return (
      <div className="no-data">
        <img src={"/image/generic/no-data.svg"} alt="No Data" />
        {!tableInfo?.showLoader && (
          <p>{t("No Records Available", { ns: ["common"] })}</p>
        )}
      </div>
    );
  }

  // Apply saved widths to columns
  const modifiedColumns = useMemo(() => tableInfo?.columns.map((column: any) => ({
    ...column,
    renderHeader: (params: any) => {
      const headerText = params.colDef.headerName;

      return (
        <CustomTooltip value={headerText}>
          <Typography
            sx={{
              textWrap: "nowrap",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflow: "hidden",
              fontWeight: "bold",
            }}
            variant="body2"
          >
            {headerText}
          </Typography>
        </CustomTooltip>
      );
    },
    renderCell:
      column.renderCell ??
      ((params: any) => (
        <CustomTooltip value={params?.value}>{params?.value}</CustomTooltip>
      )),
  })),[tableInfo?.columns]);

  return (
    <>
      <Box className="table-header">
        {/* Left Section - Search */}
        <Box component="div">
          {tableInfo.search && (
            <SearchBar
              searchValue={searchValue}
              handleClearSearch={handleClearSearch}
              handleChange={(e: any) => {
                handleChange(e);
                handlePageChange(1);
              }}
            />
          )}
        </Box>

        {/* Right Section - Action Buttons */}
        <Box
          component="div"
          className="buttons"
          sx={{ display: "flex", gap: "10px" }}
        >
          {/* Export Button */}
          <Box component="div">
            {tableInfo?.export && (
              <ExportToExcel
                DisableExport={searchData.length}
                filename={`${tableInfo?.exportName}`}
                exportPayload={{
                  ...tableInfo?.exportPayload,
                  ...(tableInfo?.exportPayload?.searchQuery !== undefined && {
                    searchQuery: searchValue,
                  }),
                }}
                exportEndpoint={`${tableInfo?.exportEndpoint ?? ""}`}
              />
            )}
          </Box>

          {/* Advanced Filter Button */}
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

          {/* Manage Columns Button */}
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
                                e.target.value.replace(/^\s+/, "")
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
                              color: buttonTheme.text,
                              backgroundColor: buttonTheme.background,
                              "&:hover": {
                                backgroundColor: buttonTheme.background,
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

      {dataList && (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <DataGrid
            slots={{
              noRowsOverlay: CustomNoRowsOverlay,
            }}
            rowHeight={42}
            columnHeaderHeight={42}
            columnVisibilityModel={tableInfo.columnVisibilityModel}
            data-testid={tableInfo?.id}
            disableVirtualization
            sortModel={sortModel}
            onSortModelChange={handleSortModelChange}
            sortingOrder={["asc", "desc"]}
            sx={{
              "& .MuiDataGrid-row--borderBottom .MuiDataGrid-filler": {
                background: currentTheme.background,
              },
              "& .MuiDataGrid-sortButton": {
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
              flexGrow: 1,
              "& .MuiDataGrid-cell": {
                borderTop: "unset",
                whiteSpace: "normal !important",
                wordWrap: "break-word",
                lineHeight: "1.1",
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
              "& .super-theme--header ": {
                backgroundColor: `${currentTheme.background} !important`,
                color: `${currentTheme.text} !important`,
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
                height: "calc(100vh - 320px)",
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
              "& .MuiDataGrid-footerContainer": {
                display: "none",
              },
            }}
            rows={paginatedData}
            columns={modifiedColumns}
            hideFooter={true}
            checkboxSelection={tableInfo?.checkBox}
            disableRowSelectionOnClick={false}
          />

          {/* Custom Pagination */}
          {tableInfo?.pagination && (
            <CustomPagination
              totalItems={totalItems}
              currentPage={effectiveCurrentPage}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              pageSizeOptions={
                tableInfo?.paginationOptions?.size || [10, 20, 50, 100]
              }
            />
          )}
        </Box>
      )}
    </>
  );
};

export default ClientTable;
