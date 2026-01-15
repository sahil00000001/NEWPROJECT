import React, { useMemo } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { ISensorData } from "../models/environmentReportsInterface";
import {
  TestId,
  ENVIRONMENT_COLORS,
} from "../constants/environmentReportsConstants";
import CustomTable from "../../../../components/table/CustomTable";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil";

interface SensorDataChartProps {
  temperatureData: ISensorData[];
  humidityData: ISensorData[];
  dataHallOptions: string[];
  selectedDataHall: string;
  selectedMetric: "temperature" | "humidity";
  onDataHallChange: (value: string) => void;
  onMetricChange: (value: "temperature" | "humidity") => void;
}

const SensorDataChart: React.FC<SensorDataChartProps> = ({
  temperatureData,
  humidityData,
  dataHallOptions,
  selectedDataHall,
  selectedMetric,
  onDataHallChange,
  onMetricChange,
}) => {
  const { t } = useTranslation(["environmentReports", "common"]);
  const { getFormattedDateTime } = useDateTimeUtil();
  const formatDate = (date: Date | string, showTime: boolean) => {
    return String(getFormattedDateTime({ date, showTime }))!;
  };

  // Get site timezone for date formatting
  const defaultSite = useSelector((store: any) => store.appState);

  // Get the appropriate data based on selected metric
  const tableData = useMemo(() => {
    const sourceData =
      selectedMetric === "temperature" ? temperatureData : humidityData;

    return sourceData.map((item, index) => ({
      id: index + 1,
      siteName: item.SiteName || "",
      dataHallName: item.DataHallName,
      aisleName: item.AisleName,
      value: item.RealVal,
      recordedAt: formatDate(item.RecordedAt, true),
      date: formatDate(item.RecordedAt, false),
      time: formatDate(item.RecordedAt, true),
      month: item.Month || 0,
      year: item.Year || 0,
    }));
  }, [temperatureData, humidityData, selectedMetric,defaultSite]);

  // Define columns
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "id",
        headerName: t("ID", { ns: ["common"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        minWidth: 80,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "siteName",
        headerName: t("SiteName", { ns: ["environmentReports"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 120,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "dataHallName",
        headerName: t("DataHall", { ns: ["environmentReports"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 120,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "aisleName",
        headerName: t("Aisle", { ns: ["environmentReports"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 120,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "value",
        headerName:
          selectedMetric === "temperature"
            ? t("Temperature", { ns: ["environmentReports"] }) + " (°C)"
            : t("Humidity", { ns: ["environmentReports"] }) + " (%)",
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 150,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        renderCell: (params: any) => {
          const value = params.value;
          const isTemperature = selectedMetric === "temperature";
          const minValue = isTemperature ? 18 : 30;
          const maxValue = isTemperature ? 27 : 60;

          // FIX: Explicitly type as string to avoid TypeScript literal type error
          let color: string = ENVIRONMENT_COLORS.normal;
          if (value < minValue) {
            color = ENVIRONMENT_COLORS.belowRange;
          } else if (value > maxValue) {
            color = ENVIRONMENT_COLORS.aboveRange;
          }

          return (
            <Typography sx={{ color, fontWeight: 600 }}>
              {value}
              {isTemperature ? "°C" : "%"}
            </Typography>
          );
        },
      },
      {
        field: "date",
        headerName: t("Date", { ns: ["common"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 120,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "time",
        headerName: t("Time", { ns: ["common"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        minWidth: 120,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
    ],
    [selectedMetric, t]
  );

  const tableInfo = {
    data: tableData,
    columns: columns,
    pagination: true,
    checkBox: false,
    actions: false,
    id: "id",
    actionsType: {
      edit: false,
      delete: false,
      view: false,
    },
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    deleteAll: false,
    columnVisibilityModel: {},
    export: false,
  };

  return (
    <Box data-testid={TestId.temperatureChart}>
      {/* Controls */}
      <Box
        sx={{
          display: "flex",
          gap: 2,
          mb: 3,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>
            {t("DataHall", { ns: ["environmentReports"] })}
          </InputLabel>
          <Select
            value={selectedDataHall}
            onChange={(e) => onDataHallChange(e.target.value)}
            label={t("DataHall", { ns: ["environmentReports"] })}
            data-testid={TestId.dataHallDropdown}
          >
            {dataHallOptions.map((hall) => (
              <MenuItem key={hall} value={hall}>
                {hall}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>{t("Metric", { ns: ["environmentReports"] })}</InputLabel>
          <Select
            value={selectedMetric}
            onChange={(e) =>
              onMetricChange(e.target.value as "temperature" | "humidity")
            }
            label={t("Metric", { ns: ["environmentReports"] })}
            data-testid={TestId.metricDropdown}
          >
            <MenuItem value="temperature">
              {t("Temperature", { ns: ["environmentReports"] })}
            </MenuItem>
            <MenuItem value="humidity">
              {t("Humidity", { ns: ["environmentReports"] })}
            </MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ ml: "auto" }}>
          <Typography variant="body2" color="text.secondary">
            Range: {selectedMetric === "temperature" ? "18-27°C" : "30-60%"}
          </Typography>
        </Box>
      </Box>

      {/* Table */}
      <Box sx={{ width: "100%", height: 500, minHeight: 500 }}>
        <CustomTable tableInfo={tableInfo} />
      </Box>
    </Box>
  );
};

export default SensorDataChart;
