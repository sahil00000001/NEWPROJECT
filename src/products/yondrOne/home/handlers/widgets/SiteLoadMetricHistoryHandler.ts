import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  DateRange,
} from "../../../../../core/utilities/Misc";
import { DataPoint, MetricData, MetricNames } from "../../model/HomeInterface";
import dayjs from "dayjs";
import { palette } from "../../../../../theme/palette";
import { useIntl } from "react-intl";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { SiteLoadMetricHistoryList } from "../../providers/HomeProviders";
import {
  SITE_LOAD_METRIC_HISTORY_NDHR,
  SITE_LOAD_METRIC_HISTORY_OTHERS,
  SITE_NAME_NDHR,
  SITE_NAME_NOV,
} from "../../constants/HomeConstants";
import WidgetsSignalRConnection from "../WidgetsSignalRConnection";
import useDateTimeUtil from "../../../../../core/utilities/dateTimeUtil";

const SiteLoadMetricHistoryHandler = () => {
  const [startDate, setStartDate] = useState<any>(
    DateRange("today")?.startDate
  );
  const [endDate, setEndDate] = useState<any>(DateRange("today")?.endDate);
  const [customDatepickerId] = useState<number>(2);
  const [tableData, setTableData] = useState<Array<{ [key: string]: any }>>([]);
  const [metricNames, setMetricNames] = useState<MetricNames>({});
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const colors = palette();
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const color = palette();
  const formatPowerValueWithIntl = (value: number, locale: string) => {
    const mwValue = value / 1000;
    return `${new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(mwValue)} `;
  };

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const { getFormattedDateTime } = useDateTimeUtil();

  const formatDate = ({
    date,
    showTime,
    onlyTime,
    options,
  }: {
    date: Date | string;
    showTime: boolean;
    onlyTime?: boolean;
    options?: Intl.DateTimeFormatOptions;
  }) => {
    return String(getFormattedDateTime({ date, showTime, onlyTime, options }))!;
  };

  const type = "SiteLoadMetricHistory";
  const signalRPayload = {
    startDate: new Date(startDate).toISOString(),
    endDate: new Date(endDate).toISOString(),
  };
  const { data, handleSignalRPayload } = WidgetsSignalRConnection({
    type,
    payload: signalRPayload,
  });

  useEffect(() => {
    if (
      data?.SiteLoadMetricHistory &&
      validateTodayDates({ startDate: startDate, endDate: endDate })
    ) {
      setDate(new Date());
      const { metricNames: names } = transformResponseData(
        data?.SiteLoadMetricHistory
      );
      setMetricNames(names);
      const processedData = processMetricData(data?.SiteLoadMetricHistory);
      setTableData(processedData);
      setChartOption(
        generateChart(data?.SiteLoadMetricHistory, startDate, endDate)
      );
      setNoData(processedData.length === 0);
      setWidgetLoader(false);
    }
  }, [data]);

  const { t } = useTranslation(["common", "widgets"]);
  const intl = useIntl();
  const dropdownOptions = [
    { name: "Today", value: "today" },
    { name: "Last Week", value: "lastWeek" },
    { name: "Current Month", value: "currentMonth" },
    { name: "Last Month", value: "lastMonth" },
  ];
  const transformResponseData = (
    responseData: any
  ): { data: MetricData; metricNames: MetricNames } => {
    const metricNames: any = {};
    responseData?.names?.forEach((item: { key: string; value: string }) => {
      // Add a specific condition for `iec`
      if (item.key === "IEC" && defaultSite === SITE_NAME_NDHR) {
        metricNames[item.key.toLowerCase()] = "IEC"; // Custom value for IEC
      } else if (item.key === "DBs" && defaultSite === SITE_NAME_NDHR) {
        metricNames[item.key.toLowerCase()] = "DBs"; // Custom value for DBs
      } else {
        metricNames[item.key.toLowerCase()] = item.value;
      }
    });

    var data: MetricData = {};
    Object.keys(responseData).forEach((key) => {
      if (Array.isArray(responseData[key]) && key !== "names") {
        const cleanKey = key.replace("val", "").toLowerCase();
        data[cleanKey] = responseData[key];
        if (defaultSite === SITE_NAME_NDHR) {
          data = Object.fromEntries(
            Object.entries(data).filter(([key]) =>
              SITE_LOAD_METRIC_HISTORY_NDHR.includes(key)
            )
          );
        } else if (defaultSite !== SITE_NAME_NDHR) {
          data = Object.fromEntries(
            Object.entries(data).filter(([key]) =>
              SITE_LOAD_METRIC_HISTORY_OTHERS.includes(key)
            )
          );
        }
      }
    });
    return { data, metricNames };
  };

  const generateChartConfig = (seriesData: any) => {
    // Helper to check if a metric should be on right axis
    const notKWMetric = (name: any) =>
      name.includes("Out Temp (°C)") ||
      name.includes("Out Temp (°F)") ||
      name.includes("Out Humidity (%)") ||
      name.includes("PUE") ||
      name.includes("DCIE (%)");

    // Get metrics that should be on right axis
    const otherMetrics = seriesData.filter((s: any) => notKWMetric(s.name));

    // Generate yAxis array
    const yAxes: any = [
      // First axis for kW metrics
      {
        type: "value",
        name: "(MW)",
        nameLocation: "middle",
        nameGap: 50,
        axisLine: {
          show: false,
          lineStyle: {
            width: 102,
          },
        },
      },
    ];

    // Right side offsets
    const rightOffsets = [10, 50, 110, 160];
    const rightNameGaps = [35, 40, 30, 30];

    // Add right axes for other metrics
    otherMetrics.forEach((metric: any, index: any) => {
      yAxes.push({
        type: "value",
        name: metric.name,
        nameLocation: "middle",
        nameGap: rightNameGaps[index],
        position: "right",
        offset: rightOffsets[index],
      });
    });

    // Update series with yAxisIndex
    const updatedSeries = seriesData.map((series: any) => ({
      ...series,
      yAxisIndex: notKWMetric(series.name)
        ? 1 + otherMetrics.findIndex((m: any) => m.name === series.name) // Right axis metrics get sequential indices starting from 1
        : 0, // kW metrics use first axis (index 0)
    }));

    return {
      series: updatedSeries,
      yAxis: yAxes,
    };
  };

  const generateChart = (
    response: any,
    filterStartDate?: any,
    filterEndDate?: any
  ) => {
    // Use passed dates or fall back to state
    const chartStartDate = filterStartDate || startDate;
    const chartEndDate = filterEndDate || endDate;

    const { data: metricData, metricNames: metrics } =
      transformResponseData(response);
    if (!metricData || Object.keys(metricData).length === 0) {
      return {};
    }

    const allTimestamps = new Set<number>();
    Object.values(metricData).forEach((points) => {
      points.forEach((point) => allTimestamps.add(point.rUnixTimeAt));
    });
    const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);

    // Keep original xAxisData structure but store the Date objects for reference
    const dateObjects = sortedTimestamps.map(
      (timestamp) => new Date(timestamp)
    );
    const xAxisData = sortedTimestamps.map((timestamp: number) => {
      const date = new Date(timestamp);
      return formatDate({ date, showTime: true });
    });

    const colorMap: { [key: string]: string } = {
      ats: color.widgets.cambridgeBlue,
      outhumidity: color.widgets.lightCyan,
      utility: color.widgets.amber,
      ups: color.widgets.yellow,
      pue: color.widgets.primaryIndigo,
      dcie: color.widgets.teal,
      it: color.widgets.orange,
      outtemperature: color.widgets.warmPink,
      iec: color.widgets.lightGreen,
      dbs: color.widgets.pinkAccent,
    };

    const rightAxisMetrics = ["outtemperature", "outhumidity", "pue", "dcie"];

    const series = Object.entries(metricData).map(([metricKey, points]) => {
      const displayName = metrics[metricKey] || metricKey;
      const color = colorMap[metricKey.toLowerCase()] || "#8C8C8C";
      const isRightAxis = rightAxisMetrics.includes(metricKey.toLowerCase());

      // Metrics that should NOT be divided by 1000
      const noDivisionMetrics = [
        "pue",
        "dcie",
        "outtemperature",
        "outhumidity",
      ];
      const shouldDivide = !noDivisionMetrics.includes(metricKey.toLowerCase());

      let unitSuffix = "";
      if (metricKey.toLowerCase() === "outtemperature") {
        unitSuffix = defaultSite.includes(SITE_NAME_NOV) ? " (°F)" : " (°C)";
      } else if (metricKey.toLowerCase() === "dcie") {
        unitSuffix = " (%)";
      } else if (metricKey.toLowerCase() === "outhumidity") {
        unitSuffix = " (%)";
      } else if (metricKey.toLowerCase() === "pue") {
        unitSuffix = " ";
      } else {
        unitSuffix = " (MW)";
      }

      const data = sortedTimestamps.map((timestamp) => {
        const point = points.find((p) => p.rUnixTimeAt === timestamp);
        if (!point) return null;

        // Only divide by 1000 for power metrics (not PUE, DCIE, temperature, humidity)
        if (shouldDivide) {
          return Number((point.value / 1000).toFixed(2));
        } else {
          return Number(point.value.toFixed(2));
        }
      });

      return {
        name: displayName + unitSuffix,
        type: "line",
        data: data,
        itemStyle: { color },
        lineStyle: { color },
        symbol: "none",
        connectNulls: true,
        yAxisIndex: isRightAxis ? 1 : 0,
      };
    });

    const kW = [
      "ATS",
      "Cooling",
      "FS Power",
      "Tenant IT",
      "UPS",
      "Utility",
      "Generator",
    ];
    const percentageDCIE = "DCIE";
    const percentageHumid = "Out Humidity";
    const degree = "Out Temp";
    const maxValueLeft: any = series.map((item: any) => {
      if (kW.some((it: any) => item?.name.includes(it))) {
        return Math.max(...item.data);
      } else {
        return null;
      }
    });
    const maxValueRightDCIE: any = series.map((item: any) => {
      if (item?.name.includes(percentageDCIE)) {
        return Math.max(...item.data);
      } else {
        return null;
      }
    });
    const maxValueRightHumid: any = series.map((item: any) => {
      if (item?.name.includes(percentageHumid)) {
        return Math.max(...item.data);
      } else {
        return null;
      }
    });
    const maxValueRightdegree: any = series.map((item: any) => {
      if (item?.name.includes(degree)) {
        return Math.max(...item.data);
      } else {
        return null;
      }
    });

    const seriesLegend = [
      3, 6, 9, 15, 30, 60, 90, 150, 300, 600, 900, 1500, 3000, 6000, 9000,
      12000, 15000, 18000, 21000, 24000, 27000, 30000,
    ];
    const maxIntervalLeft =
      seriesLegend.find((item) => item >= Math.max(...maxValueLeft)) ||
      seriesLegend[seriesLegend.length - 1];
    const maxIntervalRightDCIE =
      seriesLegend.find((item) => item >= Math.max(...maxValueRightDCIE)) ||
      Math.min(100, seriesLegend[seriesLegend.length - 1]);
    const maxIntervalRightHumid =
      seriesLegend.find((item) => item >= Math.max(...maxValueRightHumid)) ||
      Math.min(100, seriesLegend[seriesLegend.length - 1]);
    const maxIntervalRightDegree =
      seriesLegend.find((item) => item >= Math.max(...maxValueRightdegree)) ||
      seriesLegend[seriesLegend.length - 1];
    const maxValueRightPUE: any = series?.map((item: any) => {
      if (item?.name.includes("PUE")) {
        return Math.max(...item.data);
      } else {
        return null;
      }
    });
    const maxIntervalRightPUE =
      seriesLegend?.find((item) => item >= Math.max(...maxValueRightPUE)) ||
      Math.min(10, seriesLegend[seriesLegend.length - 1]);
    // Compute nice, even tick interval for PUE
    const getNiceTicks = (maxValue: number): number[] => {
      if (!maxValue || isNaN(maxValue) || maxValue <= 0) return [0, 1, 2, 3];

      const divisions = 4; // results in 5 tick points including 0 and max
      const rawInterval = maxValue / divisions;

      // Choose a "nice" rounded interval
      const niceIntervals = [0.1, 0.2, 0.5, 1, 2, 3, 5, 10, 25, 50, 100];
      const interval =
        niceIntervals?.find((n) => rawInterval <= n) || rawInterval;

      // Generate the tick array
      const ticks = Array.from({ length: divisions + 1 }, (_, i) =>
        Number((i * interval).toFixed(2))
      );

      // Ensure last tick equals maxValue
      ticks[ticks.length - 1] = Number(maxValue.toFixed(2));

      return ticks;
    };

    // Generate ticks for the PUE axis
    const pueTicks = getNiceTicks(maxIntervalRightPUE);
    const pueInterval =
      pueTicks.length > 1 ? pueTicks[1] - pueTicks[0] : maxIntervalRightPUE / 4;

    // Fixed formatDate function that uses the filter dates
    const formatXAxisLabel = (value: any, index: number) => {
      const currentDate = dayjs(dateObjects[index]);

      // Use the passed filter dates instead of data timestamps
      const filterStart = dayjs(chartStartDate).startOf("day");
      const filterEnd = dayjs(chartEndDate).startOf("day");

      if (
        !currentDate.isValid() ||
        !filterStart.isValid() ||
        !filterEnd.isValid()
      ) {
        return value;
      }

      // Calculate difference in days (inclusive)
      const dateDifference = filterEnd?.diff(filterStart, "day") + 1;

      let formattedDate = "";

      // 1 day (Today) or up to 7 days (Last Week) - show time only
      if (dateDifference <= 7) {
        formattedDate = formatDate({date:currentDate.toDate(), showTime:true, onlyTime:true});
      }
      // 8 days to 6 months (Current Month, Last Month) - show date
      else if (dateDifference > 7 && dateDifference <= 180) {
        formattedDate = formatDate({
          date: currentDate.toDate(),
          showTime: false,
          options: {
            year: undefined,
            month: "short",
          },
        });
      }
      // More than 6 months - show month and year
      else {
        formattedDate = formatDate({
          date: currentDate.toDate(),
          showTime: false,
          options: { day: undefined, month: "short" },
        });
      }

      return formattedDate;
    };

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "cross",
          lineStyle: {
            type: "dotted",
            width: 1,
            color: colors.grey[600],
          },
        },
        formatter: function (params: any[]) {
          let tooltip = `${params[0].axisValue}<br/>`;
          params.forEach((param) => {
            tooltip += `${param.marker} ${param.seriesName}: ${
              param.value ?? "N/A"
            }<br/>`;
          });
          return tooltip;
        },
      },
      legend: {
        data: series.map((s) => s.name),
        type: "scroll",
        top: 0,
        selected: {},
        formatter: function (name: any) {
          return name;
        },
      },
      grid: {
        show: false,
        left: 50,
        right: 250,
        bottom: "15%",
        width: "calc(100% - 250px)",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        axisLabel: {
          rotate: 20,
          fontSize: 10,
          interval: Math.floor(xAxisData?.length / 7),
          formatter: formatXAxisLabel,
        },
        boundaryGap: false,
        data: xAxisData,
        axisPointer: {
          show: true,
          type: "line",
          lineStyle: {
            type: "dotted",
            color: colors.grey[600],
          },
        },
      },
      yAxis: [
        {
          type: "value",
          name: "(MW)",
          nameLocation: "middle",
          nameGap: 50,
          max: maxIntervalLeft,
          splitNumber: 3,
          axisLabel: {
            fontSize: 10,
          },
          nameTextStyle: {
            fontSize: 12,
          },
        },
        {
          type: "value",
          name: "DCIE (%)",
          nameLocation: "middle",
          nameGap: 44,
          position: "right",
          offset: 3,
          max: maxIntervalRightDCIE,
          splitNumber: 3,
          axisLabel: {
            fontSize: 10,
          },
          nameTextStyle: {
            fontSize: 12,
          },
        },
        {
          type: "value",
          name: "PUE ",
          nameLocation: "middle",
          nameGap: 40,
          position: "right",
          offset: 55,
          max: maxIntervalRightPUE || 20,
          splitNumber: 3,
          interval: pueInterval,
          axisLabel: {
            fontSize: 10,
          },
          nameTextStyle: {
            fontSize: 12,
          },
        },
        {
          type: "value",
          name: defaultSite.includes(SITE_NAME_NOV)
            ? "Out Temp (°F)"
            : "Out Temp (°C)",
          nameLocation: "middle",
          nameGap: 30,
          position: "right",
          offset: 110,
          max: maxIntervalRightDegree,
          splitNumber: 3,
          axisLabel: {
            fontSize: 10,
          },
          nameTextStyle: {
            fontSize: 12,
          },
        },
        {
          type: "value",
          name: "Out Humidity (%)",
          nameLocation: "middle",
          nameGap: 30,
          position: "right",
          offset: 160,
          max: maxIntervalRightHumid,
          splitNumber: 3,
          axisLabel: {
            fontSize: 10,
          },
          nameTextStyle: {
            fontSize: 12,
          },
        },
      ],
      dataZoom: [
        {
          type: "slider",
          show: true,
          xAxisIndex: [0],
          start: 0,
          end: 100,
          height: 20,
          bottom: 6,
          handleSize: "100%",
          left: "120px",
          right: "300px",
        },
        {
          type: "inside",
          xAxisIndex: [0],
          start: 0,
          end: 100,
          filterMode: "filter",
        },
      ],
      series: generateChartConfig(series)?.series,
    };
  };

  const processMetricData = (responseData: any) => {
    const { data, metricNames } = transformResponseData(responseData);
    const metrics = Object.keys(data);
    const allTimestamps = new Set<number>();
    metrics.forEach((metric) => {
      data[metric]?.forEach((point: DataPoint) => {
        allTimestamps.add(point.rUnixTimeAt);
      });
    });
    const sortedTimestamps = Array.from(allTimestamps).sort((a, b) => a - b);
    const processedData = sortedTimestamps.map((timestamp, index) => {
      const row: { [key: string]: any } = {
        id: index.toString(),
        date: new Date(timestamp).toISOString(),
      };
      metrics.forEach((metric) => {
        const point = data[metric]?.find(
          (p: DataPoint) => p.rUnixTimeAt === timestamp
        );
        const metricKey = metricNames[metric] || metric;
        if (point) {
          // List of power metrics that need to be divided by 1000 and formatted
          const powerMetrics = [
            "ATS",
            "Cooling",
            "IEC",
            "FS Power",
            "DBs",
            "Tenant IT",
            "UPS",
            "Utility",
            "Generator",
          ];

          // Check if this is a power metric (needs division by 1000)
          if (
            powerMetrics?.some(
              (pm) =>
                metricKey.toLowerCase() === pm.toLowerCase() || metricKey === pm
            )
          ) {
            // Format power values with division by 1000 (kW to MW)
            row[metricKey] = formatPowerValueWithIntl(point.value, intl.locale);
          } else {
            // For PUE, DCIE, Out Temperature, Out Humidity - just format with 2 decimal places
            row[metricKey] = point.value.toFixed(2);
          }
        } else {
          row[metricKey] = "";
        }
      });

      return row;
    });

    return processedData;
  };

  const validateTodayDates = (dates: {
    startDate: string;
    endDate: string;
  }): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day

    const start = new Date(dates.startDate);
    const end = new Date(dates.endDate);

    // Reset time parts for comparison
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    // Return true only if both dates are today
    return (
      start.getTime() === today.getTime() && end.getTime() === today.getTime()
    );
  };

  const handleDateFilter = (filteredDate: any) => {
    setWidgetLoader(true);
    setStartDate(filteredDate?.startDate);
    setEndDate(filteredDate?.endDate);
    let validateDate = validateTodayDates(filteredDate);
    if (validateDate) {
      handleSignalRPayload({
        startDate: new Date(filteredDate?.startDate).toISOString(),
        endDate: new Date(filteredDate?.endDate).toISOString(),
      });
    } else {
      const payload = {
        siteName: defaultSite,
        startDate: filteredDate?.startDate,
        endDate: filteredDate?.endDate,
      };
      SiteLoadMetricHistoryList(payload, {
        showLoader: false,
        showToastOn404: false,
      })
        .then((res: any) => {
          const responseData = res?.data;
          if (responseData) {
            setDate(new Date());
            const { metricNames: names } = transformResponseData(responseData);
            setMetricNames(names);
            const processedData = processMetricData(responseData);

            setTableData(processedData);
            setChartOption(
              generateChart(
                responseData,
                filteredDate?.startDate,
                filteredDate?.endDate
              )
            );
            setNoData(processedData.length === 0);
          } else {
            setNoData(true);
          }
        })
        .finally(() => {
          setWidgetLoader(false);
        });
    }
  };

  const getColumns = (): Array<{
    field: string;
    headerName: string;
    [key: string]: any;
  }> => {
    // List of keys for columns to hide
    const hiddenColumns =
      defaultSite === SITE_NAME_NDHR ? ["Generator"] : ["ATS", "UPS"];

    const baseColumns = Object.entries(metricNames)
      .map(([key, displayName]) => {
        let unitSuffix = "";
        // Determine unit suffix based on key
        switch (key.toLowerCase()) {
          case "outtemperature":
            unitSuffix = defaultSite.includes(SITE_NAME_NOV)
              ? " (°F)"
              : " (°C)";
            break;
          case "dcie":
          case "outhumidity":
            unitSuffix = " (%)";
            break;
          case "pue":
            unitSuffix = " ";
            break;
          default:
            unitSuffix = " (MW)";
        }

        // Special case for "IEC" with condition on defaultSite
        if (key.toLowerCase() === "iec" && defaultSite !== SITE_NAME_NDHR) {
          return {
            field: displayName,
            headerName:
              t("Cooling", { ns: ["widgets"] }) + unitSuffix ||
              displayName + unitSuffix, // Override headerName for IEC
            minWidth: 150,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            resizable: false,
          };
        }

        // Special case for "DBs"
        if (key.toLowerCase() === "dbs" && defaultSite !== SITE_NAME_NDHR) {
          return {
            field: displayName,
            headerName:
              t("FS Power", { ns: ["widgets"] }) + unitSuffix ||
              displayName + unitSuffix, // Override headerName for DBs
            headerClassName: "super-theme--header",
            minWidth: 150,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            resizable: false,
          };
        }

        // Default case for other keys
        return {
          field: displayName,
          headerName:
            t(key, { ns: ["widgets"] }) + unitSuffix ||
            displayName + unitSuffix,
          headerClassName: "super-theme--header",
          minWidth: 150,
          filterable: false,
          sortable: true,
          disableColumnMenu: true,
          resizable: false,
        };
      })
      // Filter out hidden columns
      .filter((column) => !hiddenColumns.includes(column.field));

    // Add a fixed column for "date"
    baseColumns.push({
      field: "date",
      headerName: t("date", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      minWidth: 150,
      filterable: false,
      disableColumnMenu: true,
      resizable: false,
    });

    return baseColumns;
  };

  const tableInfo = {
    data: tableData,
    columns: getColumns(),
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 5,
    },
    checkBox: false,
    actions: true,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  return {
    tableInfo,
    chartOption,
    startDate,
    endDate,
    noData,
    widgetLoader,
    dropdownOptions,
    date,
    customDatepickerId,
    formatDate,
    setStartDate,
    setEndDate,
    handleDateFilter,
    metricNames,
  };
};

export default SiteLoadMetricHistoryHandler;
