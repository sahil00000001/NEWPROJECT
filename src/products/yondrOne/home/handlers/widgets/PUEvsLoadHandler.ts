import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import useDateTimeUtil from "../../../../../core/utilities/dateTimeUtil";

const PUEvsLoadHandler = () => {
  const [_pueData, _setPueData] = useState<any>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const data: any = useSelector(
    (store: RootState) => store.homeState.CoreMetricsWidgetData
  );
  const { getFormattedDateTime } = useDateTimeUtil();

  const formatDate = (date: string | Date) => {
    return String(getFormattedDateTime({ date }))!;
  };
  const formatChartDate = (date: string | Date) => {
    return String(
      getFormattedDateTime({
        date,
        format: "MMM YY",
      })
    );
  };

  useEffect(() => {
    if (data?.pueVsLoad?.length > 0) {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.pueVsLoad);
    } else if (data?.pueVsLoad?.length === 0) {
      setWidgetLoader(false);
      setNoData(true);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "itLoad",
      headerName: t("itLoad", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 130,
    },
    {
      field: "siteLoad",
      headerName: `${t("siteLoadd", { ns: ["widgets"] })} (MW)`,
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 130,
    },

    {
      field: "pue",
      headerName: t("pue", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 80,
    },
    {
      field: "date",
      headerName: t("date", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 170,
      renderCell: (params: any) => {
        if (params?.value === null) {
          return null;
        }
        return formatDate(params?.value);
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

    const pueVsLoadOptions = res?.map((item: any, index: number) => ({
      ...item,
      id: index + 1,
      pue: parseFloat(item.pue).toFixed(2),
      siteLoad: parseFloat(item.siteLoad).toFixed(2),
      itLoad: parseFloat(item.itLoad).toFixed(2),
      date: new Date(item.rUnixTimeAt).toISOString(),
    }));

    const sortedChartData = [...pueVsLoadOptions].sort(
      (a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    setTableData(pueVsLoadOptions);
    generateChartData(sortedChartData);
  };

  const generateChartData = (pueVsLoadOptions: any[]) => {
    const SERIES_NAMES = {
      itLoad: t("itLoadd", { ns: ["widgets"] }),
      siteLoad: t("siteLoadd", { ns: ["widgets"] }),
      pue: t("pue", { ns: ["widgets"] }),
    };
    const ITLOAD = pueVsLoadOptions.map((d: { itLoad: any }) => d.itLoad);
    const SITELOAD = pueVsLoadOptions.map((d: { siteLoad: any }) => d.siteLoad);
    const PUE = pueVsLoadOptions.map((d: { pue: any }) => d.pue);
    const combinedData = [...ITLOAD, ...SITELOAD];
    const maxValueLeft = Math.max(...combinedData);
    const maxValueRight = Math.max(...PUE);
    const series = [
      3, 6, 9, 15, 30, 60, 90, 150, 300, 600, 900, 1500, 3000, 6000, 9000,
      15000, 30000, 60000, 90000,
    ];
    const maxIntervalLeft =
      series.find((item) => item >= maxValueLeft) || series[series.length - 1];
    const maxIntervalRight =
      series.find((item) => item >= maxValueRight) || series[series.length - 1];

    const data = {
      tooltip: {
        trigger: "axis",
      },
      legend: {
        data: Object.values(SERIES_NAMES),
        show: true,
        top: 1,
      },
      xAxis: [
        {
          type: "category",
          data: pueVsLoadOptions.map(
            (d: { rUnixTimeAt: string | number | Date }) => {
              return formatChartDate(new Date(d.rUnixTimeAt));
            }
          ),
          axisPointer: {
            type: "shadow",
          },
          axisLabel: {
            interval: 0,
            rotate: 25,
            fontSize: 9,
          },
        },
      ],
      yAxis: [
        {
          type: "value",
          name: t("loadMW", { ns: ["widgets"] }),
          splitNumber: 3,
          position: "left",
          max: maxIntervalLeft,
          axisLabel: {
            formatter: function (value: number) {
              return value;
            },
          },
        },
        {
          type: "value",
          name: t("pue", { ns: ["widgets"] }),
          splitNumber: 3,
          position: "right",
          max: maxIntervalRight,
          axisLabel: {
            formatter: function (value: number) {
              return value;
            },
          },
        },
      ],
      dataZoom: [
        {
          type: "slider",
          show: false,
          xAxisIndex: [0],
          start: 0,
          end: 100,
          height: 25,
          bottom: 8,
          handleSize: "100%",
          left: "50px",
          right: "50px",
        },
        {
          type: "inside",
          xAxisIndex: 0,
          start: 0,
          end: 100,
          filterMode: "filter",
        },
      ],
      series: [
        {
          name: SERIES_NAMES.itLoad,
          type: "bar",
          yAxisIndex: 0,
          data: ITLOAD,
          itemStyle: {
            color: colors.widgets.orange,
          },
        },
        {
          name: SERIES_NAMES.siteLoad,
          type: "bar",
          yAxisIndex: 0,
          data: SITELOAD,
          itemStyle: {
            color: colors.widgets.green,
          },
        },
        {
          name: SERIES_NAMES.pue,
          type: "line",
          yAxisIndex: 1,
          data: PUE,
          itemStyle: {
            color: colors.widgets.primaryIndigo,
          },
          z: 10,
        },
      ],
    };
    setChartOption(data);
  };

  return {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    date,
    tableData,
    formatDate,
  };
};

export default PUEvsLoadHandler;
