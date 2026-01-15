import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { RISK_SITES, SEV, SITE_NAME_NDHR } from "../../constants/HomeConstants";
import { palette } from "../../../../../theme/palette";
import { DateRange } from "../../../../../core/utilities/Misc";
import WidgetsSignalRConnection from "../WidgetsSignalRConnection";
import useDateTimeUtil from "../../../../../core/utilities/dateTimeUtil";

const RecentIncidentHandler = () => {
  const type = "RecentIncident";
  const [customDatepickerId] = useState<number>(10);
  const [chartOption, setChartOption] = useState<any>([]);
  const [tableData, setTableData] = useState([]);
  const [riskType, _setRiskType] = useState<any>();
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const [isDrill, setIsDrill] = useState(false);
  const [startDate, setStartDate] = useState<any>(
    DateRange("currentMonth")?.startDate
  );
  const [endDate, setEndDate] = useState<any>(
    DateRange("currentMonth")?.endDate
  );
  const colors = palette();
  const { getFormattedDateTime } = useDateTimeUtil();
  const { t } = useTranslation(["common", "widgets"]);

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const formatDate = (date: string | Date) => {
    return String(getFormattedDateTime({ date }))!;
  };

  const [dropdownOptions] = useState([
    { name: "Today", value: "today" },
    { name: "Current Month", value: "currentMonth" },
    { name: "Last Month", value: "lastMonth" },
  ]);

  // UPDATED: Add isDrill to signalRPayload
  const signalRPayload = useMemo(
    () => ({
      startDate: (startDate instanceof Date
        ? startDate
        : new Date(startDate)
      ).toISOString(),
      endDate: (endDate instanceof Date
        ? endDate
        : new Date(endDate)
      ).toISOString(),
      isDrill,
    }),
    [startDate, endDate, isDrill] // ADD isDrill to dependencies
  );

  const { data, handleSignalRPayload } = WidgetsSignalRConnection({
    type,
    payload: signalRPayload,
  });

  useEffect(() => {
    const updateState = () => {
      if (
        data?.RecentIncident?.length > 0 &&
        data?.RecentIncident !== undefined
      ) {
        generateTableWidgets(data.RecentIncident);
        setNoData(false);
        setWidgetLoader(false);
      } else if (data?.RecentIncident?.length === 0) {
        setWidgetLoader(false);
        setNoData(true);
        setTableData([]);
      } else if (data?.RecentIncident?.error) {
        setWidgetLoader(false);
        setTableData([]);
        setNoData(true);
      }
    };

    setDate(new Date());
    updateState();
  }, [data]);

  const getDateRange = (option: string) => {
    if (option === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return {
        startDate: today,
        endDate: new Date(),
      };
    }
    return DateRange(option);
  };

  const handleDateFilter = async (filteredDate: any) => {
    if (!filteredDate) return;

    setWidgetLoader(true);
    setChartOption([]); // Clear existing chart
    setTableData([]); // Clear existing table

    if (filteredDate === "today") {
      const dateRange = getDateRange("today");
      if (!dateRange) return;
      const { startDate: start, endDate: end } = dateRange;
      setStartDate(start);
      setEndDate(end);
      handleSignalRPayload({
        startDate: (start instanceof Date
          ? start
          : new Date(start)
        ).toISOString(),
        endDate: (end instanceof Date ? end : new Date(end)).toISOString(),
        isDrill,
      });
    } else {
      setStartDate(filteredDate?.startDate);
      setEndDate(filteredDate?.endDate);
      handleSignalRPayload({
        startDate: new Date(filteredDate?.startDate).toISOString(),
        endDate: new Date(filteredDate?.endDate).toISOString(),
        isDrill,
      });
    }
  };

  // ADD THIS NEW HANDLER
  const handleDrillToggle = (checked: boolean) => {
    setIsDrill(checked);
    setWidgetLoader(true);
    setChartOption([]);
    setTableData([]);

    handleSignalRPayload({
      startDate: (startDate instanceof Date
        ? startDate
        : new Date(startDate)
      ).toISOString(),
      endDate: (endDate instanceof Date
        ? endDate
        : new Date(endDate)
      ).toISOString(),
      isDrill: checked,
    });
  };

  const columns: any[] = [
    {
      field: "ticketId",
      headerName: t("ticketId", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "risk",
      headerName: RISK_SITES?.includes(defaultSite)
        ? t("risk", { ns: ["widgets"] })
        : t("severity", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "description",
      headerName: t("title", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
    {
      field: "status",
      headerName: "Status",
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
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
          case "Complete Pending Closure":
            return "custom-blueish-gray";
          case "Blocked":
            return "custom-cyan";
          case "Deferred":
            return "custom-brownish-gray";
          default:
            return "";
        }
      },
      renderCell: (params: any) => {
        return params.value;
      },
      minWidth: 120,
    },
    {
      field: "createdDate",
      headerName: t("createdDate", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1.5,
      filterable: false,
      sortable: true,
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

    const sortedData = res?.sort((a: any, b: any) => {
      return (
        new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
    });

    const riskMapping: any = {
      Sev0: "RC1",
      Sev1: "RC2",
      Sev2: "RC3",
      Sev3: "RC4",
      Sev4: "RC5",
    };

    const filteredData = sortedData?.filter((item: any) => {
      const risk =
        defaultSite === SITE_NAME_NDHR && item?.risk in riskMapping
          ? riskMapping[item.risk]
          : item?.risk;

      return !(defaultSite === SITE_NAME_NDHR && risk === "RC5");
    });

    const table = filteredData?.map((item: any, index: number) => {
      const risk =
        defaultSite === SITE_NAME_NDHR && item?.risk in riskMapping
          ? riskMapping[item.risk]
          : item?.risk;

      return {
        ...item,
        id: index + 1,
        value: item.value,
        status: item?.status,
        createdDate: new Date(item.createdDate + "Z").toISOString(),
        risk,
      };
    });

    generateChart(sortedData);
    setTableData(table);
  };

  const generateChart = (data: any) => {
    const allRisks = ["Sev0", "Sev1", "Sev2", "Sev3", "Sev4"];
    const riskMapping: any = {
      Sev0: "RC1",
      Sev1: "RC2",
      Sev2: "RC3",
      Sev3: "RC4",
      Sev4: "RC5",
    };

    const mappedRisks = allRisks
      .map((risk) =>
        defaultSite === SITE_NAME_NDHR
          ? riskMapping[risk]
          : risk?.replace("Sev", SEV)
      )
      .filter((risk) => risk !== "RC5");

    const categories = [...new Set(mappedRisks)].sort();

    const statusCount: any = {};
    categories.forEach((category: any) => {
      statusCount[category] = {
        All: 0,
        Pending: 0,
        "In Progress": 0,
        Resolved: 0,
        Cancelled: 0,
      };
    });

    data.forEach((item: any) => {
      const risk =
        defaultSite === SITE_NAME_NDHR && item?.risk in riskMapping
          ? riskMapping[item.risk]
          : item?.risk;

      const displayCategory =
        defaultSite !== SITE_NAME_NDHR ? risk?.replace("Sev", SEV) : risk;

      if (displayCategory !== "RC5" && statusCount[displayCategory]) {
        statusCount[displayCategory][item.status]++;
        statusCount[displayCategory]["All"]++;
      }
    });

    const option = {
      tooltip: {
        show: true,
        formatter: (params: any) => {
          return `${params.seriesName}: ${Math.round(params.value)}`;
        },
      },
      legend: {
        data: [
          t("All", { ns: ["widgets"] }),
          t("Pending", { ns: ["widgets"] }),
          t("In Progress", { ns: ["widgets"] }),
          t("Resolved", { ns: ["widgets"] }),
          t("Cancelled", { ns: ["widgets"] }),
        ],
      },
      xAxis: {
        type: "category",
        data: categories,
        axisLabel: {
          rotate: 45,
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          formatter: (value: number) => Math.round(value),
        },
        splitNumber: 3,
        minInterval: 1,
        min: 0,
      },
      series: [
        {
          name: t("All", { ns: ["widgets"] }),
          type: "bar",
          data: categories.map((cat: any) => Math.round(statusCount[cat].All)),
          itemStyle: {
            color: colors.widgets.lightBlue,
          },
        },
        {
          name: t("Pending", { ns: ["widgets"] }),
          type: "bar",
          data: categories.map((cat: any) =>
            Math.round(statusCount[cat].Pending)
          ),
          itemStyle: {
            color: colors.widgets.redOrange,
          },
        },
        {
          name: t("In Progress", { ns: ["widgets"] }),
          type: "bar",
          data: categories.map((cat: any) =>
            Math.round(statusCount[cat]["In Progress"])
          ),
          itemStyle: {
            color: colors.widgets.amber,
          },
        },
        {
          name: t("Resolved", { ns: ["widgets"] }),
          type: "bar",
          data: categories.map((cat: any) =>
            Math.round(statusCount[cat].Resolved)
          ),
          itemStyle: {
            color: colors.widgets.green,
          },
        },
        {
          name: t("Cancelled", { ns: ["widgets"] }),
          type: "bar",
          data: categories.map((cat: any) =>
            Math.round(statusCount[cat].Cancelled)
          ),
          itemStyle: {
            color: colors.widgets.orange,
          },
        },
      ],
    };

    setChartOption(option);
  };

  return {
    tableInfo,
    tableData,
    chartOption,
    riskType,
    noData,
    columns,
    widgetLoader,
    date,
    startDate,
    endDate,
    dropdownOptions,
    formatDate,
    handleDateFilter,
    customDatepickerId,
    isDrill,
    handleDrillToggle,
  };
};

export default RecentIncidentHandler;
