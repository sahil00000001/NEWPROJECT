import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { RootState } from "../../../../../store/Store";
import { Cancelled_Work_Orders } from "../../providers/HomeProviders";
import { palette } from "../../../../../theme/palette";
import {
  ApiCancelledWorkOrderData,
  ProcessedWorkOrderData,
  TableRowData,
  MonthInfo,
  ChartDatasetItem,
} from "../../model/HomeInterface";
import { FREQUENCY_ORDER, MONTH_NAMES } from "../../constants/HomeConstants";

const CancelledWorkOrderHandler = () => {
  const [cancelledWorkOrderData, setCancelledWorkOrderData] = useState<
    ProcessedWorkOrderData[]
  >([]);
  const [tableData, setTableData] = useState<TableRowData[]>([]);
  const [dynamicFrequencies, setDynamicFrequencies] = useState<string[]>([]);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [startDate, setStartDate] = useState(dayjs().startOf("year").toDate());
  const [endDate, setEndDate] = useState(dayjs().toDate());
  const [customDatepickerId, setCustomDatepickerId] = useState<number | null>(
    null
  );
    const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const defaultSiteID = useSelector((store: RootState) => store.appState);

  useEffect(() => {
    fetchData();
  }, [currentSiteId?.currentSiteId]);

  const generateMonthsArray = (): MonthInfo[] => {
    const months: MonthInfo[] = [];
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    let current = start.startOf("month");

    while (current.isBefore(end) || current.isSame(end, "month")) {
      months.push({
        month: current.format("MMMM"),
        monthKey: current.format("YYYY-MM"),
        year: current.format("YYYY"),
      });
      current = current.add(1, "month");
    }

    return months;
  };

  // Extract only frequencies that have data (count > 0)
  const extractDynamicFrequencies = (
    apiData: ApiCancelledWorkOrderData[]
  ): string[] => {
    const uniqueFrequencies = new Set<string>();

    apiData.forEach((item) => {
      Object.entries(item.frequencies).forEach(([freq, count]) => {
        // Only add frequencies that have actual data
        if (count > 0) {
          uniqueFrequencies.add(freq);
        }
      });
    });

    // Sort frequencies in a logical order
    return Array.from(uniqueFrequencies).sort((a, b) => {
      const indexA = FREQUENCY_ORDER.indexOf(
        a as (typeof FREQUENCY_ORDER)[number]
      );
      const indexB = FREQUENCY_ORDER.indexOf(
        b as (typeof FREQUENCY_ORDER)[number]
      );
      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
    });
  };

  const fetchData = async () => {
    if (!defaultSiteID?.defaultSiteID) return;

    setWidgetLoader(true);
    setNoData(false);

    try {
      const payload = {
        siteId: defaultSiteID?.defaultSiteID,
      };

      const response = await Cancelled_Work_Orders(payload);
      if (response && response.data) {
        processWorkOrderData(response.data || []);
        setWidgetLoader(false);
      } else {
        processWorkOrderData([]);
        setWidgetLoader(false);
        setNoData(true);
      }
    } catch (err) {
      console.error("Error fetching Cancelled Work Orders data:", err);
      processWorkOrderData([]);
      setWidgetLoader(false);
      setNoData(true);
    }
  };

  const processWorkOrderData = (apiData: ApiCancelledWorkOrderData[]) => {
    const monthsArray = generateMonthsArray();

    const dynamicFreqs = extractDynamicFrequencies(apiData);
    setDynamicFrequencies(dynamicFreqs);

    const processedData: ProcessedWorkOrderData[] = monthsArray.map(
      (monthInfo) => {
        const frequencies: { [key: string]: number } = {};
        // Initialize only the frequencies that have data
        dynamicFreqs.forEach((freq) => {
          frequencies[freq] = 0;
        });

        return {
          month: monthInfo.month,
          monthKey: monthInfo.monthKey,
          frequencies,
        };
      }
    );

    apiData.forEach((apiItem) => {
      const monthIndex = processedData.findIndex(
        (item) => item.month === apiItem.month
      );

      if (monthIndex !== -1) {
        // Map frequencies from API response directly (only those with data)
        Object.entries(apiItem.frequencies).forEach(([apiFreqKey, count]) => {
          if (count > 0 && dynamicFreqs.includes(apiFreqKey)) {
            processedData[monthIndex].frequencies[apiFreqKey] = count;
          }
        });
      } else {
        // If month from API is not in our date range, add it
        const currentYear = dayjs().year();
        const monthNumber =
          MONTH_NAMES.indexOf(apiItem.month as (typeof MONTH_NAMES)[number]) +
          1;
        const monthKey = `${currentYear}-${monthNumber
          .toString()
          .padStart(2, "0")}`;

        // Initialize frequencies for new month (only those with data)
        const frequencies: { [key: string]: number } = {};
        dynamicFreqs.forEach((freq) => {
          frequencies[freq] = 0;
        });

        // Set actual frequencies from API (only those with data)
        Object.entries(apiItem.frequencies).forEach(([apiFreqKey, count]) => {
          if (count > 0 && dynamicFreqs.includes(apiFreqKey)) {
            frequencies[apiFreqKey] = count;
          }
        });

        const newItem: ProcessedWorkOrderData = {
          month: apiItem.month,
          monthKey,
          frequencies,
        };

        processedData.push(newItem);
      }
    });

    processedData.sort((a, b) => {
      return (
        MONTH_NAMES.indexOf(a.month as (typeof MONTH_NAMES)[number]) -
        MONTH_NAMES.indexOf(b.month as (typeof MONTH_NAMES)[number])
      );
    });

    setCancelledWorkOrderData(processedData);

    const newTableData: TableRowData[] = processedData.map((item, index) => {
      const rowData: TableRowData = {
        id: index,
        month: item.month,
        monthKey: item.monthKey,
        total: 0,
      };

      dynamicFreqs.forEach((freq) => {
        rowData[freq] = item.frequencies[freq] || 0;
      });

      // Calculate total (only from frequencies that have data)
      rowData.total = dynamicFreqs.reduce((sum, freq) => {
        return sum + (item.frequencies[freq] || 0);
      }, 0);

      return rowData;
    });

    setTableData(newTableData);
  };

  const generateColumns = () => [
    {
      field: "month",
      headerName: t("month", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: true,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 120,
    },
    // Dynamic frequency columns (only those with data)
    ...dynamicFrequencies.map((freq) => ({
      field: freq,
      headerName: freq,
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 60,
    })),
    {
      field: "total",
      headerName: t("total", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 70,
    },
  ];

  const tableInfo = {
    data: tableData,
    columns: generateColumns(),
    checkBox: false,
    actions: false,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client" as const,
    export: false,
    deleteAll: false,
  };

  const getFrequencyColors = useCallback((): { [key: string]: string } => {
    const paletteColors = [
      colors.widgets?.red || colors.error.main, // 1D
      colors.widgets?.green || colors.success.main, // 1W
      colors.widgets?.orange || colors.orange.main, // 2W
      colors.widgets?.brightBlue || colors.primary.main, // 1M
      colors.widgets?.indigo || colors.secondary.main, // 2M
      colors.widgets?.lightCyan || colors.info.main, // 3M
      colors.widgets?.purple || colors.secondary.dark, // 4M
      colors.widgets?.yellow || colors.warning.main, // 6M
      colors.widgets?.warmPink || colors.error.light, // 1Y
      colors.widgets?.brown || colors.grey[600], // 2Y
      colors.widgets?.teal || colors.blue.main, // 3Y
      colors.widgets?.pinkAccent || colors.error.lighter, // 4Y
      colors.widgets?.lightGreen || colors.success.light, // 5Y
      colors.widgets?.redOrange || colors.error.main, // 6Y
      colors.widgets?.blueGray || colors.grey[500], // 7Y
      colors.widgets?.brownLight || colors.grey[400], // 8Y
      colors.widgets?.primaryIndigo || colors.primary.dark, // 9Y
      colors.widgets?.deepOrange || colors.orange.main, // 10Y
      colors.widgets?.brownLighter || colors.grey[300], // 11Y
      colors.widgets?.skyBlue || colors.info.light, // 12Y
      colors.widgets?.cambridgeBlue || colors.grey[200], // 15Y
    ];

    const frequencyColors: { [key: string]: string } = {};

    FREQUENCY_ORDER.forEach((freq, index) => {
      if (dynamicFrequencies.includes(freq)) {
        frequencyColors[freq] = paletteColors[index] || colors.grey[500];
      }
    });

    return frequencyColors;
  }, [colors, dynamicFrequencies]);

  const chartOption = useCallback(() => {
    if (cancelledWorkOrderData.length === 0 || dynamicFrequencies.length === 0)
      return {};

    const months = cancelledWorkOrderData.map((item) => item.month);
    const frequencyColors = getFrequencyColors();

    let maxValue = 0;
    cancelledWorkOrderData.forEach((item) => {
      dynamicFrequencies.forEach((freq) => {
        if (item.frequencies[freq] > maxValue) {
          maxValue = item.frequencies[freq];
        }
      });
    });

    const yAxisMax = Math.ceil(maxValue * 1.2);

    const datasetSource: ChartDatasetItem[] = [
      ["Month", ...dynamicFrequencies],
      ...cancelledWorkOrderData.map(
        (item) =>
          [
            item.month,
            ...dynamicFrequencies.map((freq) => item.frequencies[freq] || 0),
          ] as ChartDatasetItem
      ),
    ];

    return {
      legend: {
        data: dynamicFrequencies.map((freq) => ({
          name: freq,
          icon: "circle",
        })),
        top: 0,
        left: "center",
        align: "auto",
        itemGap: 15,
        textStyle: {
          fontSize: 12,
        },
      },
      dataset: {
        source: datasetSource,
      },
      grid: {
        top: 40,
        left: "3%",
        right: "2%",
        bottom: "1%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        axisLabel: {
          fontSize: 10,
          rotate: months.length > 6 ? 45 : 0,
        },
      },
      yAxis: {
        type: "value",
        max: yAxisMax,
        minInterval: 1,
        splitNumber: 5,
        axisLabel: {
          formatter: (value: number) => {
            return value % 1 === 0 ? `${value}` : "";
          },
          fontSize: 10,
        },
        splitLine: {
          lineStyle: {
            type: "dashed",
            opacity: 0.3,
          },
        },
      },
      series: dynamicFrequencies.map((freq) => ({
        name: freq,
        type: "bar",
        barMinHeight: 0,
        barCategoryGap: "10%",
        barGap: "0%",
        labelLayout: {
          hideOverlap: true,
        },
        itemStyle: {
          color: frequencyColors[freq],
          borderRadius: [2, 2, 0, 0],
        },
        emphasis: {
          focus: "series",
          itemStyle: {
            color: frequencyColors[freq],
            shadowBlur: 10,
            shadowColor: "rgba(0, 0, 0, 0.3)",
          },
        },
        label: {
          show: true,
          position: "top",
          distance: 3,
          formatter: (params: any) => {
            const value = params.value[params.seriesIndex + 1];
            return value > 0 ? String(value) : "";
          },
          fontSize: 10,
          fontWeight: "bold",
          color: "#333",
        },
      })),
    };
  }, [cancelledWorkOrderData, dynamicFrequencies, colors, getFrequencyColors]);

  const handleDateFilter = (startDate: Date, endDate: Date, id?: number) => {
    setStartDate(startDate);
    setEndDate(endDate);
    setCustomDatepickerId(id || null);
    fetchData();
  };

  return {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    tableData,
    startDate,
    endDate,
    handleDateFilter,
    customDatepickerId,
  };
};

export default CancelledWorkOrderHandler;
