import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { palette } from "../../../../../theme/palette";
import { DateRange } from "../../../../../core/utilities/Misc";
import { showToast } from "../../../../../components/toast/Toast";
import { NotificationSent } from "../../providers/HomeProviders";
import {
  ApiPayload,
  ChartDataItem,
  ChartOption,
  DateRangeResult,
  DropdownOption,
  FilteredDate,
  NotificationResponseData,
  NotificationSentTableRow,
  RiskType,
} from "../../model/HomeInterface";
import { CURRENTMONTH } from "../../constants/HomeConstants";

const NotificationSentHandler = () => {
  const [customDatepickerId] = useState<number>(10);
  const [chartOption, setChartOption] = useState<
    ChartOption | Record<string, never>
  >({});
  const [tableData, setTableData] = useState<NotificationSentTableRow[]>([]);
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
    { name: "Last Week", value: "lastWeek" },
    { name: "Last Month", value: "lastMonth" },
  ]);

  const getSeverityColor = (workflowType: string): string => {
    const colorMap: Record<string, string> = {
      Incident: colors.widgets.red,
      Maintenance: colors.widgets.orange,
      Reactive: colors.widgets.amber,
      Corrective: colors.widgets.green,
    };
    return colorMap[workflowType] || "#64748b";
  };

  const NotificationSentList = (): void => {
    const payload: ApiPayload = {
      SiteId: currentSiteId,
      StartDate: startDate ? startDate.toString().split("T")[0] : "",
      EndDate: endDate ? endDate.toString().split("T")[0] : "",
    };
    NotificationSent(payload)
      .then((res: any) => {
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

  const generateTableData = (data: NotificationResponseData[]): void => {
    const NotificationSentTableRows: NotificationSentTableRow[] = data.map(
      (item: NotificationResponseData, index: number) => ({
        id: index,
        workflowType: item.workflowType,
        count: item.count,
        percentage: item.percentage,
      })
    );
    setTableData(NotificationSentTableRows);
  };

  useEffect(() => {
    NotificationSentList();
  }, [startDate, endDate, currentSiteId]);

  const getDateRange = (option: string): DateRangeResult | any => {
    if (option === CURRENTMONTH) {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();

      // First day of current month
      const startDate = new Date(year, month, 1);
      startDate.setHours(0, 0, 0, 0);

      // Last day of current month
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

    if (filteredDate === CURRENTMONTH) {
      const dateRange = getDateRange(CURRENTMONTH);
      if (!dateRange) return;
      newStartDate = dateRange.startDate;
      newEndDate = dateRange.endDate;
    } else if (typeof filteredDate === "string") {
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

    if (typeof filteredDate === "string") {
      setSelectedDateOption(filteredDate);
    } else {
      setSelectedDateOption("custom");
    }
  };

  const columns: any[] = [
    {
      field: "workflowType",
      headerName: t("workflowType", { ns: ["widgets"] }),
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
      headerName: t("count", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
    {
      field: "percentage",
      headerName: t("percentage", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      minWidth: 150,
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
    actions: true,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  const generateChart = (data: NotificationResponseData[]): void => {
    if (!data || data.length === 0) {
      setChartOption({});
      return;
    }
    const totalCount = data.reduce(
      (sum: number, item: NotificationResponseData) => sum + item.count,
      0
    );
    const chartData: ChartDataItem[] = data.map(
      (item: NotificationResponseData) => ({
        value: item.count,
        name: item.workflowType,
        itemStyle: {
          color: getSeverityColor(item.workflowType),
        },
      })
    );

    const option: any = {
      tooltip: {
        trigger: "item",
        formatter: "{a}: {c}%",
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
          name: "Ticket Type",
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

export default NotificationSentHandler;
