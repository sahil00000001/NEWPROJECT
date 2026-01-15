import React, { useMemo } from "react";
import { Box, Card, Container, Typography, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";
import CustomSeparator from "../../../../components/BreadCrumbs/Breadcrumbs";
import ErrorBoundary from "../../../../components/utils/ErrorBoundary";
import CustomTable from "../../../../components/table/CustomTable";
import FaultySensorReportHandler from "../handlers/FaultySensorReportHandler";
import SearchBar from "../../../../components/table/components/searchbar/Searchbar";
import ExportToExcel from "../../../../components/export/Export";
import { useNavigate } from "react-router-dom";

const FaultySensorReport: React.FC = () => {
  const { t } = useTranslation(["reports"]);
  const colors = palette();
  const {
    breadcrumbs,
    tableInfo,
    totalCount,
    paginationOptions,
    sorting,
    selectedColumn,
    handleTableChanges,
    years,
    months,
    selectedYear,
    selectedMonth,
    handleYearChange,
    handleMonthChange,
    searchValue,
    handleSearchChange,
    handleClearSearch,
    handleExport,
    hasMaintenancePermission,
  } = FaultySensorReportHandler({ runEffects: true });

  const Navigate = useNavigate();
  if (!hasMaintenancePermission.View) {
    Navigate("/unauthorized");
  }
  const tableData = useMemo(() => {
    return tableInfo?.data || [];
  }, [tableInfo.data]);
  
  const tableColumns = useMemo(
  () => [
    {
      field: "tagName",
      headerName: t("tagName", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 550,
      resizable: true,
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
    {
      field: "linkedAssetName",
      headerName: t("linkedAssetName", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 250,
      resizable: true,
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
    {
      field: "faultyValue",
      headerName: t("faultyValue", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 110,
      resizable: true,
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
    {
      field: "recordedAt",
      headerName: t("recordedAt", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 170,
      resizable: true,
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
    {
      field: "faultyDuration",
      headerName: t("faultyDuration", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 170,
      resizable: true,
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
    {
      field: "comment",
      headerName: t("comment", { ns: "reports" }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 650,
      resizable: false,
      flex: 1,
      headerAlign: 'left',
      align: 'left',
      renderCell: (params: any) => (
        <CustomTooltip value={params?.value}>
          <Typography className="table-cell-text">
            {params?.value}
          </Typography>
        </CustomTooltip>
      ),
    },
  ],
  [t]
);

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100vh",
          width: "100%",
          paddingTop: "15px",
        }}
      >
        <div className="site-container">
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("title", { ns: "reports" })}
            </Typography>
          </div>

          <CustomSeparator data={breadcrumbs} bgColor="transparent" />
          <Card className="table-container" sx={{ pt: "10px !important" }}>
            <Box
              className="custom-table-header"
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 0,
                px: 0,
                py: 0.5,
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              {/* Left Section - Search and Filters */}
              <Box sx={{ display: "flex", gap: 2, alignItems: "center", flex: 1 }}>
                <Box sx={{ flex: 1, maxWidth: 400 }}>
                  <SearchBar
                    searchValue={searchValue}
                    handleClearSearch={handleClearSearch}
                    handleChange={handleSearchChange}
                    placeholder={t("searchPlaceholder", { ns: "reports" })}
                  />
                </Box>

                <FormControl size="small" sx={{ minWidth: 120, my: 0 }}>
                  <InputLabel sx={{ fontSize: "14px" }}>
                    {t("year", { ns: "reports" })}
                  </InputLabel>
                  <Select
                    value={selectedYear}
                    label={t("year", { ns: "reports" })}
                    onChange={handleYearChange}
                    sx={{
                      borderRadius: "8px",
                      height: "36px",
                      fontSize: "14px",
                    }}
                  >
                    {years.map((year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 140, my: 0 }}>
                  <InputLabel sx={{ fontSize: "14px" }}>
                    {t("month", { ns: "reports" })}
                  </InputLabel>
                  <Select
                    value={selectedMonth}
                    label={t("month", { ns: "reports" })}
                    onChange={handleMonthChange}
                    sx={{
                      borderRadius: "8px",
                      height: "36px",
                      fontSize: "14px",
                    }}
                  >
                    {months.map((month) => (
                      <MenuItem key={month.value} value={month.value}>
                        {month.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              {/* Right Section - Export Button */}
              <Box sx={{ 
                display: "flex", 
                alignItems: "center",
                 mt: "-38px",
              }}>
                <ExportToExcel
                  DisableExport={tableData.length}
                  filename={t("faultySensorReport", { ns: "reports" })}
                  onExportClick={handleExport}
                  exportEndpoint=""
                />
              </Box>
            </Box>
            
            <Box component="div">
              <ErrorBoundary>
                <CustomTable
                  tableInfo={{
                    ...tableInfo,
                    search: false,
                    export: false,
                    columnVisibilityModel: selectedColumn,
                    data: tableData,
                    columns: tableColumns,
                    totalCount: totalCount,
                    paginationOptions: paginationOptions,
                    sortOptions: sorting,
                    disableColumnMenu: true,
                  }}
                  handleTableChanges={handleTableChanges}
                />
              </ErrorBoundary>
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};

export default FaultySensorReport;