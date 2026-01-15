import { useCallback, useEffect, useState } from "react";
import { AllTicketsList } from "./../../providers/AssetRegisterProviders";
import { ITableInfo, IData } from "./../../modal/AssetsInterface";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useConfig } from "../../../../../config/ConfigProvider";
import { getSiteTimeZone } from "../../../../../core/utilities/Misc";
// import { useLocation } from "react-router-dom";

const AllTicketsHandler = ({
  runEffects = true,
}: { runEffects?: boolean } = {}) => {
  const { config } = useConfig();

  const { t } = useTranslation(["common", "assetregister"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const siteTimeZone = getSiteTimeZone(defaultSite);
  const searchParams = new URLSearchParams(window.location.search);
  const assetId = Number(searchParams.get("assetId"));
  const [payload, setPayload] = useState<any>({
    siteId: defaultSite?.siteId || 1,
    pageNumber: 1,
    pageSize: 10,
    sortOrder: "desc",
    sortColumn: "ticketId",
    searchQuery: "",
  });

  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [allTicketsCount, setallTicketsCount] = useState<number>(0);
  const [paginationOptions, setPaginationOptions] = useState({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 10,
  });

  const [sorting, setSorting] = useState({
    sortOrder: "",
    sortColumn: "",
  });

  const columns: GridColDef[] = [
    {
      field: "title",
      headerName: t("Title", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 300,

      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "riskLevel",
      headerName: t("Risk Level", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 100,

      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "ticketType",
      headerName: t("ticketType", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 250,

      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "taskName",
      headerName: t("Task Name", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 300,

      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "creator",
      headerName: t("Creator", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 200,

      filterable: false,
      disableColumnMenu: true,
    },
  ];
  const [exportPayload, setExportPayload] = useState<any>({
    siteId: defaultSite?.siteId || 1,
    sortOrder: "",
    sortColumn: "",
    searchQuery: "",
  });

  const [assetsTableInfo, setAssetsTableInfo] = useState<ITableInfo>({
    data: items,
    columns: columns,
    pagination: true,
    checkBox: false,
    actions: false,
    actionsType: {
      edit: true,
      delete: true,
      view: false,
    },
    totalCount: totalCount,
    paginationOptions: paginationOptions,
    sortOptions: sorting,
    search: true,
    export: false,
    exportEndpoint: `assetDetails/planned-tasks/export-to-excel?assetId=${assetId}`, // Updated with assetId
    exportPayload: exportPayload,
    exportName: "PlannedTasks",
    noDataMessage: t("noData", { ns: ["common"] }),

    filters: false,
    sort: true,
    tableType: "server",
    deleteAll: false,
  });
  useEffect(() => {
    const newExportPayload = {
      siteId: defaultSite?.siteId || 1,
      pageNumber: 1,
      pageSize: 0,
      sortOrder: payload.sortOrder,
      sortColumn: payload.sortColumn,
      searchQuery: payload.searchQuery,
    };

    setExportPayload(newExportPayload);

    setAssetsTableInfo((prev) => ({
      ...prev,
      exportPayload: newExportPayload,
    }));
  }, [
    payload.sortOrder,
    payload.sortColumn,
    payload.searchQuery,
    defaultSite?.siteId,
  ]);

  useEffect(() => {
    setAssetsTableInfo((prev) => ({
      ...prev,
      export: false,
    }));
  }, [items]);
  useEffect(() => {
    setAssetsTableInfo((prev) => ({
      ...prev,
      paginationOptions: paginationOptions,
    }));
  }, [paginationOptions]);

  useEffect(() => {
    setAssetsTableInfo((prev) => ({
      ...prev,
      exportEndpoint: `assetDetails/planned-tasks/export-to-excel?assetId=${assetId}`,
    }));
  }, [assetId]);

  const getAssetsList = useCallback(async (fetchPayload: any) => {
    try {
      const res = await AllTicketsList(fetchPayload);

      if (!res?.data) {
        setItems([]);
        setTotalCount(0);
        setallTicketsCount(0);
        setAssetsTableInfo((prev) => ({
          ...prev,
          data: [],
          totalCount: 0,
        }));
        return;
      }

      // Get totalCount from API response
      const totalCount = res?.data?.totalCount || 0;
      setTotalCount(totalCount);
      setallTicketsCount(totalCount);

      if (res?.data?.assetDetailTickets?.length > 0) {
        const tasksWithId = res?.data.assetDetailTickets?.map(
          (task: any, index: number) => ({
            ...task,
            id: task?.ticketId || index,
            fieldId: index + 1,
          })
        );

        setItems(tasksWithId);
        setAssetsTableInfo((prev) => ({
          ...prev,
          data: tasksWithId,
          totalCount, // Use totalCount from API
        }));
      } else {
        setItems([]);
        setAssetsTableInfo((prev) => ({
          ...prev,
          data: [],
          totalCount: 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching planned tasks:", error);
      setItems([]);
      setTotalCount(0);
      setallTicketsCount(0);
      setAssetsTableInfo((prev) => ({
        ...prev,
        data: [],
        totalCount: 0,
      }));
    }
  }, []);
  const handleTableChanges = (tableChanges: any, event: string) => {
    if (event === "sort") {
      const sortOrder = tableChanges?.field
        ? tableChanges?.sort || "asc"
        : payload?.sortOrder;
      const sortColumn = tableChanges?.field || payload?.sortColumn;

      setSorting((prev: any) => ({
        ...prev,
        sortOrder,
        sortColumn,
      }));

      setPayload((prev: any) => ({
        ...prev,
        sortOrder,
        sortColumn,
      }));

      const payloadData = {
        pageNumber: 1,
        pageSize: payload.pageSize,
        sortOrder,
        sortColumn,
        searchQuery: payload?.searchQuery?.trim() || "",
        assetId: assetId,
      };
      getAssetsList(payloadData);
      return;
    }

    if (event === "pagination") {
      const newPageNumber = tableChanges?.page + 1;
      const newPageSize = tableChanges?.pageSize || payload.pageSize;

      const newPaginationOptions = {
        ...paginationOptions,
        currentPage: tableChanges?.page,
        pageSize: newPageSize,
      };

      const newPayload = {
        ...payload,
        pageNumber: newPageNumber,
        pageSize: newPageSize,
      };

      setPayload(newPayload);
      setPaginationOptions(newPaginationOptions);

      const payloadData = {
        pageNumber: newPageNumber,
        pageSize: newPageSize,
        sortOrder: payload.sortOrder,
        sortColumn: payload.sortColumn,
        searchQuery: payload?.searchQuery?.trim() || "",
        assetId: assetId,
      };
      getAssetsList(payloadData);
      return;
    }

    if (event === "search") {
      setPayload((prev: any) => ({
        ...prev,
        searchQuery:
          typeof tableChanges === "string" ? tableChanges?.trim() : "",
        pageNumber: 1,
      }));

      const payloadData = {
        pageNumber: 1,
        pageSize: payload.pageSize,
        sortOrder: payload.sortOrder,
        sortColumn: payload.sortColumn,
        searchQuery:
          typeof tableChanges === "string" ? tableChanges?.trim() : "",
        assetId: assetId,
      };
      getAssetsList(payloadData);
      return;
    }
  };

  useEffect(() => {
    if (!runEffects) return;

    const initialPayload = {
      pageNumber: 1,
      pageSize: 10,
      sortOrder: "desc",
      sortColumn: "",
      searchQuery: "",
      assetId: assetId,
    };
    if (assetId) {
      getAssetsList(initialPayload);
    }
  }, [defaultSite?.siteId, getAssetsList, assetId, runEffects]);
  const handleTicketDetails = (row: any) => {

    const urlTemplate = config.ticketURL;
    const ticketURL = urlTemplate.replace(
      "{defaultsite}",
      defaultSite?.defaultSite
    );
    window.open(
      `${ row?.isV2Ticket ? config.ticketURLV1 : ticketURL   }/${row?.ticketId}?siteName=${defaultSite?.defaultSite}`,
      "_blank"
    );
  };

  return {
    items,
    assetsTableInfo,
    totalCount,
    payload,
    paginationOptions,
    sorting,
    allTicketsCount,
    defaultSite,
    siteTimeZone,
    handleTableChanges,
    handleTicketDetails,
  };
};

export default AllTicketsHandler;
