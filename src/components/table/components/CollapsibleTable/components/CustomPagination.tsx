import {
  Box,
  Typography,
  Select,
  Stack,
  Pagination,
  MenuItem,
} from "@mui/material";
import { memo } from "react";
import { useTranslation } from "react-i18next";
const CustomPagination = memo(({
  totalCount,
  page,
  paginationOptions = [10,20,50,100],
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  styles,
}: any) => {
   const { t } = useTranslation(["maintenanceTasks", "common"]);
  const totalPages = Math.ceil(totalCount / rowsPerPage);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: styles?.justifyContent ?? "end",
        alignItems: "center",
        px: 2,
      }}
    >
      {/* Items per page */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2"> {t("Items per page", { ns: "maintenanceTasks" })}</Typography>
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
          {paginationOptions.map((size: any) => (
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
});

export default CustomPagination;
