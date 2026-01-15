import { Box, Typography } from "@mui/material";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import useEnvironmentReportsHandler from "./handler/environmentReportsHandler";
import { useTranslation } from "react-i18next";
import EnvironmentDataView from "./components/EnvironmentDataView";
import "./EnvironmentReports.scss";

const EnvironmentReports: React.FC = () => {
  const { t } = useTranslation("environmentReports");

  const {
    breadcrumbs,
    sensorData,
    dataHallOptions,
    selectedDataHall,
    selectedMonth,
    selectedYear,
    selectedMeasurement,
    monthOptions,
    yearOptions,
    measurements,
    slaData,
    loading,
    handleDataHallChange,
    handleMonthChange,
    handleYearChange,
    handleMeasurementChange,
  } = useEnvironmentReportsHandler();

  return (
    <Box
      className="environment-reports-page"
      sx={{
        minHeight: "calc(100vh - 64px)",
        width: "100%",
        padding: "20px 28px 40px 28px",
      }}
    >
      {/* Header Section */}
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: "#37474f",
            letterSpacing: "-0.5px",
            mb: 1,
          }}
        >
          {t("EnvironmentReport")}
        </Typography>
        <CustomSeparator data={breadcrumbs} />
      </Box>

      {/* Main Content - Always render EnvironmentDataView, pass loading state */}
      <Box>
        <EnvironmentDataView
          sensorData={sensorData}
          dataHallOptions={dataHallOptions}
          selectedDataHall={selectedDataHall}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          selectedMeasurement={selectedMeasurement}
          monthOptions={monthOptions}
          yearOptions={yearOptions}
          measurements={measurements}
          slaData={slaData}
          loading={loading}
          onDataHallChange={handleDataHallChange}
          onMonthChange={handleMonthChange}
          onYearChange={handleYearChange}
          onMeasurementChange={handleMeasurementChange}
        />
      </Box>
    </Box>
  );
};

export default React.memo(EnvironmentReports);