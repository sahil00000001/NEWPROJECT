import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { VISIBLE_COLUMN } from "../constants/EndpointsConstant";
import i18n from "../../../../core/i18n/i18n";
import {
  IData,
  ITableInfo,
  PaginationState,
  IPaginationOptions,
  ITableManageColumn,
} from "../modal/EndpointsInterface";
import { GridColDef } from "@mui/x-data-grid";
import { ACTIONS, LIST_PAYLOAD } from "../constants/EndpointsConstant";
import { useSelector } from "react-redux";
import {
  UpdateEndpointsColumn,
  EndpointsColumn,
  EndpointsList,
} from "../providers/EndpointsProvider";
import { getformattedDateTime } from "../../../../core/utilities/Misc";
import React from "react";

const EndpointsHandler = () => {
  const { t } = useTranslation(["endpoints", "home"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const currentSiteId = useSelector(
    (store: any) => store.appState.currentSiteId
  );
  const [endpointsList, setEndpointsList] = useState<IData[]>([]);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const [paginationState, setPaginationState] = useState<PaginationState>({
    page: 0,
    pageSize: 50,
  });
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [sortState, setSortState] = useState<{
    field: string;
    direction: string;
  }>({
    field: "",
    direction: "asc",
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const updateInProgress = useRef(false);
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasEndpointPermission = React.useMemo(() => {
    return {
      Create: permissions.endpoint?.create,
      Delete: permissions.endpoint?.delete,
      Edit: permissions.endpoint?.edit,
      View: permissions.endpoints?.read,
    };
  }, [permissions]);
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "tagName",
        headerName: t("tagName", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 350,
      },
      {
        field: "source",
        headerName: t("source", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 100,
      },
      {
        field: "unit",
        headerName: t("unit", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 100,
      },
      {
        field: "description",
        headerName: t("description", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
      },
      {
        field: "location",
        headerName: t("location", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 100,
      },
      {
        field: "recordedAt",
        headerName: t("recordedAt", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
      },
      {
        field: "ingestedAt",
        headerName: t("ingestedAt", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
      },
      {
        field: "value",
        headerName: t("value", { ns: ["endpoints"] }),
        headerClassName: "super-theme--header",
        resizable: true,
        filterable: false,
        flex: 2,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
      },
    ],
    [t]
  );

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
            value: t("telemetry", { ns: ["endpoints"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("endpoints", { ns: ["endpoints"] }),
            path: "/administration/roles",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  const formatDate = (date: Date | string | null, showTime: boolean = true) => {
    return getformattedDateTime({
      date,
      showTime,
      defaultSite,
    });
  };

  const getEndpointsList = useCallback(
    async (
      page: number,
      pageSize: number,
      sortColumn?: string,
      sortOrder?: string,
      searchQuery?: string
    ) => {
      if (!defaultSite?.defaultSiteID) {
        return;
      }

      setIsLoading(true);
      const payload = {
        ...LIST_PAYLOAD,
        siteId: currentSiteId,
        pageNumber: page + 1,
        pageSize: pageSize,
        sortColumn: sortColumn || LIST_PAYLOAD.sortColumn,
        sortOrder: sortOrder || LIST_PAYLOAD.sortOrder,
        searchQuery: searchQuery || LIST_PAYLOAD.searchQuery,
      };

      try {
        const res = await EndpointsList(payload);

        if (res?.data?.endPoints?.length > 0) {
          const formattedEndpoints = res.data.endPoints.map(
            (endpoint: any, index: number) => {
              const formatted = {
                ...endpoint,
                unit: endpoint.unit || "",
                recordedAt: formatDate(endpoint.recordedAt),
                ingestedAt: formatDate(endpoint.ingestedAt),
                id: endpoint.id,
                fieldId: page * pageSize + index + 1,
              };

              return formatted;
            }
          );

          setEndpointsList(formattedEndpoints);
          setTotalCount(
            res?.data?.totalCount || res?.data?.endPoints?.length || 0
          );
        } else {
          setEndpointsList([]);
          setTotalCount(0);
        }
      } catch (error) {
        setEndpointsList([]);
        setTotalCount(0);
      } finally {
        setIsLoading(false);
      }
    },
    [defaultSite?.defaultSiteID]
  );

  const handleColumn = useCallback(
    (data: any) => {
      if (!defaultSite?.defaultSiteID || updateInProgress.current) return;

      if (JSON.stringify(selectedColumn) === JSON.stringify(data)) {
        return;
      }
      const hasEnabledColumn = Object.values(data).some(
        (value: any) => value === true
      );

      if (!hasEnabledColumn) {
        // If no columns are enabled, keep the last column enabled
        const keys = Object.keys(data);
        data[keys[keys.length - 1]] = true;
      }
      updateInProgress.current = true;

      const payload = {
        type: "Endpoints",
        siteName: defaultSite?.defaultSite,
        columnJson: JSON.stringify(data),
      };

      UpdateEndpointsColumn(payload, {
        showLoader: false,
        showToastOn404: false,
      })
        .then((_res: any) => {
          setSelectedColumn(data);
        })
        .catch((error) => {
          console.error("Error updating columns:", error);
        })
        .finally(() => {
          updateInProgress.current = false;
        });
    },
    [defaultSite?.defaultSite, selectedColumn]
  );

  const handleTableChanges = useCallback(
    async (data: any, type: string) => {
      switch (type) {
        case "pagination":
          const newPage =
            data.page !== undefined ? data.page : paginationState.page;
          const newPageSize =
            data.pageSize !== undefined
              ? data.pageSize
              : paginationState.pageSize;

          setPaginationState({
            page: newPage,
            pageSize: newPageSize,
          });
          break;

        case "sort":
          if (data.field && data.sort) {
            setSortState({
              field: data.field,
              direction: data.sort,
            });
            setPaginationState((prev) => ({ ...prev, page: 0 }));
          } else if (Array.isArray(data) && data.length === 0) {
            setSortState({
              field: "",
              direction: "asc",
            });
          }
          break;

        case "search":
          const searchTerm =
            typeof data === "string" ? data : data.searchTerm || "";
          setSearchQuery(searchTerm);
          setPaginationState((prev) => ({ ...prev, page: 0 }));
          break;

        default:
          break;
      }
    },
    [paginationState.page, paginationState.pageSize]
  );

  useEffect(() => {
    let isMounted = true;

    const fetchInitialData = async () => {
      if (!defaultSite?.defaultSiteID) return;

      try {
        const columnRes = await EndpointsColumn(defaultSite?.defaultSite, {
          showToastOn404: false,
          showLoader: false,
        });

        if (isMounted && columnRes?.data) {
          try {
            const parsedColumnPreference = JSON.parse(columnRes.data);

            let columnsEnabled = Object.keys(VISIBLE_COLUMN).reduce(
              (acc: any, name: any) => {
                let val = parsedColumnPreference?.[name];
                acc[name] = val !== false;
                return acc;
              },
              {}
            );

            // Ensure at least one column is always visible
            if (!Object.values(columnsEnabled).includes(true)) {
              var keys = Object.keys(columnsEnabled);
              columnsEnabled[keys[keys.length - 1]] = true;
            }

            setSelectedColumn(columnsEnabled);
          } catch (parseError) {
            setSelectedColumn(VISIBLE_COLUMN);
          }
        } else if (isMounted) {
          setSelectedColumn(VISIBLE_COLUMN);
        }
      } catch (error) {
        if (isMounted) {
          setSelectedColumn(VISIBLE_COLUMN);
        }
      }
    };

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, [defaultSite?.defaultSiteID]);

  useEffect(() => {
    if (defaultSite?.defaultSiteID) {
      getEndpointsList(
        paginationState.page,
        paginationState.pageSize,
        sortState.field,
        sortState.direction,
        searchQuery
      );
    }
  }, [
    defaultSite?.defaultSiteID,
    paginationState.page,
    paginationState.pageSize,
    sortState.field,
    sortState.direction,
    searchQuery,
  ]);

  const tableInfo: ITableInfo = useMemo(
    () => ({
      data: endpointsList,
      columns: columns,
      pagination: true,
      showLoader: isLoading,
      totalCount: totalCount,
      paginationOptions: {
        size: [10, 20, 50, 100],
        currentPage: paginationState.page,
        pageSize: paginationState.pageSize,
        onPageChange: (newPage: number) =>
          setPaginationState((prev: PaginationState) => ({
            ...prev,
            page: newPage,
          })),
        onPageSizeChange: (newPageSize: number) =>
          setPaginationState({ page: 0, pageSize: newPageSize }),
      } as IPaginationOptions,
      checkBox: false,
      actions: true,
      id: "id",
      actionsType: ACTIONS,
      search: true,
      filters: true,
      sort: true,
      tableType: "hybrid",
      export: false,
      deleteAll: false,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        selectedColumn: selectedColumn,
        updateColumns: handleColumn,
      } as ITableManageColumn,
      exportName: "Endpoints",
      sortModel: sortState.field
        ? [{ field: sortState.field, sort: sortState.direction }]
        : [],
      searchValue: searchQuery,
      sortOptions: {
        sortColumn: sortState.field,
        sortOrder: sortState.direction,
      },
    }),
    [
      endpointsList,
      columns,
      isLoading,
      totalCount,
      paginationState,
      selectedColumn,
      handleColumn,
      sortState,
      searchQuery,
    ]
  );

  const handleDetailsRedirection = (tag: string) => {
    const route = `/${defaultSite?.defaultSite}/telemetry/endpointrelations/endpoint-details?tag=${tag}`;
    window.open(route, "_blank");
  };

  return {
    breadcrumbs,
    tableInfo,
    handleTableChanges,
    endpointsList,
    getEndpointsList,
    hasEndpointPermission,
    handleDetailsRedirection,
  };
};

export default EndpointsHandler;
