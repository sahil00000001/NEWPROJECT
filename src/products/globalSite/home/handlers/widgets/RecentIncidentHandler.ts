import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { DateRange } from "../../../../../core/utilities/Misc";
import SignalRHandlers from "../../components/widgets/SingalHandler";

const RecentIncidentHandler = () => {
  const type = "Incidents";

  const [chartOption, setChartOption] = useState<any>([]);
  const [tableData, setTableData] = useState([]);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const { t } = useTranslation(["common", "widgets"]);
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );
  const [startDate, setStartDate] = useState<any>(
    DateRange("currentMonth")?.startDate
  );
  const [endDate, setEndDate] = useState<any>(
    DateRange("currentMonth")?.endDate
  );
  const [dropdownOptions] = useState([
    { name: "Current Month", value: "currentMonth" },
    { name: "Last Month", value: "lastMonth" },
  ]);
  const [customDatepickerId] = useState<number>(20);

  const name = "Incidents";

  const payload = useMemo(
    () => ({ StartDate: startDate, EndDate: endDate }),
    []
  );

  const { data, handleSignalRPayload } = SignalRHandlers({ type, payload });
  useEffect(() => {
    handleSignalRPayload({ StartDate: startDate, EndDate: endDate });
  }, [startDate]);

  const columns: any[] = [
    {
      field: "ticketId",
      headerName: t("ticketId", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: true,
      disableColumnMenu: true,
    },
    {
      field: "risk",
      headerName:
        defaultSite === "LON1A"
          ? t("severity", { ns: ["widgets"] })
          : t("risk", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: true,
      disableColumnMenu: true,
    },
    {
      field: "description",
      headerName: t("title", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      resizable: true,
      disableColumnMenu: true,
    },
    {
      field: "status",
      headerName: "Status",
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: true,
      disableColumnMenu: true,
      cellClassName: (params: any) => {
        switch (params.value) {
          case "Resolved":
            return "custom-green";
          case "Pending":
            return "custom-red";
          case "In Progress":
            return "custom-yellow";
          case "Cancelled":
            return "custom-orange";
          default:
            return "";
        }
      },
      renderCell: (params: any) => {
        return params.value;
      },
    },
    {
      field: "createdDate",
      headerName: t("createdDate", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1.5,
      filterable: false,
      sortable: true,
      resizable: true,
      disableColumnMenu: true,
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
  useEffect(() => {
    if (data && Array.isArray(data?.Incidents) && data?.Incidents?.length > 0) {
      setDate(new Date());
      const formattedData = data.Incidents?.map((item: any, index: number) => ({
        ...item,
        id: index + 1,
        status: item?.status || "N/A",
        siteName: item?.siteName || "Unknown",
        createdDate: new Date(item.createdDate).toISOString(),
        risk: item.risk || "Low",
      }));

      setTableData(formattedData);
      generateChart(formattedData);
      setNoData(false);
    } else {
      setNoData(true);
      setTableData([]);
      setChartOption(null);
    }
    setWidgetLoader(false);
  }, [data]);

  const handleDateFilter = async (filterDate: any) => {
    if (!filterDate) return null;
    setWidgetLoader(true);
    setChartOption([]);
    setTableData([]);
    setStartDate(filterDate.startDate);
    setEndDate(filterDate.endDate);
    handleSignalRPayload({
      StartDate: filterDate.startDate,
      EndDate: filterDate.endDate,
    });
  };

  const generateChart = (data: any) => {
    if (!Array.isArray(data) || data.length === 0) {
      setChartOption(null);
      return;
    }
    const categories = [
      ...new Set(data.map((item: any) => item.siteName || "Unknown")),
    ].sort();

    if (categories.length === 0) {
      setNoData(true);
      return;
    }
    // Count severity levels for each site
    const statusCount: any = {};
    categories.forEach((site: any) => {
      statusCount[site] = { Sev0: 0, Sev1: 0, Sev2: 0, Sev3: 0, Sev4: 0 };
    });

    data.forEach((item: any) => {
      const site = item.siteName;
      if (statusCount[site]) {
        statusCount[site][item.risk] += 1;
      }
    });

    const option = {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: (params: any) =>
          params
            .map((p: any) => `<b>${p.seriesName}</b>: ${Math.round(p.value)}`)
            .join("<br/>"),
      },
      legend: {
        data: ["Sev0", "Sev1", "Sev2", "Sev3", "Sev4"],
        selected: {
          Sev0: true,
          Sev1: true,
          Sev2: true,
          Sev3: true,
          Sev4: true,
        },
      },
      grid: {
        left: "2%",
        right: "2%",
        bottom: "5%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: categories,
        axisLabel: {
          rotate: 45,
          interval: 0,
          color: "#888888",
        },
      },
      yAxis: {
        type: "value",
        minInterval: 2,
        axisLabel: {
          formatter: "{value}",
          color: "#888888",
        },
        splitLine: { show: true },
      },
      series: ["Sev0", "Sev1", "Sev2", "Sev3", "Sev4"].map((severity) => ({
        name: severity,
        type: "bar",
        barGap: "0%",
        barCategoryGap: "20%",
        data: categories.map((site: any) =>
          Math.round(statusCount[site][severity])
        ),
        label: {
          show: false,
          formatter: "{c}",
          color: "white",
          rotate: 90,
          align: "left",
          verticalAlign: "middle",
          position: "insideBottom",
          distance: 0,
        },
        itemStyle: {
          color:
            severity === "Sev0"
              ? "#65BFBA"
              : severity === "Sev1"
              ? "#DD7575"
              : severity === "Sev2"
              ? "#51A75D"
              : severity === "Sev3"
              ? "#DBBE58"
              : "#8E76BB",
        },
        emphasis: {
          focus: "series",
        },
      })),
    };
    setChartOption(option);
  };

  return {
    startDate,
    endDate,
    dropdownOptions,
    customDatepickerId,
    tableInfo,
    tableData,
    chartOption,
    noData,
    columns,
    widgetLoader,
    date,
    name,
    handleDateFilter,
  };
};

export default RecentIncidentHandler;
