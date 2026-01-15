import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import useDateTimeUtil from "../../../../../core/utilities/dateTimeUtil";

const TelemetryHandler = () => {
  const [tableData, setTableData] = useState([]);
  const [chartOption, _setChartOption] = useState([]);
  const [isDrillDown, _setIsDrillDown] = useState(false);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const sitesData = useSelector((store: any) => store.appState);

  const { t } = useTranslation(["common", "widgets"]);

  const data: any = useSelector(
    (store: RootState) => store.homeState.OperationalWidgetData
  );
  const { getFormattedDateTime } = useDateTimeUtil();

  useEffect(() => {
    if (data?.telemetry === undefined) {
      setWidgetLoader(true);
      setNoData(false);
    } else if (data?.telemetry?.length === 0) {
      setWidgetLoader(false);
      setNoData(true);
    } else {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.telemetry);
    }
  }, [data]);

  const columns: any[] = [
    {
      field: "process",
      headerName: t("services", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
    },
    {
      field: "lastCompletedTime",
      headerName: t("lastUpdatedTimeLabel", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 3,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => {
        if (params?.value === null) {
          return null;
        }
        return String(getFormattedDateTime({
          date: params?.value,
          showTime: true
        }))!;
      },
    },
    {
      field: "operationalStatus",
      headerName: t("status", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      cellClassName: (params: any) => {
        switch (params.value) {
          case true:
            return "custom-green";
          case false:
            return "custom-red";
          default:
            return "";
        }
      },
      renderCell: (params: any) => {
        return params.value === true ? "OK" : "FAILED";
      },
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
    const table = res?.map((item: any, index: number) => {
      return {
        ...item,
        id: index + 1,
        lastCompletedTime: new Date(item.lastCompletedTime + "Z").toISOString(),
      };
    });
    setTableData(table);
  };

  return {
    tableInfo,
    chartOption,
    isDrillDown,
    noData,
    widgetLoader,
    date,
    generateTableWidgets,
    tableData,
    sitesData,
  };
};

export default TelemetryHandler;
