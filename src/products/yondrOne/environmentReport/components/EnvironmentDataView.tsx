import React, { useMemo, useCallback, useState, useRef, useEffect } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Chip,
  Paper,
  IconButton,
  Menu,
  ListItemIcon,
  ListItemText,
  Snackbar,
  Alert,
  Skeleton,
  Button,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  SaveAlt as SaveAltIcon,
  ContentCopy as ContentCopyIcon,
  CloudDownload as CloudDownloadIcon,
} from "@mui/icons-material";
import { GridColDef } from "@mui/x-data-grid";
import ReactECharts from "echarts-for-react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil";
import {
  ISensorData,
  IMeasurement,
  ISlaData,
} from "../models/environmentReportsInterface";
import { TestId, ENVIRONMENT_COLORS } from "../constants/environmentReportsConstants";
import CustomTable from "../../../../components/table/CustomTable";

interface EnvironmentDataViewProps {
  sensorData: ISensorData[];
  dataHallOptions: string[];
  selectedDataHall: string;
  selectedMonth: number;
  selectedYear: number;
  selectedMeasurement: string;
  monthOptions: { value: number; label: string }[];
  yearOptions: number[];
  measurements: IMeasurement[];
  slaData: ISlaData | null;
  loading: boolean;
  onDataHallChange: (value: string) => void;
  onMonthChange: (value: number) => void;
  onYearChange: (value: number) => void;
  onMeasurementChange: (value: string) => void;
}

// Chart Loading Skeleton Component
const ChartSkeleton: React.FC = () => (
  <Box sx={{ width: "100%", height: 450, p: 2 }}>
    <Box sx={{ display: "flex", gap: 1.5, mb: 3, flexWrap: "wrap" }}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Skeleton key={i} variant="rounded" width={80} height={16} />
      ))}
    </Box>
    <Box sx={{ position: "relative", width: "100%", height: 380, borderRadius: 1 }}>
      <Skeleton variant="rectangular" width="100%" height={380} sx={{ borderRadius: 1 }} />
      <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
        <CircularProgress sx={{ color: '#ff5722' }}  />
      </Box>
    </Box>
  </Box>
);

// Table Loading Skeleton Component
const TableSkeleton: React.FC = () => (
  <Box sx={{ width: "100%", mt:8, p: 2, position: "relative", minHeight: 400 }}>
    <Box sx={{ display: "flex", gap: 2, mb: 2, width: "100%", justifyContent: "space-between" }}>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Skeleton key={i} variant="rounded" width="100%" height={40} sx={{ flex: 1 }} />
      ))}
    </Box>
    {[1, 2, 3, 4, 5, 6, 7, 8].map((row) => (
      <Box key={row} sx={{ display: "flex", gap: 2, mb: 1.5, width: "100%", justifyContent: "space-between" }}>
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Skeleton key={i} variant="rounded" width="100%" height={32} sx={{ flex: 1 }} />
        ))}
      </Box>
    ))}
    <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
      <CircularProgress sx={{ color: '#ff5722' }} />
    </Box>
  </Box>
);

const getAislePrefix = (aisleName: string): string => {
  const match = aisleName.match(/^([A-Za-z]+)/);
  return match ? match[1].toUpperCase() : aisleName;
};

const generateColor = (index: number, total: number): string => {
  const hue = (index * 360) / total;
  return `hsl(${hue}, 70%, 50%)`;
};

function groupByAisleName(array: ISensorData[]): Record<string, ISensorData[]> {
  const result: Record<string, ISensorData[]> = {};
  for (let i = 0; i < array.length; i++) {
    const item = array[i];
    const key = item.AisleName;
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
  }
  return result;
}

const EnvironmentDataView: React.FC<EnvironmentDataViewProps> = ({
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
  onDataHallChange,
  onMonthChange,
  onYearChange,
  onMeasurementChange,
}) => {
  const { t } = useTranslation("environmentReports");
  
  // Get temperature unit directly from appState
  const temperatureUnit = useSelector((store: any) => store.appState.unit);
  
  // Use site-specific date formatting
  const { getFormattedDateTime } = useDateTimeUtil();
  
  const formatDate = (date: Date | string | null, showTime: boolean = true): string => {
    return String(getFormattedDateTime({ date: date, showTime: showTime }));
  };
  
  const chartRef = useRef<any>(null);
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);
  
  // Tooltip pin state
  const [pinnedTooltip, setPinnedTooltip] = useState<{ x: number; y: number } | null>(null);
  
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "success" });
  
  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });

  const isHumidityMeasurement = selectedMeasurement?.toLowerCase().includes("humidity");
  const selectedMetric = isHumidityMeasurement ? "humidity" : "temperature";
  
  const sourceData = useMemo(() => {
    return isHumidityMeasurement 
      ? sensorData.filter((item) => item.IsHumidity)
      : sensorData.filter((item) => !item.IsHumidity);
  }, [sensorData, isHumidityMeasurement]);

  // Reset pinned tooltip when data changes
  useEffect(() => {
    setPinnedTooltip(null);
  }, [sensorData]);

  const { groupedSeries, legendData } = useMemo(() => {
    if (sourceData.length === 0) {
      return { groupedSeries: [], legendData: [] };
    }

    const grouped = groupByAisleName(sourceData);
    const sortedAisles = Object.keys(grouped).sort();

    const series = sortedAisles.map((aisleName, index) => {
      const points = grouped[aisleName];
      const sortedPoints = [...points].sort((a, b) => a.RUnixTimeAt - b.RUnixTimeAt);
      // Use values directly - already in correct unit from API
      const data = sortedPoints.map((p) => [p.RUnixTimeAt, p.RealVal]);

      return {
        name: aisleName,
        type: "line" as const,
        smooth: false,
        symbol: "none",
        sampling: "lttb" as const,
        data,
        lineStyle: { width: 2, color: generateColor(index, sortedAisles.length) },
        itemStyle: { color: generateColor(index, sortedAisles.length) },
        emphasis: { focus: "series" as const },
        large: true,
        largeThreshold: 500,
      };
    });

    return { groupedSeries: series, legendData: sortedAisles };
  }, [sourceData]);

  // SLA values already come in correct unit from API
  const minValue = slaData?.min ?? (selectedMetric === "temperature" ? 18 : 30);
  const maxValue = slaData?.max ?? (selectedMetric === "temperature" ? 27 : 60);
  const isTemp = selectedMetric === "temperature";
  
  const allFiltersSelected = selectedMeasurement && selectedDataHall && selectedMonth && selectedYear;

  const getStatusBgColor = (value: number): string => {
    if (value < minValue) return ENVIRONMENT_COLORS.belowRangeBg;
    if (value > maxValue) return ENVIRONMENT_COLORS.aboveRangeBg;
    return ENVIRONMENT_COLORS.normalBg;
  };

  const getStatusTextColor = (value: number): string => {
    if (value < minValue) return ENVIRONMENT_COLORS.belowRangeText;
    if (value > maxValue) return ENVIRONMENT_COLORS.aboveRangeText;
    return ENVIRONMENT_COLORS.normalText;
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSaveAsPNG = useCallback(() => {
    handleMenuClose();
    
    if (!chartRef.current) {
      setSnackbar({ open: true, message: t("ChartNotAvailable") || "Chart not available", severity: "error" });
      return;
    }

    try {
      const echartInstance = chartRef.current.getEchartsInstance();
      const dataURL = echartInstance.getDataURL({
        type: "png",
        pixelRatio: 2,
        backgroundColor: "#fff",
      });

      const link = document.createElement("a");
      const fileName = `${selectedMeasurement || "Environment"}_${selectedDataHall}_${selectedMonth}-${selectedYear}.png`;
      link.download = fileName;
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setSnackbar({ open: true, message: t("ChartSavedSuccess") || "Chart saved successfully!", severity: "success" });
    } catch (error) {
      console.error("Error saving chart:", error);
      setSnackbar({ open: true, message: t("ChartSaveError") || "Failed to save chart", severity: "error" });
    }
  }, [selectedMeasurement, selectedDataHall, selectedMonth, selectedYear, t]);

  const handleCopyToClipboard = useCallback(async () => {
    handleMenuClose();

    if (!chartRef.current) {
      setSnackbar({ open: true, message: t("ChartNotAvailable") || "Chart not available", severity: "error" });
      return;
    }

    try {
      const echartInstance = chartRef.current.getEchartsInstance();
      const dataURL = echartInstance.getDataURL({
        type: "png",
        pixelRatio: 2,
        backgroundColor: "#fff",
      });

      const response = await fetch(dataURL);
      const blob = await response.blob();

      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);

      setSnackbar({ open: true, message: t("ChartCopiedSuccess") || "Chart copied to clipboard!", severity: "success" });
    } catch (error) {
      console.error("Error copying chart to clipboard:", error);
      setSnackbar({ 
        open: true, 
        message: t("ClipboardNotSupported") || "Clipboard copy not supported in this browser", 
        severity: "error" 
      });
    }
  }, [t]);

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const handleExportToExcel = useCallback(() => {
    if (!allFiltersSelected || sourceData.length === 0) {
      setSnackbar({ 
        open: true, 
        message: t("NoDataToExport") || "No data to export", 
        severity: "error" 
      });
      return;
    }

    try {
      const tempUnit = temperatureUnit;
      const headers = [
        t("SerialNo") || "#",
        t("DataHall") || "Data Hall",
        t("AisleGroup") || "Aisle Group",
        t("Aisle") || "Aisle",
        selectedMetric === "temperature" ? (t("TempColumn") || `Temperature (${tempUnit})`) : (t("HumidityColumn") || "Humidity (%)"),
        t("recordedAt") || "Date & Time"
      ];

      // Use values directly - already in correct unit from API
      const rows = sourceData.map((item, index) => {
        return [
          index + 1,
          item.DataHallName,
          getAislePrefix(item.AisleName),
          item.AisleName,
          item.RealVal,
          formatDate(item.RecordedAt, true),
        ];
      });

      const escapeCSV = (value: any): string => {
        const str = String(value ?? "");
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map((row) => row.map(escapeCSV).join(",")),
      ].join("\n");

      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });

      const link = document.createElement("a");
      const fileName = `${selectedMeasurement || "Environment"}_${selectedDataHall}_${selectedMonth}-${selectedYear}.csv`;
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);

      setSnackbar({ 
        open: true, 
        message: t("ExportSuccess") || "Data exported successfully!", 
        severity: "success" 
      });
    } catch (error) {
      console.error("Error exporting to CSV:", error);
      setSnackbar({ 
        open: true, 
        message: t("ExportError") || "Failed to export data", 
        severity: "error" 
      });
    }
  }, [sourceData, selectedMeasurement, selectedDataHall, selectedMonth, selectedYear, selectedMetric, t, allFiltersSelected, formatDate, temperatureUnit]);

  const chartOption = useMemo(() => {
    const unit = isTemp ? temperatureUnit : "%";
    const yAxisName = isTemp ? t("TemperatureUnit") : t("HumidityUnit");
    const minLabel = t("Min");
    const maxLabel = t("Max");

    return {
      backgroundColor: "transparent",
      legend: {
        type: "scroll",
        orient: "horizontal",
        top: 0,
        left: 0,
        right: 0,
        data: legendData,
        textStyle: { fontSize: 10, color: "#424242" },
        itemGap: 12,
        itemWidth: 16,
        itemHeight: 8,
        padding: [0, 0, 40, 0],
        pageButtonItemGap: 5,
        pageButtonGap: 5,
        pageIconSize: 12,
        pageIconColor: ENVIRONMENT_COLORS.accentColor,
        pageIconInactiveColor: "#aaa",
        pageTextStyle: { color: "#424242", fontSize: 10 },
        selector: [
          { type: "all", title: t("ShowAll") || "Show All" },
          { type: "inverse", title: t("HideAll") || "Hide All" },
        ],
        selectorLabel: {
          fontSize: 9,
          borderRadius: 3,
          padding: [3, 8],
          backgroundColor: "#f0f0f0",
          borderColor: "#d0d0d0",
          borderWidth: 1,
          color: "#333",
        },
        selectorPosition: "start",
        selectorItemGap: 6,
        selectorButtonGap: 40,
      },
      tooltip: {
        show: true,
        trigger: "axis",
        triggerOn: pinnedTooltip ? "none" : "mousemove",
        showDelay: 0,
        hideDelay: 200,
        confine: true,
        enterable: true,
        backgroundColor: "#ffffff",
        borderColor: ENVIRONMENT_COLORS.tooltipBorder,
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        textStyle: { color: "#000000", fontSize: 13 },
        extraCssText: "max-height: 320px; overflow: visible; box-shadow: 0 4px 12px rgba(0,0,0,0.15);",
        position: function (point: number[], _params: any, _dom: HTMLElement, _rect: any, size: { contentSize: number[], viewSize: number[] }) {
          if (pinnedTooltip) {
            const tooltipWidth = size.contentSize[0];
            const tooltipHeight = size.contentSize[1];
            const viewWidth = size.viewSize[0];
            const viewHeight = size.viewSize[1];
            
            let posX = pinnedTooltip.x + 2;
            let posY = pinnedTooltip.y + 2;
            
            if (posX + tooltipWidth > viewWidth) {
              posX = pinnedTooltip.x - tooltipWidth - 2;
            }
            if (posY + tooltipHeight > viewHeight) {
              posY = pinnedTooltip.y - tooltipHeight - 2;
            }
            
            return [posX, posY];
          }
          
          const x = point[0];
          const y = point[1];
          const tooltipWidth = size.contentSize[0];
          const tooltipHeight = size.contentSize[1];
          const viewWidth = size.viewSize[0];
          const viewHeight = size.viewSize[1];
          
          let posX = x + 2;
          let posY = y + 2;
          
          if (posX + tooltipWidth > viewWidth) {
            posX = x - tooltipWidth - 2;
          }
          
          if (posY + tooltipHeight > viewHeight) {
            posY = y - tooltipHeight - 2;
          }
          
          return [posX, posY];
        },
        axisPointer: {
          type: "line",
          lineStyle: { color: ENVIRONMENT_COLORS.accentColor, width: 1, type: "dashed" },
        },
        formatter: function (params: any) {
          if (!params || params.length === 0) return "";
          
          const date = new Date(params[0].value[0]);
          const recordedAt = formatDate(date, true);

          let seriesItems = "";
          params.forEach((p: any) => {
            const displayValue = p.value[1]; // Use directly - already in correct unit
            const isLow = displayValue < minValue;
            const isHigh = displayValue > maxValue;
            const statusColor = isLow
              ? ENVIRONMENT_COLORS.belowRange
              : isHigh
              ? ENVIRONMENT_COLORS.aboveRange
              : ENVIRONMENT_COLORS.normal;

            seriesItems += `<div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
              ${p.marker}
              <span style="font-weight: 500;">${p.seriesName}:</span>
              <span style="font-weight: 600; color: ${statusColor};">${displayValue}${unit}</span>
            </div>`;
          });

          return `<div style="min-width: 200px; max-width: 280px;">
            <div style="font-size: 13px; font-weight: 600; margin-bottom: 8px; border-bottom: 1px solid #e0e0e0; padding-bottom: 8px;">${recordedAt}</div>
            <div style="max-height: 200px; overflow-y: auto; overflow-x: hidden; padding-right: 4px; scrollbar-width: thin; scrollbar-color: #c1c1c1 #f1f1f1;">
              ${seriesItems}
            </div>
          </div>`;
        },
      },
      grid: { left: 80, right: 30, bottom: 50, top: 70, containLabel: false },
      xAxis: {
        type: "time",
        axisLine: { lineStyle: { color: ENVIRONMENT_COLORS.axisLine } },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 11,
          color: ENVIRONMENT_COLORS.axisLabel,
          formatter: function (value: number) {
            const date = new Date(value);
            return formatDate(date, false);
          },
        },
        splitLine: { show: false },
      },
      yAxis: {
        type: "value",
        name: yAxisName,
        min: isTemp ? 0 : 0,
        max: isTemp ? 50 : 100,
        nameTextStyle: { color: ENVIRONMENT_COLORS.axisLabel, fontSize: 12, padding: [0, 0, 10, 0] },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: ENVIRONMENT_COLORS.gridLine, type: "dashed" } },
        axisLabel: { color: ENVIRONMENT_COLORS.axisLabel, formatter: "{value}" + unit },
      },
      series: [
        {
          type: "line",
          markArea: {
            silent: true,
            itemStyle: { color: ENVIRONMENT_COLORS.safeZoneBg },
            data: [[{ yAxis: minValue }, { yAxis: maxValue }]],
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { width: 1.5, type: [5, 5] },
            label: { fontSize: 11, fontWeight: 600 },
            data: [
              {
                yAxis: minValue,
                lineStyle: { color: ENVIRONMENT_COLORS.safeZone },
                label: { 
                  formatter: `${minLabel}: ${minValue}${unit}`, 
                  color: ENVIRONMENT_COLORS.safeZone, 
                  position: "insideStartBottom",
                  backgroundColor: "#fff",
                  padding: [2, 6],
                  borderRadius: 3,
                },
              },
              {
                yAxis: maxValue,
                lineStyle: { color: ENVIRONMENT_COLORS.safeZone },
                label: { 
                  formatter: `${maxLabel}: ${maxValue}${unit}`, 
                  color: ENVIRONMENT_COLORS.safeZone, 
                  position: "insideStartTop",
                  backgroundColor: "#fff",
                  padding: [2, 6],
                  borderRadius: 3,
                },
              },
            ],
          },
          data: [],
        },
        // Use data directly - already in correct unit from API
        ...groupedSeries,
      ],
      animation: false,
    };
  }, [groupedSeries, legendData, isTemp, minValue, maxValue, t, formatDate, pinnedTooltip, temperatureUnit]);

  const handleChartClick = useCallback((params: any) => {
    if (pinnedTooltip) {
      setPinnedTooltip(null);
    } else if (params.event) {
      setPinnedTooltip({ x: params.event.offsetX, y: params.event.offsetY });
    }
  }, [pinnedTooltip]);

  const chartEvents = useMemo(() => ({
    click: handleChartClick,
  }), [handleChartClick]);

  const tableData = useMemo(() => {
    return sourceData.map((item, index) => ({
      id: index + 1,
      dataHallName: item.DataHallName,
      aisleName: item.AisleName,
      aisleGroup: getAislePrefix(item.AisleName),
      value: item.RealVal, // Use directly - already in correct unit
      recordedAt: item.RecordedAt,
    }));
  }, [sourceData]);

  const hideAisleGroup = selectedDataHall === "DH";

  const columns: GridColDef[] = useMemo(
    () => [
      { field: "id", headerName: "#", headerClassName: "super-theme--header", width: 70, sortable: false, filterable: false, disableColumnMenu: true },
      { field: "dataHallName", headerName: t("DataHall"), headerClassName: "super-theme--header", flex: 1, width: 120, sortable: false, filterable: false, disableColumnMenu: true },
      ...(!hideAisleGroup ? [{ field: "aisleGroup", headerName: t("AisleGroup") || "Aisle Group", headerClassName: "super-theme--header", width: 100, sortable: false, filterable: false, disableColumnMenu: true }] : []),
      { field: "aisleName", headerName: t("Aisle"), headerClassName: "super-theme--header", flex: 1, width: 120, sortable: false, filterable: false, disableColumnMenu: true },
      {
        field: "value",
        headerName: selectedMetric === "temperature" ? `${t("TempColumn")} (${temperatureUnit})` : t("HumidityColumn"),
        headerClassName: "super-theme--header",
        width: 130,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params: any) => {
          const value = params.value;
          const unit = isTemp ? temperatureUnit : "%";
          return (
            <Chip
              label={`${value}${unit}`}
              size="small"
              sx={{ bgcolor: getStatusBgColor(value), color: getStatusTextColor(value), fontWeight: 600, fontSize: "0.8rem" }}
            />
          );
        },
      },
      { 
        field: "recordedAt", 
        headerName: t("recordedAt"), 
        headerClassName: "super-theme--header", 
        flex: 1, 
        width: 180, 
        sortable: false, 
        filterable: false, 
        disableColumnMenu: true,
        renderCell: (params: any) => {
          const formatted = formatDate(params.value, true);
          return <span>{formatted}</span>;
        },
      },
    ],
    [selectedMetric, minValue, maxValue, t, formatDate, isTemp, temperatureUnit, hideAisleGroup]
  );

  const tableInfo = useMemo(
    () => ({
      data: tableData,
      columns,
      pagination: true,
      paginationOptions: paginationOptions,
      checkBox: false,
      actions: false,
      id: "id",
      actionsType: { edit: false, delete: false, view: false },
      search: true,
      filters: false,
      sort: false,
      tableType: "client",
      deleteAll: false,
      columnVisibilityModel: {},
    }),
    [tableData, columns, paginationOptions]
  );

  const handleTableChanges = useCallback((tableChanges: any, event: string) => {
    if (event === "pagination" && tableChanges?.pageSize) {
      setPaginationOptions((prev: any) => ({
        ...prev,
        currentPage: tableChanges?.page,
        pageSize: tableChanges?.pageSize,
      }));
    }
  }, []);

  const renderChartContent = () => {
    if (loading) {
      return <ChartSkeleton />;
    }
    
    if (!allFiltersSelected) {
      return (
        <Box sx={{ display: "flex", alignItems: "center", flexDirection: "column", justifyContent: "center", height: "100%", color: "#9e9e9e" }}>
          <img src={"/image/generic/no-data.svg"} alt="No Data" />
          <Typography>{t("SelectAllFiltersChart")}</Typography>
        </Box>
      );
    }
    
    if (sourceData.length > 0) {
      return (
        <ReactECharts
          ref={chartRef}
          option={chartOption}
          style={{ height: "100%", width: "100%" }}
          notMerge={true}
          lazyUpdate={true}
          opts={{ renderer: "canvas" }}
          onEvents={chartEvents}
        />
      );
    }
    
    return (
      <Box sx={{ display: "flex", alignItems: "center", flexDirection: "column", justifyContent: "center", height: "100%", color: "#9e9e9e" }}>
        <img src={"/image/generic/no-data.svg"} alt="No Data" />
        <Typography>{t("NoDataAvailable")}</Typography>
      </Box>
    );
  };

  const renderTableContent = () => {
    if (loading) {
      return <TableSkeleton />;
    }
    
    if (!allFiltersSelected) {
      return (
        <Box sx={{ display: "flex", alignItems: "center", flexDirection: "column", justifyContent: "center", height: 400, color: "#9e9e9e", border: `1px dashed ${ENVIRONMENT_COLORS.axisLine}`, borderRadius: 1 }}>
          <img src={"/image/generic/no-data.svg"} alt="No Data" />
          <Typography>{t("SelectAllFiltersRecords")}</Typography>
        </Box>
      );
    }
    
    if (tableData.length > 0) {
      return <CustomTable tableInfo={tableInfo} handleTableChanges={handleTableChanges} />;
    }
    
    return (
      <Box sx={{ display: "flex", alignItems: "center", flexDirection: "column", justifyContent: "center", height: 400, color: "#9e9e9e", border: `1px dashed ${ENVIRONMENT_COLORS.axisLine}`, borderRadius: 1 }}>
        <img src={"/image/generic/no-data.svg"} alt="No Data" />  
        <Typography>{t("NoRecordsToDisplay")}</Typography>
      </Box>
    );
  };

  return (
    <Box data-testid={TestId.temperatureChart} className="environment-data-container">
      {/* Filters */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, border: `1px solid ${ENVIRONMENT_COLORS.axisLine}`, bgcolor: "#fff" }}>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
          <FormControl size="small" sx={{ minWidth: 140, flexShrink: 0, opacity: loading ? 0.5 : 1 }}>
            <InputLabel shrink>{t("Year")}</InputLabel>
            <Select 
              value={selectedYear || ""} 
              onChange={(e) => onYearChange(Number(e.target.value))} 
              label={t("Year")} 
              disabled={loading} 
              displayEmpty
              renderValue={(value) => value || <span style={{ color: "#9e9e9e" }}>{t("SelectYear")}</span>}
            >
              {yearOptions.map((y) => (<MenuItem key={y} value={y}>{y}</MenuItem>))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160, flexShrink: 0, opacity: loading || !selectedYear ? 0.5 : 1 }}>
            <InputLabel shrink>{t("Month")}</InputLabel>
            <Select 
              value={selectedMonth || ""} 
              onChange={(e) => onMonthChange(Number(e.target.value))} 
              label={t("Month")} 
              disabled={loading || !selectedYear} 
              displayEmpty
              renderValue={(value) => {
                if (!value) return <span style={{ color: "#9e9e9e" }}>{t("SelectMonth")}</span>;
                const month = monthOptions.find((m) => m.value === value);
                return month ? month.label : value;
              }}
            >
              {monthOptions.map((m) => (<MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 220, flexShrink: 0, opacity: loading || !selectedMonth || measurements.length === 0 ? 0.5 : 1 }}>
            <InputLabel shrink>{t("Measurement")}</InputLabel>
            <Select 
              value={selectedMeasurement} 
              onChange={(e) => onMeasurementChange(e.target.value)} 
              label={t("Measurement")} 
              disabled={loading || !selectedMonth || measurements.length === 0} 
              displayEmpty
              renderValue={(value) => value || <span style={{ color: "#9e9e9e" }}>{t("SelectMeasurement")}</span>}
            >
              {measurements.map((m) => (<MenuItem key={m.id} value={m.name}>{m.name}</MenuItem>))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0, opacity: loading || !selectedMeasurement || dataHallOptions.length === 0 ? 0.5 : 1 }}>
            <InputLabel shrink>{t("DataHall")}</InputLabel>
            <Select 
              value={selectedDataHall} 
              onChange={(e) => onDataHallChange(e.target.value)} 
              label={t("DataHall")} 
              disabled={loading || !selectedMeasurement || dataHallOptions.length === 0} 
              displayEmpty
              renderValue={(value) => value || <span style={{ color: "#9e9e9e" }}>{t("SelectDataHall")}</span>}
            >
              {dataHallOptions.map((h, i) => (<MenuItem key={i} value={h}>{h}</MenuItem>))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Chart */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 2, border: `1px solid ${ENVIRONMENT_COLORS.axisLine}`, bgcolor: "#fff" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: "#424242" }}>
            {selectedMeasurement || (isTemp ? t("Temperature") : t("Humidity"))} {t("Trend")}
          </Typography>
          
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {allFiltersSelected && sourceData.length > 0 && !loading && (
              <>
                <Tooltip title={t("ExportOptions") || "Export Options"} arrow>
                  <IconButton size="small" onClick={handleMenuOpen} sx={{ color: "#757575", "&:hover": { backgroundColor: "#f5f5f5", color: "#424242" } }}>
                    <MoreVertIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                
                <Menu
                  anchorEl={anchorEl}
                  open={openMenu}
                  onClose={handleMenuClose}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  <MenuItem onClick={handleSaveAsPNG}>
                    <ListItemIcon><SaveAltIcon fontSize="small" sx={{ color: ENVIRONMENT_COLORS.accentColor }} /></ListItemIcon>
                    <ListItemText primary={t("SaveAsPNG") || "Save as PNG"} />
                  </MenuItem>
                  <MenuItem onClick={handleCopyToClipboard}>
                    <ListItemIcon><ContentCopyIcon fontSize="small" sx={{ color: ENVIRONMENT_COLORS.accentColor }} /></ListItemIcon>
                    <ListItemText primary={t("CopyToClipboard") || "Copy to Clipboard"} />
                  </MenuItem>
                </Menu>
              </>
            )}
          </Box>
        </Box>
        
        <Box sx={{ width: "100%", height: 450 }}>
          {renderChartContent()}
        </Box>
      </Paper>

      {/* Table Section */}
      <Paper elevation={0} sx={{ p: 2, borderRadius: 2, border: `1px solid ${ENVIRONMENT_COLORS.axisLine}`, bgcolor: "#fff", mb: 4, position: "relative" }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" className="detailed-records-heading" sx={{ fontWeight: 600, color: "#424242" }}>
            {t("DetailedRecords")}
          </Typography>
        </Box>
        
        {allFiltersSelected && !loading && sourceData.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<CloudDownloadIcon />}
            onClick={handleExportToExcel}
            sx={{
              position: "absolute",
              right: 16,
              top: 60,
              bgcolor: "#fff",
              color: "#000",
              borderColor: "#000",
              textTransform: "none",
              fontWeight: 400,
              px: 2,
              py: 0.75,
              borderRadius: 2,
              zIndex: 1,
              "&:hover": { bgcolor: "#f5f5f5", borderColor: "#000" },
            }}
          >
            {t("Export") || "Export"}
          </Button>
        )}
        
        <Box component="div">
          {renderTableContent()}
        </Box>
      </Paper>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleSnackbarClose} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default React.memo(EnvironmentDataView);