import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { UserSites } from "../../../../../app/providers/AppProviders";
import { SiteData } from "../../model/HomeInterface";


const ItLoadHandler = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const [siteCapacity, setSiteCapacity] = useState<number | null>(null);
  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const data: any = useSelector(
    (store: RootState) => store.homeState.CoreMetricsWidgetData
  );
  
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  useEffect(() => {
    const fetchSiteCapacity = async () => {
      if (!defaultSite) return;
      
      try {
        const response = await UserSites();
        const sites: SiteData[] = response.data;

        const currentSite = sites.find((site) => site.name === defaultSite);
        
        if (currentSite && currentSite.capacity) {
          setSiteCapacity(currentSite.capacity);
        } else {
          setSiteCapacity(null);
        }
      } catch (error) {
        console.error('Error fetching site capacity:', error);
        setSiteCapacity(null);
      }
    };

    fetchSiteCapacity();
  }, [defaultSite]);

  useEffect(() => {
    if (
      Array.isArray(data?.itLoad) === false &&
      data?.itLoad !== null &&
      data?.itLoad !== undefined
    ) {
      setWidgetLoader(false);
      const itLoadData = {
        ...data?.itLoad,
      };
      generateTableWidgets(itLoadData);
    } else if (data?.itLoad === null) {
      setWidgetLoader(false);
      const emptyItLoad = {
        value: 0,
        rUnixTimeAt: new Date().getTime(),
      };
      generateTableWidgets(emptyItLoad);
    }
  }, [data, defaultSite, siteCapacity]);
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
      headerName: t("averageLoad", { ns: ["widgets"] }),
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
    const data = [
      {
        id: 1,
        title: t("itLoadLabel", { ns: ["widgets"] }),
        value: res?.value + " " + res?.unit,
        date: res?.rUnixTimeAt,
      },
    ];
    setTableData(data);
    generateChart(res);
  };

  const generateChart = (data: any) => {
  const rawCapacity = siteCapacity;
  if (!rawCapacity || rawCapacity <= 0) {
    return;
  }
  
  const maxValue = Math.ceil((rawCapacity * 1.2) / 5) * 5;
  const splitNumber = maxValue / 5;
  
  const greenThreshold = rawCapacity * 0.8;
  const amberThreshold = rawCapacity;
  const greenPercentage = greenThreshold / maxValue;
  const amberPercentage = amberThreshold / maxValue;
  
  const chart = {
    series: [
      {
        type: "gauge",
        min: 0,
        max: maxValue, 
        radius: "90%",
        center: ["50%", "45%"],
        splitNumber: splitNumber,
        axisLine: {
          lineStyle: {
            width: 20,
            color: [
              [greenPercentage, colors.widgets.green], 
              [amberPercentage, colors.widgets.amber], 
              [1, colors.widgets.red], 
            ],
          },
        },
        tooltip: {
          show: false,
        },
        pointer: {
        icon: "path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z",
          length: "75%",
          width: 16,
          offsetCenter: [0, "10%"],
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
        },
        detail: {
          valueAnimation: true,
          formatter: "{value}" + " " + data?.unit,
          fontSize: 15,
          color: "auto",
        },
        data: [
          {
            value: data?.value,
          },
        ],
      },
    ],
  };
  setChartOption(chart);
};

  return {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    date,
    setNoData,
  };
};

export default ItLoadHandler;