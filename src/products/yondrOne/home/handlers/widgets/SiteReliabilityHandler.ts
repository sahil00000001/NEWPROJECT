import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import useDateTimeUtil from "../../../../../core/utilities/dateTimeUtil";

const SiteReliabilityHandler1 = () => {
  const [siteReliabilityData, setSiteReliabilityData] = useState<any>([]);
  const [tableData, setTableData] = useState([]);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const data: any = useSelector(
    (store: RootState) => store.homeState.OperationalWidgetData
  );
  const sitesData = useSelector((store: any) => store.appState);
  const { getFormattedDateTime } = useDateTimeUtil();

  useEffect(() => {
    if (data?.siteReliability === undefined) {
      setWidgetLoader(true);
      setNoData(false);
    } else if (data?.siteReliability?.length === 0) {
      setWidgetLoader(false);
      setNoData(true);
    } else {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.siteReliability);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "power",
      headerName: `${t("powerAvailability", { ns: ["widgets"] })} (%)`,
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: true,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 170,
    },
    {
      field: "temperature",
      headerName: `${t("temperatureUptime", { ns: ["widgets"] })} (%)`,
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 200,
    },
    {
      field: "humidity",
      headerName: `${t("humidityUptime", { ns: ["widgets"] })} (%)`,
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 180,
    },
    {
      field: "rUnixTimeAt",
      headerName: t("date", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      resizable: false,
      minWidth: 170,
      renderCell: (params: any) => {
        if (params?.value === null) {
          return null;
        }
        return String(getFormattedDateTime({
          date: params?.value,
          showTime: false
        }))!;
      },
    },
  ];

  const tableInfo: any = {
    data: tableData,
    columns: columns,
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

  const generateTableWidgets = (res: any) => {
    setDate(new Date());

    const formattedData = res.map((item: any, index: number) => ({
      id: index + 1,
      power: item.power,
      temperature: item.temperature,
      humidity: item.humidity,
      rUnixTimeAt: new Date(item.rUnixTimeAt).toISOString(),
    }));

    const sortedSiteReliabilityData = [...formattedData].sort(
      (a: any, b: any) =>
        new Date(a.rUnixTimeAt).getTime() - new Date(b.rUnixTimeAt).getTime()
    );

    setSiteReliabilityData(sortedSiteReliabilityData);
    setTableData(formattedData);
  };

  const chartOption = useCallback(() => {
    if (siteReliabilityData.length === 0) return {};
    const powerData = siteReliabilityData.map((item: any) => item.power);
    const temperatureData = siteReliabilityData.map(
      (item: any) => item.temperature
    );
    const humidityData = siteReliabilityData.map((item: any) => item.humidity);
    const dates = siteReliabilityData.map((item: any) => {
      const date = new Date(item.rUnixTimeAt);
      const month = date.toLocaleString("default", {
        year: "2-digit",
        month: "short",
      });

      return month;
    });

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
      },
      legend: {
        data: [
          t("powerAvailability", { ns: ["widgets"] }),
          t("temperatureUptime", { ns: ["widgets"] }),
          t("humidityUptime", { ns: ["widgets"] }),
        ],
        top: -2,
      },
      grid: {
        top: "70",
        left: "3%",
        right: "4%",
        bottom: "10%",
        containLabel: true,
      },
      dataZoom: [
        {
          type: "slider",
          show: false,
          xAxisIndex: [0],
          start: 0,
          end: 100,
          height: 25,
          bottom: 5,
          handleSize: "100%",
          left: "70px",
          right: "50px",
        },
        {
          type: "inside",
          start: 0,
          end: 100,
          zoomOnMouseWheel: true,
          moveOnMouseMove: true,
          moveOnMouseWheel: true,
        },
      ],
      xAxis: [
        {
          type: "category",
          data: dates,
          axisTick: {
            alignWithLabel: true,
          },
          axisLabel: {
            formatter: (value: string) => value,
            splitNumber: 3,
            rotate: 20,
            fontSize: 9,
          },
        },
      ],
      yAxis: [
        {
          type: "value",
          max: 100,
          axisLabel: {
            formatter: (value: number) => `${value}%`,
          },
          interval: 25,
        },
      ],
      series: [
        {
          name: t("powerAvailability", { ns: ["widgets"] }),
          type: "bar",
          barGap: "20%",
          barCategoryGap: "40%",
          data: powerData,
          itemStyle: {
            color: colors.widgets.yellow,
          },
          emphasis: {
            focus: "self",
            itemStyle: {
              color: colors.widgets.yellow,
            },
          },
        },
        {
          name: t("temperatureUptime", { ns: ["widgets"] }),
          type: "bar",
          data: temperatureData,
          itemStyle: {
            color: colors.widgets.warmPink,
          },
          emphasis: {
            focus: "self",
            itemStyle: {
              color: colors.widgets.warmPink,
            },
          },
        },
        {
          name: t("humidityUptime", { ns: ["widgets"] }),
          type: "bar",
          data: humidityData,
          itemStyle: {
            color: colors.widgets.lightCyan,
          },
          emphasis: {
            focus: "self",
            itemStyle: {
              color: colors.widgets.lightCyan,
            },
          },
        },
      ],
    };
  }, [siteReliabilityData]);

  return {
    tableInfo,
    noData,
    widgetLoader,
    date,
    chartOption,
    generateTableWidgets,
    sitesData,
  };
};

export default SiteReliabilityHandler1;
