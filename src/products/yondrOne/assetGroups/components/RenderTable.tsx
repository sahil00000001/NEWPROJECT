import React from "react";
import {
  Box,
  Typography,
  Tooltip,
  TablePagination,
  Paper,
  Grid,
} from "@mui/material";

interface RenderTableProps {
  data: string[];
  page: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (event: unknown, newPage: number) => void;
  onPageSizeChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRowClick?: (item: string) => void;
  loading?: boolean;
  maxVisibleRows?: number;
  fixedHeight?: number | string;
}

const RenderTable: React.FC<RenderTableProps> = ({
  data,
  page,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onPageSizeChange,
  onRowClick,
  maxVisibleRows = 5,
  fixedHeight = 225, // Default: 5 rows * 45px per row
}) => {
  // Calculate the data for the current page
  const startIndex = page * pageSize;
  const endIndex = Math.min(startIndex + pageSize, data.length);
  const paginatedData = data.slice(startIndex, endIndex);

  // Function to truncate long text
  const renderAssetText = (text: string) => {
    if (!text) return null;

    return text.length > 30 ? (
      <Tooltip title={text} arrow placement="top">
        <Typography
          variant="body2"
          fontSize="0.75rem"
          sx={{ cursor: onRowClick ? "pointer" : "default" }}
        >
          {text.substring(0, 30) + "..."}
        </Typography>
      </Tooltip>
    ) : (
      <Typography
        variant="body2"
        fontSize="0.75rem"
        sx={{ cursor: onRowClick ? "pointer" : "default" }}
      >
        {text}
      </Typography>
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* Asset Grid with fixed height and scrolling */}
      <Box
        sx={{
          flexGrow: 1,
          overflow: "auto", // Enable scrolling when content exceeds the fixed height
          height: fixedHeight,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            borderRadius: 1,
            overflow: "hidden",
            border: "none",
            height: "auto",
          }}
        >
          <Grid container spacing={0}>
            {paginatedData.map((asset, index) => (
              <Grid
                item
                xs={6}
                key={index}
                onClick={() => onRowClick && onRowClick(asset)}
                sx={{
                  height: "45px",
                  padding: "12px",
                  display: "flex",
                  alignItems: "center",
                  bgcolor:
                    index % 4 < 2 ? "rgb(255, 255, 255)" : "rgb(243, 247, 250)",
                  "&:hover": {
                    bgcolor: "rgba(25, 118, 210, 0.04)",
                  },
                  borderBottom:
                    index < paginatedData.length - 2 && paginatedData.length > 2
                      ? "1px solid rgba(224, 224, 224, 0.5)"
                      : "none",
                }}
              >
                {renderAssetText(asset)}
              </Grid>
            ))}

            {/* Add empty grid items if odd number of items to maintain layout */}
            {paginatedData.length % 2 !== 0 && (
              <Grid
                item
                xs={6}
                sx={{
                  height: "45px",
                  padding: "12px",
                  bgcolor:
                    paginatedData.length % 4 < 2
                      ? "rgb(255, 255, 255)"
                      : "rgb(243, 247, 250)",
                }}
              />
            )}

            {/* Add empty placeholder rows if not enough data to fill the view */}
            {paginatedData.length / 2 < maxVisibleRows &&
              [
                ...Array(
                  Math.max(
                    0,
                    maxVisibleRows - Math.ceil(paginatedData.length / 2)
                  )
                ),
              ].map((_, index) => (
                <React.Fragment key={`placeholder-row-${index}`}>
                  <Grid
                    item
                    xs={6}
                    sx={{
                      height: "45px",
                      padding: "12px",
                      bgcolor: "transparent", // No background color for empty placeholder rows
                    }}
                  />
                  <Grid
                    item
                    xs={6}
                    sx={{
                      height: "45px",
                      padding: "12px",
                      bgcolor: "transparent", // No background color for empty placeholder rows
                    }}
                  />
                </React.Fragment>
              ))}
          </Grid>
        </Paper>
      </Box>

      {/* Pagination Controls */}
      <TablePagination
        component="div"
        count={data.length}
        page={page}
        onPageChange={onPageChange}
        rowsPerPage={pageSize}
        onRowsPerPageChange={onPageSizeChange}
        rowsPerPageOptions={pageSizeOptions}
        labelRowsPerPage=""
        sx={{
          fontSize: "0.75rem",
          minHeight: "36px !important",
          maxHeight: "36px !important",
          padding: "0px 8px !important",
          margin: 0,
          "& .MuiTablePagination-toolbar": {
            minHeight: "36px !important",
            padding: "0 8px !important",
          },
          "& .MuiTablePagination-displayedRows": {
            margin: 0,
          },
          "& .MuiTablePagination-selectLabel": {
            margin: 0,
          },
        }}
      />
    </Box>
  );
};

export default RenderTable;
