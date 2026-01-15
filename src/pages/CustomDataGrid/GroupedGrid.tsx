import React, { useMemo, useState } from "react";
import { DataGrid, GridRenderCellParams } from "@mui/x-data-grid";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import {
  Box,
  Typography,
  Pagination,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";

import { palette } from "../../theme/palette";
import "./GroupedGrid.css";
import TableHeader from "./components/TableHeader";
import useGroupGridHandler from "./handler/GroupedGridHandler";
import { t } from "i18next";

const colors = palette();

// Custom Pagination Component (same as ClientTable)
const CustomPagination = ({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
}: {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
}) => {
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
        py: 1,
      }}
      className="custom-pagination"
    >
      {/* Items per page selector */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2">Items per page:</Typography>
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
        <Typography variant="body2">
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

function CustomNoRowsOverlay() {
  return (
    <div className="no-data">
      <img src={"/image/generic/no-data.svg"} alt="No Data" />
      <p>{t("No Records Available", { ns: ["common"] })}</p>
    </div>
  );
}

const dataGridStyleSX = {
  "& .MuiDataGrid-columnHeaders": {
    backgroundColor: "purple",
  },
  "& .MuiDataGrid-root": {
    fontWeight: "700 !important",
  },
  "& .MuiDataGrid-columnSeparator": {
    visibility: "visible",
    color: "gray",
  },
  "& .MuiDataGrid-columnHeader": {
    borderBottom: "1px solid #ccc",
    backgroundColor: colors.grey[1000],
    fontWeight: "700 !important",
  },
  "& .MuiDataGrid-columnHeaderTitle": {
    fontWeight: "700 !important",
  },
  "& .super-theme--header": {
    backgroundColor: `${colors.grey[1000]} !important`,
    color: `Black !important`,
    fontWeight: "700 !important",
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
  "& .MuiDataGrid-row:nth-of-type(odd)": {
    backgroundColor: colors.background.paper,
  },
  "& .MuiDataGrid-row:nth-of-type(even)": {
    backgroundColor: colors.grey[1200],
    border: `1px dashed ${colors.grey[200]}`,
  },
  "& .MuiDataGrid-scrollbarFiller .MuiDataGrid-scrollbarFiller--header": {
    backgroundColor: `${colors.grey[1200]} `,
  },
  "& .MuiDataGrid-cell": {
    borderTop: "unset",
    padding: "0px",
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
    height: "calc(100vh - 320px)", // Adjusted to account for custom pagination
    overflow: "auto",
  },
  "& .MuiDataGrid-virtualScroller": {
    overflowY: "auto",
    backgroundColor: colors.grey[150],
  },
  "& .MuiDataGrid-virtualScrollerRenderZone:is(.dontshow):nth-of-type(1)": {
    height: "0px",
  },
  "& .MuiDataGrid-row": {
    maxHeight: "none !important",
    minHeight: "0px !important",
  },
  "& .MuiDataGrid-scrollbarFiller--header": {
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
  "& .MuiDataGrid-cell:hover, & .MuiDataGrid-cell:focus-within:hover": {
    backgroundColor: "transparent !important",
  },
  "& .MuiDataGrid-actionsCell .MuiButtonBase-root:hover": {
    backgroundColor: "transparent !important",
  },
  "& .MuiDataGrid-row:hover": {
    outline: "none !important",
  },
  "& .MuiDataGrid-footerContainer": {
    display: "none", // Hide default footer since we're using custom pagination
  },
  "& .Mui-selected": {
    backgroundColor: "transparent !important",
  },
};

const GroupedGrid: React.FC<any> = ({ tableInfo }: any) => {
  const {
    columnPreferences,
    setColumnPreferences,
    rows,
    setSearchTerm,
    collapsedGroups,
    columns,
    setSortModel,
    toggleGroup,
    loading,
  } = useGroupGridHandler({
    rawRows: tableInfo?.data,
    Newcolumns: tableInfo?.columns,
    groupBy: tableInfo?.groupBy,
    columnPreference: tableInfo?.columnVisibilityModel,
    UniqueId: tableInfo?.id,
    initialSort: tableInfo?.initialSort,
  });

  // Pagination state (similar to ClientTable)
  const [currentPage, setCurrentPage] = useState(
    tableInfo?.paginationOptions?.currentPage || 1
  );
  const [pageSize, setPageSize] = useState(
    tableInfo?.paginationOptions?.pageSize || 50
  );

  // Calculate paginated data
  const totalItems = rows.length;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedRows = rows.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // You might want to call a callback here to notify parent component
    if (tableInfo?.onPageChange) {
      tableInfo.onPageChange(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
    // You might want to call a callback here to notify parent component
    if (tableInfo?.onPageSizeChange) {
      tableInfo.onPageSizeChange(size);
    }
  };

  const ToogleBtn_GroupByColumn = [
    {
      ...(columns.find((item: any) => item.field === tableInfo?.groupBy) || {
        field: tableInfo?.groupBy,
      }),
      renderCell: (params: GridRenderCellParams<any>) => {
        if (params.row.isGroupHeader && params.row.groupKey) {
          const isExpanded = !collapsedGroups[params.row.groupKey];
          return (
            <div onClick={() => toggleGroup(params.row.groupKey)}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "nowrap",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                {isExpanded ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
                {params.row.groupLabel}
              </div>
            </div>
          );
        }
        return null;
      },
    },
  ];

  const allColumns = useMemo(
    () => [
      ...columns.filter(
        (column: any) =>
          !column?.unhideable &&
          column?.field !== tableInfo?.groupBy &&
          columnPreferences[column.field]
      ),
    ],
    [columns, columnPreferences]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      <TableHeader
        searchConfig={{
          search: tableInfo?.searchConfig?.search,
          setSearchTerm,
        }}
        advancedFilterConfig={{
          advancedFilter: tableInfo?.advancedFilterConfig?.advancedFilter,
          isActive: true,
          handleFilterDrawer: false,
        }}
        exportConfig={{
          export: tableInfo?.exportConfig?.export,
          dataLength: totalItems,
          exportEndpoint: "tasks",
          filename: "tasks",
          exportPayload: {},
        }}
        manageColumnConfig={{
          manageColumn: tableInfo?.manageColumnConfig?.manageColumn,
          type: tableInfo?.manageColumnConfig?.type,
          columns: columns?.filter(
            (column: any) =>
              !column.unhideable || column.field !== tableInfo?.groupBy
          ),
          setColumnPreferences,
        }}
      />

      <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <DataGrid
          rows={paginatedRows} // Use paginated data instead of all rows
          rowHeight={42}
          columnHeaderHeight={42}
          columns={[...ToogleBtn_GroupByColumn, ...allColumns]}
          getRowClassName={(params) =>
            params.row.isGroupHeader
              ? "group-header"
              : params.row.groupKey && !collapsedGroups[params.row.groupKey]
              ? "show"
              : "show dontshow"
          }
          getRowId={(row) => row[tableInfo?.id] || "id"}
          disableVirtualization
          loading={loading}
          sortingMode="server"
          onSortModelChange={(model) => setSortModel(model)}
          disableColumnMenu
          disableRowSelectionOnClick
          hideFooter={true} // Hide default pagination
          sx={dataGridStyleSX}
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
            noResultsOverlay: CustomNoRowsOverlay,
          }}
        />

        {/* Custom Pagination */}
        {tableInfo?.pagination && (
          <CustomPagination
            totalItems={totalItems}
            currentPage={currentPage}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            pageSizeOptions={
              tableInfo?.paginationOptions?.size || [10, 25, 50, 100]
            }
          />
        )}
      </Box>
    </div>
  );
};

export default GroupedGrid;
