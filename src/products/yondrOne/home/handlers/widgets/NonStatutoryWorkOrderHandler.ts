import { useEffect, useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import {
  MaintenanceData,
  TableRow,
} from "../../model/HomeInterface";
import { RootState } from "../../../../../store/Store";
import { NonStatutoryWorkOrder } from "../../providers/HomeProviders";
import { DESIRED_ORDER } from "../../constants/HomeConstants";
 
const mapApiStatusToName = (apiStatus: string): string => {
  const statusMap: Record<string, string> = {
    "Not Started": "Pending",
    NotStarted: "Pending",
    InProgress: "In Progress",
    TechnicalComplete: "Technical Complete",
  };
  return statusMap[apiStatus] || apiStatus;
};
 
const NonStatutoryWorkOrderHandler = () => {
  const [chartInfo, setChartInfo] = useState<any>({});
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [noData, setNoData] = useState<boolean>(false);
  const [widgetLoader, setWidgetLoader] = useState<boolean>(true);
 
  const colors = useMemo(() => palette(), []);
  const { t } = useTranslation(["common", "widgets"]);
  const defaultSiteID = useSelector((store: RootState) => store.appState);
 
  const getStatusColor = (status: string): string => {
    const colorMap: Record<string, string> = {
      Resolved: colors.widgets.green,
      "In Progress": colors.widgets.amber,
      Cancelled: colors.widgets.orange,
      Pending: colors.widgets.redOrange,
      "Technical Complete": colors.widgets.brightBlue,
      Deferred: colors.widgets.mediumGrey,
      Blocked: colors.widgets.tealBlue,
    };
    return colorMap[status] || "#64748b";
  };
 
  const getTotalValues = useCallback((data: MaintenanceData[]) => {
    return data?.reduce(
      (accumulator: number, item: MaintenanceData) =>
        accumulator + (item?.count || 0),
      0
    );
  }, []);
 
  const generateChart = useCallback(
    (data: MaintenanceData[]): any => {
      if (!data || data.length === 0) {
        return {
          series: [
            { type: "gauge", max: 100, data: [] },
            {
              type: "gauge",
              detail: {
                formatter: () => `${t("total", { ns: ["widgets"] })}\n0`,
              },
              data: [{ value: 0 }],
            },
          ],
        };
      }
 
      const gaugeData = data.map((item: any) => ({
        value: item.count,
        name: item.status,
        count: item.count,
        percentage: item.percentage, 
        itemStyle: { color: getStatusColor(item.status) },
        title: { offsetCenter: ["0%", `-200%`] },
        detail: { show: false },
      }));
 
      const sortedGaugeData = gaugeData.sort((a, b) => {
        const aIndex = DESIRED_ORDER.indexOf(a.name);
        const bIndex = DESIRED_ORDER.indexOf(b.name);
        return (aIndex > -1 ? aIndex : 999) - (bIndex > -1 ? bIndex : 999);
      });
 
      const totalCount = getTotalValues(data);
 
      return {
        series: [
          {
            type: "gauge",
            max: totalCount > 0 ? totalCount : 100,
            startAngle: 90,
            endAngle: -270,
            radius: 135,
            pointer: { show: false },
            progress: {
              show: true,
              overlap: false,
              roundCap: true,
              clip: false,
              itemStyle: {
                borderWidth: 1,
                borderColor: "transparent",
              },
            },
            axisLine: {
              lineStyle: { width: 75 },
            },
            splitLine: { show: false },
            axisTick: { show: false },
            axisLabel: { show: false },
            data: sortedGaugeData,
            emphasis: {
              disabled: false,
            },
            tooltip: {
              show: true,
              formatter: function (params: any) {
                const currentData = sortedGaugeData[params.dataIndex];
                return `
                  <div>
                    <strong>${currentData?.name}</strong><br/>
                    Count: <b>${currentData?.count}</b><br/>
                    Percentage: <b>${currentData?.percentage?.toFixed(2)}%</b>
                  </div>
                `;
              },
            },
          },
          {
            type: "gauge",
            pointer: { show: false },
            axisLine: { show: false },
            splitLine: { show: false },
            axisTick: { show: false },
            axisLabel: { show: false },
            detail: {
              valueAnimation: true,
              fontSize: 20,
              formatter: () =>
                `${t("total", { ns: ["widgets"] })}\n${totalCount}`,
              offsetCenter: ["0%", "0%"],
            },
            data: [{ value: 0 }],
          },
        ],
      };
    },
    [colors, t, getTotalValues]
  );
 
  const processWorkOrderData = (data: any[]) => {
    if (data && Array.isArray(data) && data.length > 0) {
      const chartData: any[] = data.map((item: any) => ({
        status: mapApiStatusToName(String(item?.name || "Unknown")),
        count: Number(item?.nonStatutoryCount || 0),
        percentage: Number(item?.nonStatutoryPercentage || 0),
      }));
 
      const tableDataRows: TableRow[] = data.map((item: any, index: number) => ({
        id: index,
        severity: mapApiStatusToName(String(item?.name || "Unknown")),
        count: Number(item?.nonStatutoryCount || 0),
        percentage: `${Number(item?.nonStatutoryPercentage || 0).toFixed(2)}%`,
      }));
 
      const chart = generateChart(chartData);
      setChartInfo(chart);
 
      const sortedTableData = [...tableDataRows].sort((a, b) => {
        const aIndex = DESIRED_ORDER.indexOf(a.severity);
        const bIndex = DESIRED_ORDER.indexOf(b.severity);
        return (aIndex > -1 ? aIndex : 999) - (bIndex > -1 ? bIndex : 999);
      });
 
      setTableData(sortedTableData);
      setNoData(false);
    } else {
      setChartInfo(generateChart([]));
      setTableData([]);
      setNoData(true);
    }
  };
 
  const fetchData = useCallback(async () => {
    if (!defaultSiteID?.defaultSiteID) {
      setWidgetLoader(false);
      return;
    }
 
    setWidgetLoader(true);
    setNoData(false);
 
    try {
      const payload = { siteId: defaultSiteID.defaultSiteID };
      const response = await NonStatutoryWorkOrder(payload);
      processWorkOrderData(response?.data || []);
    } catch (error) {
      console.error("Failed to fetch non-statutory work orders:", error);
      processWorkOrderData([]);
    } finally {
      setWidgetLoader(false);
    }
  }, [defaultSiteID?.defaultSiteID]);
 
  const handleDateFilter = async (): Promise<void> => {
    await fetchData();
  };
 
  const columns: any[] = [
    {
      field: "severity",
      headerName: t("Status", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      minWidth: 120,
      disableColumnMenu: true
    },
    {
      field: "count",
      headerName: t("Count", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      minWidth: 100,
      disableColumnMenu: true,
    },
    {
      field: "percentage",
      headerName: t("Percentage", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      minWidth: 100,
      disableColumnMenu: true,
    },
  ];
 
  const getSafeChartInfo = (info: any) => {
    if (!info || Object.keys(info).length === 0 || !info.series) {
      return generateChart([]);
    }
    return info;
  };
 
  const tableInfo = {
    data: tableData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: false,
    search: false,
    filters: false,
    sort: true,
    tableType: "client",
    export: true,
  };
 
  useEffect(() => {
    fetchData();
  }, [fetchData]);
 
  return {
    tableInfo,
    tableData,
    chartInfo,
    safeChartInfo: getSafeChartInfo(chartInfo),
    noData,
    columns,
    widgetLoader,
    handleDateFilter,
  };
};
 
export default NonStatutoryWorkOrderHandler;