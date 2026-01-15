import { useState, useEffect } from "react";
// import { MaintenanceComplianceList } from "../../providers/HomeProviders";
import SignalRHandlers from "../../components/widgets/SingalHandler";
const MaintenanceComplianceHandler = () => {
  const type = "MaintenanceCompliance";
  const { data } = SignalRHandlers({ type });
  const [chartOption, setChartOption] = useState<any>(null);
  const [tableData, setTableData] = useState<any[]>([]);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, _setDate] = useState(new Date());
  const headerName = "Maintenance Compliance";
  const MONTHS: Record<number, string> = {
    1: "Jan",
    2: "Feb",
    3: "Mar",
    4: "Apr",
    5: "May",
    6: "Jun",
    7: "Jul",
    8: "Aug",
    9: "Sep",
    10: "Oct",
    11: "Nov",
    12: "Dec",
  };

  // useEffect(() => {
  //   getMaintenanceComplianceList();
  // }, []);

  const columns: any[] = [
    {
      field: "siteName",
      headerName: "Site Name",
      sortable: true,
      flex: 1,
    },
    {
      field: "year",
      headerName: "Year",
      sortable: true,
      flex: 1,
    },
    {
      field: "month",
      headerName: "Month",
      sortable: true,
      flex: 1,
      valueFormatter: (params: any) => MONTHS[params.value] || params.value,
    },
    {
      field: "complianceValue",
      headerName: "Compliance Value",
      sortable: true,
      flex: 1,
      valueFormatter: (params: any) => `${params.value.toFixed(2)}%`,
    },
  ];

  const tableInfo = {
    data: tableData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 5,
    },
    checkBox: false,
    actions: false,
    search: true,
    filters: true,
    sort: true,
  };

  useEffect(() => {
    if (data?.MaintenanceCompliance) {
            if (data.MaintenanceCompliance.error === true) {
        setWidgetLoader(false);
        setNoData(true);
        return; 
      }

    
      setWidgetLoader(false);
      setNoData(false);
      const table = data?.MaintenanceCompliance?.map((item: any) => ({
        ...item,
        month: MONTHS[item.month] || item.month,
      }));
      setTableData(table);
      generateChart(data?.MaintenanceCompliance);
    } else {
      setWidgetLoader(false);
      setNoData(true);
    }
  }, [data]);

  const generateChart = (data: any) => {
    const uniqueSiteNames = [
      ...new Set(data.map((item: any) => item.siteName)),
    ];

    const sortedData = [...data].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    const uniqueMonthYears = Array.from(
      new Set(
        sortedData.map((item: any) => `${MONTHS[item.month]} ${item.year}`)
      )
    );

    const option = {
      legend: {
        data: uniqueSiteNames,
        show: true,
        padding: 5,
      },
      grid: {
        left: 10,
        right: 10,
        top: "15%",
        bottom: "0%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: uniqueMonthYears,
        axisLabel: {
          rotate: 45,
          interval: 0,
        },
        splitLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 100,
        interval: 20,
        axisLabel: { formatter: "{value}%" },
        splitLine: {
          show: true,
          lineStyle: {
            type: "dashed",
            color: "#E0E0E0",
            width: 1,
          },
        },
      },
      series: [
        {
          name: "Background",
          type: "line",
          silent: true,
          markArea: {
            silent: true,
            data: [
              [
                { yAxis: 0 },
                {
                  yAxis: 70,
                  itemStyle: {
                    color: "rgba(255, 0, 0, 0.1)",
                  },
                },
              ],
              [
                { yAxis: 70 },
                {
                  yAxis: 90,
                  itemStyle: {
                    color: "rgba(255, 215, 0, 0.1)",
                  },
                },
              ],
              [
                { yAxis: 90 },
                {
                  yAxis: 100,
                  itemStyle: {
                    color: "rgba(0, 255, 0, 0.1)",
                  },
                },
              ],
            ],
          },
        },
        ...uniqueSiteNames.map((siteName) => {
          const dataMap = new Map(
            uniqueMonthYears.map((monthYear) => [monthYear, 0])
          );
          data
            .filter((item: any) => item.siteName === siteName)
            .forEach((item: any) => {
              const monthYear = `${MONTHS[item.month]} ${item.year}`;
              dataMap.set(monthYear, item.complianceValue || 0);
            });

          const seriesData = uniqueMonthYears.map((monthYear) =>
            dataMap.get(monthYear)
          );

          return {
            name: siteName,
            type: "bar",
            data: seriesData,
            connectNulls: true,
            barMinHeight: 2,
            tooltip: {
              valueFormatter: (value: number) =>
               `${(value || 0).toFixed(2)}%`,
            },
            symbol: "circle",
            symbolSize: 6,
            itemStyle: {
              borderRadius: [0,0,0,0],
              opacity: 1,
            },
          };
        }),
      ],
    };

    setChartOption(option);
  };

  return {
    tableInfo,
    tableData,
    chartOption,
    noData,
    widgetLoader,
    date,
    headerName,
  };
};

export default MaintenanceComplianceHandler;
