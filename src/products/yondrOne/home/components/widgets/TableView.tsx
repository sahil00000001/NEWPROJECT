import { DataGrid } from "@mui/x-data-grid";
import {
  Box,
  Button,
  ClickAwayListener,
  Paper,
  Popper,
  styled,
  Switch,
  Typography,
} from "@mui/material";
import "./TableView.scss";
import { useTranslation } from "react-i18next";
import AppsIcon from "@mui/icons-material/Apps";
import { palette } from "../../../../../theme/palette";
import TableViewHandler from "../../handlers/widgets/TableViewHandler";
import CustomTooltip from "../../../../../components/Tooltip/portalTooltip";

// AntSwitch component remains the same as in the original code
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

// Main TableView component
const TableView = ({ tableInfo }: any) => {
  const {
    dataList,
    searchData,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    columnTable,
    handleSelectedColumnToggle,
    handleToggleList,
    handleClickAway,
    handleColumnSave,
    handleReset,
    handleColumnChange,
  } = TableViewHandler(tableInfo);

  const colors = palette();
  const { t } = useTranslation(["common", "search"]);

  // Custom No Rows Overlay
  function CustomNoRowsOverlay() {
    return (
      <div className="no-data">
        <img src={"/image/generic/no-alarms.svg"} alt="No Data" />
      </div>
    );
  }

  // Modify columns to add custom header rendering
  const modifiedColumns = tableInfo?.columns.map((column: any) => ({
    ...column,
    renderHeader: (params: any) => {
      const headerText = params.colDef.headerName;
      return (
        <CustomTooltip value={headerText}>
          {headerText}
        </CustomTooltip>
      );
    },
  }));

  return (
    <Box className="widget-table-view">
      {tableInfo?.manageColumn && (
        <div className="column-management">
          <div className="apps-icon-wrapper">
            <AppsIcon
              className="icon-custom"
              sx={{ cursor: "pointer" }}
              onClick={handleToggleList}
            />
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
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box
                    sx={{
                      flexGrow: 1,

                      overflowY: "auto",
                      marginBottom: 1,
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
                            {option.headerName}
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
                          height: "90%",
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
                      marginTop: "auto",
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
        </div>
      )}

      {dataList && (
        <Box className="data-grid-container">
          <DataGrid
            slots={{
              noRowsOverlay: CustomNoRowsOverlay,
            }}
            columnVisibilityModel={tableInfo?.columnVisibilityModel || {}}
            disableVirtualization
            onColumnVisibilityModelChange={(newModel) =>
              handleColumnChange(newModel)
            }
            onColumnResize={(params) => {
              const updatedTableModel = columnTable.map((col: any) =>
                col.field === params.colDef.field
                  ? { ...col, width: params.width }
                  : col
              );
              handleColumnChange(updatedTableModel);
            }}
            autoHeight={false}
            rowHeight={40}
            sx={{
              "& .MuiDataGrid-columnSeparator": {
                visibility: "visible",
                color: "gray",
              },
              "& .MuiDataGrid-columnHeaders": {
                borderBottom: "1px solid #ccc",
                backgroundColor: colors.grey[800],
              },
              "& .MuiDataGrid-row:nth-of-type(odd)": {
                backgroundColor: colors.background.paper,
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: colors.grey[1200],
                border: `1px dashed ${colors.grey[200]}`,
              },
              "& .super-app-theme--header": {
                backgroundColor: colors.grey[1000],
              },
              "& .status-cell-operational": {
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
              "& .MuiDataGrid-cell": {
                borderTop: "unset",
                padding: "8px",
              },
              "& .MuiDataGrid-footerContainer": {
                position: "sticky",
                bottom: 0,
                backgroundColor: "white",
                borderTop: "1px solid rgba(224, 224, 224, 1)",
              },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
                outline: "none",
              },
              height: "100%",
              width: "100%",
              border: "none",
            }}
            rows={searchData}
            columns={modifiedColumns}
            pageSizeOptions={tableInfo?.paginationOptions?.size || []}
            initialState={{
              pagination: {
                paginationModel: {
                  page: tableInfo?.paginationOptions?.currentPage || 0,
                  pageSize: tableInfo?.paginationOptions?.pageSize || 10,
                },
              },
            }}
            hideFooterPagination={false}
            hideFooterSelectedRowCount
            checkboxSelection={tableInfo?.checkBox}
            disableRowSelectionOnClick
            slotProps={{
              pagination: {
                labelRowsPerPage: t("itemPerPage", { ns: "search" }),
                count: searchData?.length || 0,
              },
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default TableView;
