import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";

const PUEHandler = () => {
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
  useEffect(() => {
    if (data?.pue) {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.pue);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "title",
      headerName: t("title", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "value",
      headerName: t("value", { ns: ["widgets"] }),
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
    const pueOptions = [
      {
        id: 1,
        title: "PUE",
        value: res?.value + " " + res?.unit,
        date: res?.rUnixTimeAt,
      },
    ];
    setTableData(pueOptions);
    setChartOption(generateChart(res));
  };

  const generateChart = (pueData: any) => {
    const todayValue = Number(pueData.value.toFixed(2));
    const min = 0;
    const max = todayValue < 5 ? 5 : 25;
    const greenThreshold = max === 5 ? 0.3 : 0.06;
    const amberThreshold = max === 5 ? 0.4 : 0.08;

    return {
      series: [
        {
          type: "gauge",
          radius: "90%",
          center: ["50%", "45%"],
          splitNumber: 5,
          min: min,
          max: max,
          silent: true,
          axisLine: {
            lineStyle: {
              width: 20,
              color: [
                [greenThreshold, colors.widgets.green],
                [amberThreshold, colors.widgets.amber],
                [1, colors.widgets.red],
              ],
            },
          },
          tooltip: {
            show: false,
          },
          pointer: {
            icon: "path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z",
            length: "65%",
            width: 15,
            offsetCenter: [0, "0%"],
            itemStyle: {
              color: "auto",
            },
          },
          axisTick: {
            distance: -20,
            length: 8,
            lineStyle: {
              color: "#fff",
              width: 1,
            },
          },
          splitLine: {
            distance: -40,
            length: 30,
            lineStyle: {
              color: "#fff",
              width: 2,
            },
          },
          axisLabel: {
            color: "auto",
            distance: 40,
            fontSize: 13,
            formatter: (value: number) => value.toFixed(2),
          },
          detail: {
            valueAnimation: true,
            formatter: "{value}" + " " + pueData?.unit,
            fontSize: 15,
            color: "auto",
          },
          data: [
            {
              value: todayValue,
            },
          ],
        },
      ],
    };
  };

  return {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    date,
  };
};

export default PUEHandler;
