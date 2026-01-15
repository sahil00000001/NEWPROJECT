import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { desiredOrder, IT } from "../../constants/HomeConstants";
import { RootState } from "../../../../../store/Store";
import { useSelector } from "react-redux";
import { SiteLoadMetric } from "../../model/HomeInterface";

const SiteLoadMetricsHandler = () => {
  const [siteLoadData, setSiteLoadData] = useState<SiteLoadMetric[]>([]);
  const [tableData, setTableData] = useState<SiteLoadMetric[]>([]);
  const [chartOption, setChartOption] = useState<Record<string, any>>({});
  const [noData, setNoData] = useState<boolean>(false);
  const [widgetLoader, setWidgetLoader] = useState<boolean>(true);
  const [date, setDate] = useState<Date>(new Date());
  const { t } = useTranslation(["common", "widgets"]);

  const data: any = useSelector(
    (store: RootState) => store.homeState.CoreMetricsWidgetData
  );
  
  const formatNumber = (value: number): string => {
    return value.toLocaleString();
  };

  const colors = palette();

  useEffect(() => {
    if (
      data?.siteLoadMetrics?.length > 0 &&
      data?.siteLoadMetrics !== undefined
    ) {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.siteLoadMetrics);
    } else if (data?.siteLoadMetrics?.length === 0) {
      setWidgetLoader(false);
      setNoData(true);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "name",
      headerName: t("metric", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        if (params.value === "IT") {
          return IT;
        }
      },
    },
    {
      field: "value",
      headerName: t("Load MW", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2.5,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        return formatNumber(params.value);
      },
    },
  ];

  const tableInfo: any = {
    data: tableData,
    columns: columns,
    pagination: false,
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

  const generateTableWidgets = (res: any) => {
    setDate(new Date());

    const sortedRes = [...res].sort((a: any, b: any) => {
      const indexA = desiredOrder.indexOf(a.name);
      const indexB = desiredOrder.indexOf(b.name);

      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;

      return indexA - indexB;
    });

    const table = sortedRes?.map((item: any, index: number) => {
      const formattedValue = isNaN(item.value)
        ? item.value
        : formatNumber(item.value);
      return {
        ...item,
        id: index + 1,
        value: `${formattedValue} `,
      };
    });

    setSiteLoadData(sortedRes);
    setTableData(table);
    
    
    const hasTotalValue = sortedRes.some((item: any) => item.totalValue > 0);
    if (hasTotalValue) {
      setChartOption(generateChart(sortedRes));
      setNoData(false);
    } else {
      setChartOption({});
      setNoData(true); 
    }
  };

  const generateChart = (siteMetricData: any) => {
    if (!siteMetricData || siteMetricData.length === 0) {
      return {};
    }

    const itData = siteMetricData.find((item: any) => item.name === "IT") || {
      value: 0,
      unit: "kW",
      totalValue: 0,
    };
    const utilityData = siteMetricData.find(
      (item: any) => item.name === "Utility"
    ) || { value: 0, unit: "kW", totalValue: 0 };

    const maxIT = itData.totalValue > 0 ? itData.totalValue : 0;
    const maxUtility =
      utilityData.totalValue > 0 ? utilityData.totalValue : 0;

    const itValue = itData.value;
    const utilityValue = utilityData.value;

    const itPercentage = maxIT > 0 ? (itValue / maxIT) * 100 : 0;
    const utilityPercentage = maxUtility > 0 ? (utilityValue / maxUtility) * 100 : 0;

    // Convert values to MW if needed
    const convertToMW = (value: number, unit: string) => {
      if (unit === "kW") {
        return (value / 1000).toFixed(2);
      }
      return value.toFixed(2);
    };

    const utilityValueMW = convertToMW(utilityValue, utilityData.unit);
    const utilityTotalMW = convertToMW(maxUtility, utilityData.unit);
    const itValueMW = convertToMW(itValue, itData.unit);
    const itTotalMW = convertToMW(maxIT, itData.unit);

    return {
      tooltip: {
        show: false,
        trigger: "none",
        displayMode: "none",
      },
      grid: {
        left: 20,
        right: 20,
        top: 40,
        bottom: 40,
        containLabel: false,
      },
      xAxis: {
        type: "value",
        min: 0,
        max: 100,
        show: false,
      },
      yAxis: {
        type: "category",
        data: desiredOrder,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { show: false },
      },
      series: [
        {
          type: "bar",
          barWidth: 12,
          showBackground: true,
          silent: true,
          backgroundStyle: {
            color: "rgba(220, 220, 220, 0.25)",
            borderRadius: [50, 50, 50, 50],
          },
          itemStyle: {
            borderRadius: [50, 50, 50, 50],
          },
          data: [
            {
              value: itPercentage,
              itemStyle: {
                color: colors.widgets.orange,
              },
            },
            {
              value: utilityPercentage,
              itemStyle: {
                color: colors.widgets.amber,
              },
            },
          ],
        },
        {
          type: "bar",
          barWidth: 12,
          barGap: "-100%",
          label: {
            show: true,
            position: "insideLeft",
            offset: [-10, -20],
            formatter: (params: any) => {
              return params.dataIndex === 0 ? "Tenant IT" : "Utility";
            },
            fontSize: 13,
            color: "#333",
            fontWeight: "500",
          },
          itemStyle: { color: "transparent" },
          data: [100, 100],
          silent: true,
          z: 5,
        },
        {
          type: "bar",
          barWidth: 12,
          barGap: "-100%",
          label: {
            show: true,
            position: "insideLeft",
            offset: [-10, 20],
            formatter: (params: any) => {
              return params.dataIndex === 0 ? `${itValueMW} MW` : `${utilityValueMW} MW`;
            },
            fontSize: 12,
            color: "#666",
          },
          itemStyle: { color: "transparent" },
          data: [100, 100],
          silent: true,
          z: 5,
        },
        {
          type: "bar",
          barWidth: 12,
          barGap: "-100%",
          label: {
            show: true,
            position: "insideRight",
            offset: [10, -20],
            formatter: (params: any) => {
              return params.dataIndex === 0
                ? `${itPercentage.toFixed(2)}%`
                : `${utilityPercentage.toFixed(2)}%`;
            },
            fontSize: 13,
            color: "#333",
            fontWeight: "500",
          },
          itemStyle: { color: "transparent" },
          data: [100, 100],
          silent: true,
          z: 5,
        },
        {
          type: "bar",
          barWidth: 12,
          barGap: "-100%",
          label: {
            show: true,
            position: "insideRight",
            offset: [10, 20],
            formatter: (params: any) => {
              return params.dataIndex === 0
                ? `of ${itTotalMW} MW`
                : `of ${utilityTotalMW} MW`;
            },
            fontSize: 11,
            color: "#999",
          },
          itemStyle: { color: "transparent" },
          data: [100, 100],
          silent: true,
          z: 5,
        },
      ],
    };
  };

  return {
    tableInfo,
    siteLoadData,
    chartOption,
    widgetLoader,
    noData,
    date,
  };
};

export default SiteLoadMetricsHandler;