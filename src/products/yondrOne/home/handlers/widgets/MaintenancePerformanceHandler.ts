import { useEffect, useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import {
  DESIRED_ORDER,
  DISPLAY_STATUS_NAMES,
  customOrder,
} from "../../constants/HomeConstants";
import { DateRange } from "../../../../../core/utilities/Misc";

import WidgetsSignalRConnection from "../WidgetsSignalRConnection";
const normalizeStatusName = (name: string): string => {
  switch (name) {
    case "NotStarted":
    case "Not Started":
      return "Pending";
    case "TechnicalComplete":
      return "Technical Complete";
    case "InProgress":
      return "In Progress";
    default:
       if (DISPLAY_STATUS_NAMES.includes(name)) {
        return name;
      }
      const orderIndex = customOrder.indexOf(name);
      return orderIndex !== -1 && DISPLAY_STATUS_NAMES[orderIndex]
        ? DISPLAY_STATUS_NAMES[orderIndex]
        : name;
  }
};

const MaintenancePerformanceHandler = ({ runEffects = true }) => {
  const [tableData, setTableData] = useState([]);
  const [customDatepickerId] = useState<number>(1);
  const [chartOption, setChartOption] = useState({});
  const [dropdownOptions] = useState([
    { name: "Current Month", value: "currentMonth" },
    { name: "Last Month", value: "lastMonth" },
    { name: "Next Month", value: "nextMonth" },
  ]);
  const [startDate, setStartDate] = useState<any>(
    DateRange("currentMonth")?.startDate
  );
  const [endDate, setEndDate] = useState<any>(
    DateRange("currentMonth")?.endDate
  );
  const [isDrillDown, setIsDrillDown] = useState(false);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const [lastSelectedMainItem, setLastSelectedMainItem] = useState<any>(null);

  const colors = useMemo(() => palette(), []);
  const { t } = useTranslation(["common", "widgets"]);
  const type = "MaintenancePerformance";

  const signalRPayload = useMemo(
    () => ({
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
    }),
    [startDate, endDate]
  );

  const { data, handleSignalRPayload } = WidgetsSignalRConnection({
    type,
    payload: signalRPayload,
  });

  const getTotalValues = useCallback(
    (data: any, selectedItemCount?: number) => {
      if (selectedItemCount) {
        return selectedItemCount;
      }
      return data?.reduce(
        (accumulator: any, item: any) => accumulator + item.count,
        0
      );
    },
    []
  );
  const columns: any[] = [
    {
      field: "name",
      headerName: t("status", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "count",
      headerName: t("count", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2.5,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "value",
      headerName: t("percentage", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 2.5,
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

  const generateChartData = useCallback(
    (
      data: any,
      drilldown: boolean = false,
      selectedItemCount?: number,
      selectedItem?: any
    ) => {
      const gaugeDataRandom = data?.map((item: any, index: number) => {
        let displayName = normalizeStatusName(item?.name);

        if (!drilldown) {
          return {
            value: item?.value,
            name: displayName || item?.name,
            count: item?.count,
            itemStyle: { color: item?.color },
            title: { offsetCenter: ["0%", `${-200}%`] },
            detail: { show: false },
            sortIndex: index,
            drillData: [
              {
                name: "Statutory",
                value: item?.statutory,
                count: item?.statutory,
                color: colors.widgets.red,
              },
              {
                name: "Critical",
                value: item?.critical,
                count: item?.critical,
                color: colors.widgets.amber,
              },
              {
                name: "Non-Statutory",
                value: item?.nonStatutory,
                count: item?.nonStatutory,
                color: colors.widgets.green,
              },
              {
                name: "Non-Critical",
                value: item?.nonCritical,
                count: item?.nonCritical,
                color: colors.widgets.default,
              },
            ],
          };
        } else {
          return {
            value: item?.value,
            name: displayName|| item?.name,
            count: item?.count,
            itemStyle: { color: item?.color },
            title: { offsetCenter: ["0%", `${-200}%`] },
            detail: { show: false },
            clickable: true,
            sortIndex: index,
          };
        }
      });

      const sortedGaugeData = drilldown
        ? gaugeDataRandom
        : gaugeDataRandom.sort((a: any, b: any) => {
            const aIndex = DESIRED_ORDER.indexOf(a.name);
            const bIndex = DESIRED_ORDER.indexOf(b.name);
            const aSort = aIndex !== -1 ? aIndex : 999;
            const bSort = bIndex !== -1 ? bIndex : 999;
            return aSort - bSort;
          });

      const newChartOption = {
        series: [
          {
            type: "gauge",
            max: drilldown ? getTotalValues(data, selectedItemCount) : 100,
            startAngle: 90,
            endAngle: -270,
            radius: 135,
            pointer: { show: false },
            progress: {
              show: true,
              overlap: false,
              roundCap: true,
              clip: false,
              itemStyle: {
                borderWidth: 1,
                borderColor: "transparent",
              },
            },
            axisLine: {
              lineStyle: { width: 75 },
            },
            splitLine: {
              show: false,
              distance: 0,
              length: 10,
            },
            axisTick: { show: false },
            axisLabel: {
              show: false,
              distance: 50,
            },
            data: sortedGaugeData,
            tooltip: {
              show: true,
              formatter: function (params: any) {
                const currentData = sortedGaugeData[params.dataIndex];

                if (!drilldown) {
                  return `
                    <div>
                      <strong>${currentData.name.replace(
                        /([a-z])([A-Z])/g,
                        "$1 $2"
                      )}</strong><br/>
                      Count: <b>${currentData.count}</b><br/>
                      Percentage: <b>${currentData.value}%</b><br/>
                    </div>
                  `;
                } else {
                  const isSelectedItem =
                    selectedItem && selectedItem.name === currentData.name;
                  return `
                    <div>
                      <strong>${currentData.name}</strong><br/>
                      Count: <b>${currentData.count}</b><br/>
                      ${
                        isSelectedItem
                          ? `<div style="color: ${colors.widgets.amber}">Selected</div>`
                          : ""
                      }
                    </div>
                  `;
                }
              },
            },
            emphasis: {
              disabled: drilldown ? false : true,
            },
            onclick: function (params: any) {
              if (drilldown && params.data.clickable) {
              }
            },
          },
          {
            type: "gauge",
            pointer: { show: false },
            axisLine: { show: false },
            splitLine: { show: false },
            axisTick: { show: false },
            axisLabel: { show: false },
            detail: {
              valueAnimation: true,
              fontSize: 20,
              formatter: () =>
                `${t("total", { ns: ["widgets"] })}\n${getTotalValues(
                  data,
                  selectedItemCount
                )}`,
              offsetCenter: ["0%", "0%"],
            },
            data: [{ value: 0 }],
          },
        ],
      };
      return newChartOption;
    },
    [colors, t, getTotalValues]
  );

  useEffect(() => {
    if (runEffects) {
      const updateState = () => {
        if (
          Array.isArray(data?.MaintenancePerformance) &&
          data.MaintenancePerformance.length > 0
        ) {
          setWidgetLoader(false);
          setNoData(false);
          let chartData;
          if (isDrillDown && lastSelectedMainItem) {
            chartData = generateChartData(
              lastSelectedMainItem.drillData,
              true,
              lastSelectedMainItem.count,
              lastSelectedMainItem
            );
          } else {
            chartData = generateChartData(data.MaintenancePerformance);
          }
          setChartOption(chartData);
          const tableDataWithId = data.MaintenancePerformance.filter(
            (item: any) => item && item.name
          ).map((item: any, index: any) => ({
            ...item,
            id: `${item.name}-${index}`,
            name: normalizeStatusName(item.name),
          }));

          const updatedTableArray = tableDataWithId.sort(
            (a: { name: string }, b: { name: string }) => {
              const aIndex = DESIRED_ORDER.indexOf(a.name);
              const bIndex = DESIRED_ORDER.indexOf(b.name);
              const aSort = aIndex !== -1 ? aIndex : 999;
              const bSort = bIndex !== -1 ? bIndex : 999;
              return aSort - bSort;
            }
          );

          setTableData(updatedTableArray);
        } else if (data?.MaintenancePerformance?.length === 0) {
          setWidgetLoader(false);
          setNoData(true);
          setTableData([]);
        } else if (data?.MaintenancePerformance?.error) {
          setWidgetLoader(false);
          setTableData([]);
          setNoData(true);
        }
      };
      setDate(new Date());
      updateState();
    }
  }, [data, isDrillDown, lastSelectedMainItem, generateChartData, runEffects]);

  const handleDrilldownWithIndex = (params: any) => {
    if (!isDrillDown && params?.data?.drillData && params?.data?.value !== 0) {
      setIsDrillDown(true);
      const selectedItemCount = params.data.count;
      const selectedItem = params.data;
      setLastSelectedMainItem(selectedItem);

      const drilldownChartOption = generateChartData(
        params?.data?.drillData,
        true,
        selectedItemCount,
        selectedItem
      );
      setChartOption(drilldownChartOption);
    }
  };

  const handleDrilldownBackWithIndex = async (_params: any) => {
    if (isDrillDown) {
      setIsDrillDown(false);
      setWidgetLoader(true);
      setLastSelectedMainItem(null);
    }
  };

  const handleDateFilter = async (filteredDate: any) => {
    setWidgetLoader(true);
    setStartDate(filteredDate?.startDate);
    setEndDate(filteredDate?.endDate);
    setIsDrillDown(false);
    setLastSelectedMainItem(null);
    handleSignalRPayload({
      startDate: new Date(filteredDate?.startDate).toISOString(),
      endDate: new Date(filteredDate?.endDate).toISOString(),
    });
  };

  return {
    tableInfo,
    chartOption,
    isDrillDown,
    noData,
    widgetLoader,
    dropdownOptions,
    date,
    startDate,
    endDate,
    customDatepickerId,
    handleDrilldownWithIndex,
    handleDrilldownBackWithIndex,
    handleDateFilter,
  };
};

export default MaintenancePerformanceHandler;