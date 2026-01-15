import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import i18n from "../../../../../core/i18n/i18n";
import {
  AssetDeatils,
  getAssetsRelationData,
  getAssetTimeLineData,
} from "./../../providers/AssetRegisterProviders";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { getformattedDateTime } from "../../../../../core/utilities/Misc";

const AssetDetailsHandler = () => {
  const { t } = useTranslation(["common", "assetregister"]);
  const Navigate = useNavigate();
  const location = useLocation();
  const [_data, _setData] = useState([]);
  const [id, setId] = useState<any>(0);
  const [showMore, setShowMore] = useState<boolean>(false);
  const [openChildAssets, setOpenChildAssets] = useState<boolean>(false);
  const [items, setItems] = useState<any>([]);
  const [ageingData, setageingData] = useState([]);
  const [liquidDetails, setLiquidDetails] = useState([]);
  const [show404Message, set404Message] = useState<any>(false);
  const [businessCriticalValue, setBusinessCriticalValue] = useState<
    boolean | null
  >(null);
  const [openPlannedTask, setOpenPlannedTask] = useState<boolean>(false);
  const [openAssetRelations, setOpenAssetRelations] = useState<boolean>(false);
  const [openTimelineTab, setOpenTimelinetab] = useState<boolean>(false);
  const [_openDataPoints, setOpenDataPoints] = useState<boolean>(false);
  const [timelineData, setTimelineData] = useState<any>([]);
  const [assetRelationData, setAssetRelationData] = useState<any>([]);
  const [liquidDetailsCount, setLiquidDetailsCount] = useState<number>(0);
  const [assetAgeingCount, setAssetAgeingCount] = useState<number>(0);
  const [_dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [noRelationsFound, setNoRelationsFound] = useState(false);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );
  const handleShowMore = () => {
    setShowMore(!showMore);
  };
  const defaultSite = useSelector((store: any) => store.appState);
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasAssetDetailsPermission = useMemo(() => {
    return {
      ViewRelation: permissions.assetDetail?.readRelations || false,
      View: permissions.assetDetail?.read || false,
    };
  }, [permissions]);
  useEffect(() => {
    const detectLocale = () => {
      return Intl.DateTimeFormat().resolvedOptions().locale;
    };
    const deriveDateFormat = (locale: string) => {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      const parts = formatter.formatToParts(new Date());
      const formatOrder = parts
        .map((part) => (part.type === "literal" ? part.value : part.type))
        .join("");
      return formatOrder
        .replace("day", "DD")
        .replace("month", "MM")
        .replace("year", "YYYY");
    };

    const userLocale = detectLocale();
    const userDateFormat = deriveDateFormat(userLocale);
    setDateFormat(userDateFormat);
  }, []);

  const getAssetDetails = (payload: any) => {
    AssetDeatils(payload).then((res: any) => {
      if (res && res.status === 200) {
        set404Message(false);
        if (res?.data) {
          setBusinessCriticalValue(res?.data?.businessCritical);
          setItems(res?.data);
          setLiquidDetails(res?.data?.liquidDetails);
          setLiquidDetailsCount(res?.data?.liquidDetails?.length);
          setAssetAgeingCount(res?.data?.assetAgeing?.length);
          setageingData(res?.data?.assetAgeing);
        }
      } else if (!res || res.status === 403){
        Navigate(`/${defaultSite?.defaultSite}/unauthorized`);
      }
      else {
        Navigate(`/${defaultSite?.defaultSite}/not-found`);
        show404Message(true);
      }
    });
  };

  const MAX_LENGTH = 100;
  const truncateText = (text: string, maxLength: number): string =>
    text.length > maxLength ? text.slice(0, maxLength) + "..." : text;

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("Assets", { ns: ["assetregister"] }),
            path: `/${defaultSite.defaultSite}/assets`,
            isActive: true,
          },
          {
            value: t("assetDetails", { ns: ["assetregister"] }),
            path: "#",
            isActive: false,
          },
          {
            value: truncateText(items[0]?.value || "", MAX_LENGTH),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, items]
  );

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const assetId = Number(searchParams.get("assetId"));
    setId(assetId);

    assetId && assetId !== 0 && getAssetDetails(assetId);
  }, [location]);

  const getAssetRelations = (payload: any) => {
    getAssetsRelationData(payload).then((res: any) => {
      if (res.status === 200) {
        if (res?.data) {
          if (
            res?.data.component.length === 0 &&
            res?.data.electrical.length === 0 &&
            res?.data.location.length === 0 &&
            res?.data.mechanical.length === 0
          ) {
            setNoRelationsFound(true);
          } else {
            setNoRelationsFound(false);
          }
          const data = convertToStepperData(res?.data);
          setAssetRelationData(data);
        }
      }
    });
  };

  const getAssetTimeline = (payload: any) => {
    setTimelineLoading(true);
    getAssetTimeLineData(payload).then((res: any) => {
      if (res && res.status === 200) {
        if (res?.data) {
          setTimelineData(res?.data);
          setTimelineLoading(false);
        }
      } else {
        setTimelineLoading(false);
        setTimelineData([]);
      }
    });
  };

  const convertToStepperData = (data: {
    [x: string]: any;
    location: any;
    electrical: any;
    siteName: any;
    assetName: any;
    component: any[];
  }) => {
    return [
      {
        title: "Location",
        type: "linear",
        items: data.location,
      },
      {
        title: "Electrical",
        type: "linear",
        items: data.electrical,
      },
      {
        title: "Mechanical",
        type: "linear",
        items: data.mechanical,
      },
      {
        title: "Component",
        type: "tree",
        treeData: {
          name: data.siteName,
          children: [
            {
              name: data.assetName,
              children: data?.component.map((item) => ({
                name: item,
              })),
            },
          ],
        },
      },
    ];
  };

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const assetId = Number(searchParams.get("assetId"));
    openAssetRelations === true && assetId && getAssetRelations(assetId);
  }, [openAssetRelations]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const assetId = Number(searchParams.get("assetId"));
    openTimelineTab === true && assetId && getAssetTimeline(assetId);
  }, [openTimelineTab]);

  const liquidColumns: any[] = [
    {
      field: "liquidName",
      headerName: t("liquidName", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "liquidValue",
      headerName: t("liquidValue", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "unit",
      headerName: t("unit", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "capacity",
      headerName: t("capacity", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
  ];

  const ageingColumns: any[] = [
    {
      field: "age",
      headerName: t("age", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "servicesOnTime",
      headerName: t("serviceOnTime", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "ppmCompleted",
      headerName: t("ppmCompleted", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "visual",
      headerName: t("visual", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "reactive",
      headerName: t("reactive", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "redundancy",
      headerName: t("redundancy", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "spares",
      headerName: t("spares", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "unitEfficiency",
      headerName: t("unitEfficiency", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
    {
      field: "aciScore",
      headerName: t("aciScore", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },
  ];
  const ageingColumnsInfo: any = {
    data: ageingData,
    columns: ageingColumns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 5,
    },
    checkBox: false,
    actions: true,
    search: false,
    filters: true,

    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  const liquidTableInfo: any = {
    data: liquidDetails,
    columns: liquidColumns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 5,
    },
    checkBox: false,
    actions: true,
    search: false,
    filters: true,

    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  const formatDate = (date: any, showTime?: boolean) => {
    return getformattedDateTime({
      date: date,
      showTime: showTime ?? false,
      defaultSite: defaultSite,
    });
  };

  return {
    id,
    breadcrumbs,
    items,
    showMore,
    liquidTableInfo,
    ageingColumnsInfo,
    show404Message,
    openChildAssets,
    openPlannedTask,
    currencySymbol,
    businessCriticalValue,
    liquidDetailsCount,
    assetAgeingCount,
    openAssetRelations,
    assetRelationData,
    noRelationsFound,
    timelineData,
    timelineLoading,
    defaultSite,
    formatDate,
    setOpenPlannedTask,
    setOpenChildAssets,
    handleShowMore,
    setOpenAssetRelations,
    setOpenTimelinetab,
    setOpenDataPoints,
    hasAssetDetailsPermission,
  };
};

export default AssetDetailsHandler;
