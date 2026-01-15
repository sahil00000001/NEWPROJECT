import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { palette } from "../../../../../theme/palette";
import { DateRange } from "../../../../../core/utilities/Misc";
import { showToast } from "../../../../../components/toast/Toast";
import { IncidentNotifications } from "../../providers/HomeProviders";
import {
  ApiPayload,
  ApiResponse,
  ChartDataItem,
  ChartOption,
  DateRangeResult,
  DropdownOption,
  FilteredDate,
  IncidentData,
  RiskType,
  TableInfo,
  TableRow,
  TooltipParams,
} from "../../model/HomeInterface";
import { CURRENTMONTH } from "../../constants/HomeConstants";

const IncidentSeverityMonitorHandler = () => {
  const [customDatepickerId] = useState<number>(10);
  const [chartOption, setChartOption] = useState<
    ChartOption | Record<string, never>
  >({});
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [riskType, _setRiskType] = useState<RiskType>();
  const [noData, setNoData] = useState<boolean>(false);
  const [widgetLoader, setWidgetLoader] = useState<boolean>(true);
  const [date, _setDate] = useState<Date>(new Date());
  const [startDate, setStartDate] = useState<Date | string>(
    DateRange(CURRENTMONTH)?.startDate ?? new Date()
  );
  const [endDate, setEndDate] = useState<Date | string>(
    DateRange(CURRENTMONTH)?.endDate ?? new Date()
  );
  const [selectedDateOption, setSelectedDateOption] =
    useState<string>(CURRENTMONTH);

  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const [dropdownOptions] = useState<DropdownOption[]>([
    { name: "Current Month", value: "currentMonth" },
    { name: "Today", value: "today" },
    { name: "Last Week", value: "lastWeek" },
    { name: "Last Month", value: "lastMonth" },
  ]);

  const getSeverityColor = (severityLevel: string): string => {
    const colorMap: Record<string, string> = {
      Sev0: colors.widgets.red,
      Sev1: colors.widgets.orange,
      Sev2: colors.widgets.amber,
      Sev3: colors.widgets.green,
      Sev4: "#16a34a",
    };
    return colorMap[severityLevel] || "#64748b";
  };

  const IncidentNotificationList = (): void => {
    const payload: ApiPayload = {
      SiteId: currentSiteId,
      StartDate: startDate ? startDate.toString().split("T")[0] : "",
      EndDate: endDate ? endDate.toString().split("T")[0] : "",
    };
    IncidentNotifications(payload)
      .then((res: ApiResponse) => {
        if (res?.status === 200) {
          const apiData = res?.data || [];
          if (apiData.length > 0) {
            generateChart(apiData);
            generateTableData(apiData);
            setNoData(false);
            setWidgetLoader(false);
          } else {
            setWidgetLoader(false);
            setNoData(true);
            setChartOption({});
            setTableData([]);
          }
        }
        setWidgetLoader(false);
      })
      .catch((error: Error) => {
        console.error("API Error:", error);
        showToast(
          t("attributesFetchError", { ns: ["maintenanceTasks"] }),
          "error"
        );
        setWidgetLoader(false);
        setNoData(true);
      });
  };

  const generateTableData = (data: IncidentData[]): void => {
    const tableRows: TableRow[] = data.map(
      (item: IncidentData, index: number) => ({
        id: index,
        severity: item.severityLevel,
        count: item.count,
      })
    );
    setTableData(tableRows);
  };

  useEffect(() => {
    IncidentNotificationList();
  }, [startDate, endDate, currentSiteId]);

  const getDateRange = (option: string): DateRangeResult | any => {
    if (option === CURRENTMONTH) {
      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth();
      const startDate = new Date(year, month, 1);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(year, month + 1, 0);
      endDate.setHours(23, 59, 59, 999);

      return {
        startDate: startDate,
        endDate: endDate,
      };
    }
    return DateRange(option);
  };

  const handleDateFilter = async (
    filteredDate: FilteredDate | string
  ): Promise<void> => {
    if (!filteredDate) return;

    let newStartDate: Date | string;
    let newEndDate: Date | string;

    // Calculate the new date range
    if (filteredDate === CURRENTMONTH) {
      const dateRange = getDateRange(CURRENTMONTH);
      if (!dateRange) return;
      newStartDate = dateRange.startDate;
      newEndDate = dateRange.endDate;
    } else if (typeof filteredDate === "string") {
      // Handle other string-based date options
      const dateRange = getDateRange(filteredDate);
      if (!dateRange) return;
      newStartDate = dateRange.startDate;
      newEndDate = dateRange.endDate;
    } else if (typeof filteredDate === "object") {
      newStartDate = filteredDate.startDate;
      newEndDate = filteredDate.endDate;
    } else {
      return;
    }

    // Compare with current dates to avoid unnecessary API calls
    const currentStartStr = startDate ? startDate.toString().split("T")[0] : "";
    const currentEndStr = endDate ? endDate.toString().split("T")[0] : "";
    const newStartStr = newStartDate
      ? newStartDate.toString().split("T")[0]
      : "";
    const newEndStr = newEndDate ? newEndDate.toString().split("T")[0] : "";

    // If the dates are the same, don't trigger loading
    if (currentStartStr === newStartStr && currentEndStr === newEndStr) {
      return;
    }

    // Only show loader and reset data if dates are actually changing
    setWidgetLoader(true);
    setChartOption({});
    setTableData([]);
    setNoData(true);

    setStartDate(newStartDate);
    setEndDate(newEndDate);

    // Update selected option for tracking
    if (typeof filteredDate === "string") {
      setSelectedDateOption(filteredDate);
    } else {
      setSelectedDateOption("custom");
    }
  };

  const columns: any[] = [
    {
      field: "severity",
      headerName: t("Severity", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "count",
      headerName: t("Count", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
  ];

  const tableInfo: TableInfo = {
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

  const generateChart = (data: IncidentData[]): void => {
    if (!data || data.length === 0) {
      setChartOption({});
      return;
    }
    const totalCount = data.reduce(
      (sum: number, item: IncidentData) => sum + item.count,
      0
    );
    const chartData: ChartDataItem[] = data.map((item: IncidentData) => ({
      value: item.count,
      name: item.severityLevel,
      itemStyle: {
        color: getSeverityColor(item.severityLevel),
      },
    }));

    const option: ChartOption = {
      tooltip: {
        show: true,
        trigger: "item",
        formatter: function (params: TooltipParams): string {
          return `${params.name}<br/>Count: ${params.value}<br/>Percentage: ${params.percent}%`;
        },
      },
      legend: {
        show: true,
        orient: "horizontal",
        left: "center",
        top: "bottom",
        itemGap: 10,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: {
          fontSize: 12,
          fontWeight: "normal",
        },
        formatter: function (name: string): string {
          return `${name} `;
        },
      },
      series: [
        {
          name: "Severity",
          type: "pie",
          itemStyle: {
            borderRadius: 3,
          },
          padAngle: 5,
          radius: ["40%", "70%"],
          center: ["50%", "50%"],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: "inside",
            fontSize: 16,
            fontWeight: "bold",
            color: "#fff",
            formatter: "{c}",
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: "bold",
            },
          },
          labelLine: {
            show: false,
          },
          data: chartData,
        },
      ],
      graphic: [
        {
          type: "text",
          left: "center",
          top: "middle",
          style: {
            text: "",
            textAlign: "center",
            fontSize: 16,
            fill: "#666",
            y: -10,
          },
        },
        {
          type: "text",
          left: "center",
          top: "middle",
          style: {
            text: totalCount?.toString(),
            textAlign: "center",
            fontSize: 20,
            fontWeight: "bold",
            fill: "#333",
            y: 15,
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
    customDatepickerId,
    selectedDateOption,
    handleDateFilter,
  };
};

export default IncidentSeverityMonitorHandler;
