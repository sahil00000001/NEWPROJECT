import { useEffect, useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { RootState } from "../../../../../store/Store";
import { WorkOrderList } from "../../providers/HomeProviders";
import { useSelector } from "react-redux";
import { EChartsOption } from "echarts";

interface WorkOrderApiResponse {
  ticketYear: number;
  ticketMonth: number;
  ticketStatus: string;
  monthlyCount: number;
}

interface WorkOrderData {
  month: string;
  resolved: number;
  inProgress: number;
  pending: number;
  cancelled: number;
  blocked: number;
  deferred: number;
  completePendingClosure: number;
}

interface TableData extends WorkOrderData {
  id: string;
}

const WorkOrderStatusHandler = () => {
  const [tableData, setTableData] = useState<TableData[]>([]);
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, _setDate] = useState(new Date());
  const [_startDate] = useState(dayjs().startOf("year").toDate());
  const [_endDate] = useState(dayjs().toDate());

  const { t } = useTranslation(["common", "widgets"]);
  const defaultSiteID = useSelector((store: RootState) => store.appState);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSiteID?.defaultSiteID]);

  const fetchData = async () => {
    if (!defaultSiteID?.defaultSiteID) return;

    setWidgetLoader(true);
    setNoData(false);

    try {
      const payload = {
        siteId: defaultSiteID?.defaultSiteID,
      };

      const response = await WorkOrderList(payload);
      if (response && response.data && Array.isArray(response.data)) {
        const processed = processWorkOrderData(response.data);
        setTableData(processed);
        setChartOption(generateChartData(processed));
        setWidgetLoader(false);
        setNoData(
          processed.every(
            (m) =>
              m.resolved +
                m.inProgress +
                m.pending +
                m.cancelled +
                m.blocked +
                m.deferred +
                m.completePendingClosure ===
              0
          )
        );
      } else {
        setWidgetLoader(false);
        setNoData(true);
      }
    } catch (err) {
      console.error("Error fetching Work Orders data:", err);
      setWidgetLoader(false);
      setNoData(true);
    }
  };

  // Status Colors (keys, not translated labels)
  const statusColors: Record<string, string> = useMemo(
    () => ({
      resolved: "#4CAF50",
      inProgress: "#FFC107",
      pending: "#FF5722",
      cancelled: "#FF9800",
      blocked: "#00838F",
      deferred: "#9E9E9E",
      completePendingClosure: "#1976D2",
    }),
    []
  );

  // Process API data
  const processWorkOrderData = (
    apiData: WorkOrderApiResponse[]
  ): TableData[] => {
    if (!apiData || apiData.length === 0) return [];

    const monthlyMap: Record<string, WorkOrderData> = {};

    apiData.forEach((item) => {
      const monthKey = `${item.ticketYear}-${item.ticketMonth}`;

      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = {
          month: dayjs(`${item.ticketYear}-${item.ticketMonth}-01`).format(
            "MMM"
          ),
          resolved: 0,
          inProgress: 0,
          pending: 0,
          cancelled: 0,
          blocked: 0,
          deferred: 0,
          completePendingClosure: 0,
        };
      }

      switch (item.ticketStatus) {
        case "Resolved":
          monthlyMap[monthKey].resolved = item.monthlyCount;
          break;
        case "InProgress":
          monthlyMap[monthKey].inProgress = item.monthlyCount;
          break;
        case "NotStarted":
          monthlyMap[monthKey].pending = item.monthlyCount;
          break;
        case "Cancelled":
          monthlyMap[monthKey].cancelled = item.monthlyCount;
          break;
        case "Blocked":
          monthlyMap[monthKey].blocked = item.monthlyCount;
          break;
        case "Deferred":
          monthlyMap[monthKey].deferred = item.monthlyCount;
          break;
        case "Technical Complete":
          monthlyMap[monthKey].completePendingClosure = item.monthlyCount;
          break;
        default:
          break;
      }
    });

    const result = Object.values(monthlyMap);

    result.sort((a, b) => {
      const aMonthIndex = getMonthIndex(a.month);
      const bMonthIndex = getMonthIndex(b.month);
      return aMonthIndex - bMonthIndex;
    });

    return result.map((item, index) => ({
      ...item,
      id: `${item.month}-${index}`,
    }));
  };

  const getMonthIndex = (shortMonthName: string): number => {
    const shortMonths = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return shortMonths.indexOf(shortMonthName);
  };

  // Generate Chart Data with individual bars (not stacked)
  const generateChartData = useCallback(
    (data: WorkOrderData[]): EChartsOption => {
      if (!data || !Array.isArray(data)) return {};

      const statusTypes = [
        { key: "resolved", label: t("resolved", { ns: ["widgets"] }) },
        { key: "inProgress", label: t("inProgress", { ns: ["widgets"] }) },
        { key: "pending", label: t("pending", { ns: ["widgets"] }) },
        { key: "cancelled", label: t("cancelled", { ns: ["widgets"] }) },
        { key: "blocked", label: t("blocked", { ns: ["widgets"] }) },
        { key: "deferred", label: t("deferred", { ns: ["widgets"] }) },
        {
          key: "completePendingClosure",
          label: t("completePendingClosure", { ns: ["widgets"] }),
        },
      ];

      const months = data.map((item) => item.month);

      // Calculate max value for y-axis
      let maxValue = 0;
      data.forEach((item) => {
        statusTypes.forEach((status) => {
          const value = item[status.key as keyof WorkOrderData] as number;
          if (value > maxValue) {
            maxValue = value;
          }
        });
      });

      // Calculate clean y-axis values
      const calculateYAxisMax = (max: number) => {
        if (max <= 100) return Math.ceil(max / 10) * 10;
        if (max <= 500) return Math.ceil(max / 50) * 50;
        if (max <= 1000) return Math.ceil(max / 100) * 100;
        return Math.ceil(max / 200) * 200;
      };

      const yAxisMax = calculateYAxisMax(maxValue * 1.1);

      // Create explicit axis intervals
      const yAxisInterval = yAxisMax / 5;
      const yAxisTicks = [];
      for (let i = 0; i <= 5; i++) {
        yAxisTicks.push(i * yAxisInterval);
      }

      // Create dataset source in the format: [["Month", "status1", "status2", ...], [month1, val1, val2, ...], ...]
      const datasetSource = [
        ["Month", ...statusTypes.map((s) => s.label)],
        ...data.map((item) => [
          item.month,
          ...statusTypes.map(
            (status) => item[status.key as keyof WorkOrderData] || 0
          ),
        ]),
      ];

      return {
        legend: {
          data: statusTypes.map((s) => ({
            name: s.label,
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
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: (params: any) => {
            let tooltip = `<strong>${params[0].axisValue}</strong><br/>`;
            let total = 0;
            params.forEach((p: any) => {
              if (p.value > 0) {
                tooltip += `${p.marker}${p.seriesName}: <b>${p.value}</b><br/>`;
                total += p.value;
              }
            });
            tooltip += `<hr/>${t("total", {
              ns: ["widgets"],
            })}: <b>${total}</b>`;
            return tooltip;
          },
        },
        dataset: {
          source: datasetSource,
        },
        grid: {
          top: 40,
          left: "3%",
          right: "2%",
          bottom: "15%",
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
          min: 0,
          scale: false,
          silent: true, // Disable interactions that might cause auto-adjustment
          axisLabel: {
            formatter: (value: number) => {
              // Only show exact multiples of our interval
              if (
                value === 0 ||
                (value > 0 && value % yAxisInterval === 0 && value <= yAxisMax)
              ) {
                return `${value}`;
              }
              return "";
            },
            fontSize: 10,
            hideOverlap: true, // Hide overlapping labels
          },
          splitLine: {
            show: true,
            lineStyle: {
              type: "dashed",
              opacity: 0.3,
            },
          },
          axisTick: {
            show: false, // Hide ticks to avoid confusion
          },
          // Force specific intervals
          minInterval: yAxisInterval,
          maxInterval: yAxisInterval,
          interval: yAxisInterval,
        },
        series: statusTypes.map((status) => ({
          name: status.label,
          type: "bar",
          barMinHeight: 0,
          barCategoryGap: "10%", // Space between different months
          barGap: "0%", // No gap between bars in same category
          labelLayout: {
            hideOverlap: true,
          },
          itemStyle: {
            color: statusColors[status.key] || "#999999",
            borderRadius: [2, 2, 0, 0], // Rounded top corners
          },
          emphasis: {
            focus: "series",
            itemStyle: {
              color: statusColors[status.key] || "#999999",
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
    },
    [statusColors, t]
  );

  const columns = [
    {
      field: "month",
      headerName: t("month", { ns: ["widgets"] }),
      flex: 1.5,
      disableColumnMenu: true,
    },
    {
      field: "resolved",
      headerName: t("resolved", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "inProgress",
      headerName: t("inProgress", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "pending",
      headerName: t("pending", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "cancelled",
      headerName: t("cancelled", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "blocked",
      headerName: t("blocked", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "deferred",
      headerName: t("deferred", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
    {
      field: "completePendingClosure",
      headerName: t("completePendingClosure", { ns: ["widgets"] }),
      flex: 1,
      disableColumnMenu: true,
    },
  ];

  const tableInfo = {
    data: tableData,
    columns: columns,
    pagination: false,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 12,
    },
    checkBox: false,
    actions: false,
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
    noData,
    widgetLoader,
    date,
  };
};

export default WorkOrderStatusHandler;
