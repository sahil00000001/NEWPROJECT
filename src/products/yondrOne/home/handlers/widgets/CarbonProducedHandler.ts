import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";

import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";

const CarbonProducedHandler = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const data: any = useSelector(
    (store: RootState) => store.homeState.OperationalWidgetData
  );

  useEffect(() => {
    if (
      Array.isArray(data?.carbonProduced) === false &&
      data?.carbonProduced !== null &&
      data?.carbonProduced !== undefined
    ) {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.carbonProduced);
    } else if (data?.carbonProduced === null) {
      setWidgetLoader(false);
      setNoData(true);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "name",
      headerName: t("duration", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "location",
      headerName: t("locationBased", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "market",
      headerName: t("marketBased", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
    },
  ];

  const tableInfo: any = {
    data: tableData,
    columns: columns,
    pagination: false,
    paginationOptions: {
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
    const carbonFactorOptions = [
      {
        id: 1,
        name: t("today", { ns: "widgets" }),
        location: res?.todayLocationCarbonFactor,
        market: res?.todayMarketCarbonFactor,
        color: colors.widgets.brown,
      },
      {
        id: 2,
        name: t("currentMonth", { ns: "widgets" }),
        location: res?.currentMonthLocationCarbonFactor,
        market: res?.currentMonthMarketCarbonFactor,
        color: colors.widgets.brownLight,
      },
      {
        id: 3,
        name: t("lastMonth", { ns: "widgets" }),
        location: res?.lastMonthLocationCarbonFactor,
        market: res?.lastMonthMarketCarbonFactor,
        color: colors.widgets.brownLighter,
      },
    ];
    setTableData(carbonFactorOptions);
    generateChart(carbonFactorOptions);
  };

  const generateChart = (data: any) => {
    const seriesData = data.map((item: any) => {
      return {
        name: item?.name,
        type: "bar",
        label: {
          show: false,
        },
        emphasis: {
          focus: "series",
        },
        data: [item?.location.toFixed(2), item?.market.toFixed(2)],
        itemStyle: {
          color: item?.color,
        },
      };
    });
    const chartOption = {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
        label: {
          show: false,
          formatter: "{a|{a}\n}{b|{b} }{c|{c}}",
        },
      },
      legend: {
        data: [
          t("today", { ns: "widgets" }),
          t("currentMonth", { ns: "widgets" }),
          t("lastMonth", { ns: "widgets" }),
        ],
      },
      grid: {
        containLabel: true,
        left: "5%",
        width: "90%",
        height: "70%",
      },
      xAxis: [
        {
          type: "value",
          splitNumber: 3,
        },
      ],
      yAxis: [
        {
          type: "category",
          axisTick: {
            show: false,
          },
          data: [
            t("locationBased", { ns: ["widgets"] }),
            t("marketBased", { ns: ["widgets"] }),
          ],
        },
      ],
      series: seriesData,
    };

    setChartOption(chartOption);
  };

  return {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    date,
    generateTableWidgets,
  };
};

export default CarbonProducedHandler;
