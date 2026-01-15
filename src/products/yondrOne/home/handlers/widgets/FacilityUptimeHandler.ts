import { useEffect, useState } from "react";
import { FacilityData } from "../../model/HomeInterface";
import { useTranslation } from "react-i18next";
import { RootState } from "../../../../../store/Store";
import { useSelector } from "react-redux";

const FacilityUptimeHandler = () => {
  const [facilityData, setFacilityData] = useState<FacilityData[]>([]);
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);
  const [date, setDate] = useState(new Date());
  const { t } = useTranslation(["common", "widgets"]);
  const data: any = useSelector(
    (store: RootState) => store.homeState.OperationalWidgetData
  );
  useEffect(() => {
    if (data?.facilityUptime === undefined) {
      setWidgetLoader(true);
      setNoData(false);
    } else if (data?.facilityUptime === null) {
      setWidgetLoader(false);
      setNoData(true);
    } else {
      setWidgetLoader(false);
      setNoData(false);
      generateTableWidgets(data?.facilityUptime);
    }
  }, [data]);

  const generateTableWidgets = (res: any) => {
    setDate(new Date());
    const data: FacilityData[] = [
      {
        id: 1,
        type: "Power",

        value: res?.power,
        status: res?.powerValue,
        color: res?.powerColor,
        rUnixTimeAt: res?.rUnixTimeAt,
      },
      {
        id: 2,
        type: "Humidity",

        value: res?.humidity,
        status: res?.humidityValue,
        color: res?.humidityColor,
        rUnixTimeAt: res?.rUnixTimeAt,
      },
      {
        id: 3,
        type: "Temperature",

        value: res?.temperature,
        status: res?.temperatureValue.toUpperCase(),
        color: res?.temperatureColor,
        rUnixTimeAt: res?.rUnixTimeAt,
      },
    ];
    setFacilityData(data);
  };

  const columns: any[] = [
    {
      field: "type",
      headerName: t("parameter", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      resizable: false,
      disableColumnMenu: true,
    },

    {
      field: "status",
      headerName: t("status", { ns: ["widgets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      resizable: false,
      disableColumnMenu: true,
      cellClassName: (params: any) => {
        switch (params.value) {
          case "OK":
            return "custom-green";
          case "CONCERN":
            return "custom-yellow";
          case "FAIL":
            return "custom-red";
          default:
            return "";
        }
      },
      renderCell: (params: any) => {
        return params?.value;
      },
    },
  ];

  const tableInfo: any = {
    data: facilityData,
    columns: columns,
    pagination: false,
    paginationOptions: {
      currentPage: 0,
      pageSize: 100,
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

  return {
    facilityData,
    tableInfo,
    noData,
    widgetLoader,
    date,
    generateTableWidgets,
  };
};

export default FacilityUptimeHandler;
