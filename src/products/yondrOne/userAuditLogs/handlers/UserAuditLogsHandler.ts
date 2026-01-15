import React, { useEffect, useMemo, useState } from "react";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  UserAuditLogsList,
  UpdateUserAuditColumn,
  UserAuditColumn,
} from "../providers/UserAuditLogsProviders";
import {
  ITableInfo,
  IUserAuditLog,
  IUserAuditLogsPayload,
} from "../modal/UserAuditLogsInterface";
import i18n from "../../../../core/i18n/i18n";
import { ERROR, VISIBLE_COLUMN } from "../constants/UserAuditLogsConstants";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";

import { getColumnPreferences } from "../../../../core/utilities/Misc";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";
import { formatDateTime, getSiteTimeZone } from "../../../../core/utilities/localizationUtils";

const UserAuditLogsHandler = () => {
  const { t } = useTranslation(["common", "home", "usersAudit"]);

  const defaultSite = useSelector((store: any) => store.appState);
  const permissions = useSelector((state: any) => state.appState.permissions);
  
  const [items, setItems] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [selectedColumn, setSelectedColumn] = useState<object>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const [payload, setPayload] = useState<IUserAuditLogsPayload>({
    siteId: 0,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "DESC",
    sortColumn: "ModifiedOn",
    searchQuery: "",
    userId: null,
  });

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });

 const [sorting, setSorting] = useState<any>([
  { field: "modifiedOn",
     sort: "desc" } 
]);
const hasUserAuditPermission = React.useMemo(() => {
  return {
    View: permissions?.userAuditLogs?.read ?? false, 
  };
}, [permissions]);

  const abortControllerRef = React.useRef<AbortController | null>(null);


  useEffect(() => {
    if (currentSiteId !== 0) {
      setPayload((prev) => ({
        ...prev,
        siteId: currentSiteId,
      }));
    }
  }, [currentSiteId]);

  useEffect(() => {
    if (currentSiteId !== 0) {
      getColumns();
    }
  }, [currentSiteId]);


useEffect(() => {
  if (payload.siteId !== 0 && !isLoading) {
    getUserAuditLogsList(payload);
  }
}, [
  payload.siteId,
  payload.pageNumber,
  payload.pageSize,
  payload.sortOrder,
  payload.sortColumn,
  payload.searchQuery,
])

  useEffect(() => {
    setUserAuditLogsTableInfo((prev: any) => ({
      ...prev,
      columns: columns,
    }));
  }, [t, i18n, defaultSite]);

  useEffect(() => {
    setUserAuditLogsTableInfo((prev: any) => ({
      ...prev,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        ...prev.manageColumn,
        selectedColumn: selectedColumn,
      },
    }));
  }, [selectedColumn]);


const getColumns = async () => {
  const currentSiteName = defaultSite?.defaultSite;
  

    try {
      const res = await UserAuditColumn(currentSiteName, {
        showToastOn404: false,
      });

      if (res?.data) {
        const parsedColumns = JSON.parse(res.data);
        const columns = getColumnPreferences(VISIBLE_COLUMN, parsedColumns);

        setSelectedColumn(columns.columnsEnabled);
        setUserAuditLogsTableInfo((prev: any) => ({
          ...prev,
          columnVisibilityModel: columns.columnsEnabled,
        }));

        if (!columns.isSame) {
          await handleUserAuditColumn(columns.columnsEnabled);
        }
      } else {
        setSelectedColumn(VISIBLE_COLUMN);
        setUserAuditLogsTableInfo((prev: any) => ({
          ...prev,
          columnVisibilityModel: VISIBLE_COLUMN,
        }));
      }
    } catch (err) {
      console.error("Error fetching columns:", err);
      setSelectedColumn(VISIBLE_COLUMN);
      setUserAuditLogsTableInfo((prev: any) => ({
        ...prev,
        columnVisibilityModel: VISIBLE_COLUMN,
      }));
    }
  };

  const handleUserAuditColumn = async (data: any) => {
    const previousColumnState = { ...selectedColumn };
   
  const currentSiteName = defaultSite?.defaultSite;

    const payload = {
      type: "UserAuditLogs",
      siteName: currentSiteName,
      columnJson: JSON.stringify(data),
    };

    try {
      const res = await UpdateUserAuditColumn(payload, {
        showLoader: false,
        showToastOn404: false,
      });

      if (res?.status === 200 || res?.status === 201 || res?.status === 204) {
        setSelectedColumn(data);
        setUserAuditLogsTableInfo((prev) => ({
          ...prev,
          columnVisibilityModel: data,
        }));
        return true;
      } else {
        console.error("Failed to save column preferences");
        showToast(t("wrong", { ns: ["common"] }), ERROR);
        setSelectedColumn(previousColumnState);
        return false;
      }
    } catch (err) {
      console.error("Error saving column preferences:", err);
      showToast(t("wrong", { ns: ["common"] }), ERROR);
      setSelectedColumn(previousColumnState);
      return false;
    }
  };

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
            value: t("Administration", { ns: ["usersAudit"] }),
            path: "#",
            isActive: false,
          },
            {
          value: t("audits", { ns: ["usersAudit"] }), 
          path: "#",
          isActive: false,
        },
          {
            value: t("userAuditLogs", { ns: ["usersAudit"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite]
  );

  const columns: GridColDef[] = [
    {
      field: "userId",
      headerName: t("userID", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 120,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "userEmail",
      headerName: t("userEmail", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 250,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        return React.createElement(CustomTooltip, {
          value: params.value || "",
          children: params.value || "",
        });
      },
    },
    {
      field: "fieldName",
      headerName: t("fieldName", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "oldValue",
      headerName: t("oldValue", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        return React.createElement(CustomTooltip, {
          value: params.value || "-",
          children: params.value || "-",
        });
      },
    },
    {
      field: "newValue",
      headerName: t("newValue", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        return React.createElement(CustomTooltip, {
          value: params.value || "-",
          children: params.value || "-",
        });
      },
    },
    {
      field: "modifiedBy",
      headerName: t("modifiedBy", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        return React.createElement(CustomTooltip, {
          value: params.value || "",
          children: params.value || "",
        });
      },
    },
{
  field: "modifiedOn",
  headerName: t("modifiedOn", { ns: ["usersAudit"] }),
  headerClassName: "super-theme--header",
  width: 200,
  sortable: true,
  filterable: true,
  disableColumnMenu: false,
  renderCell: (params: GridRenderCellParams) => {
    if (params?.value) {
    const siteTimeZone = getSiteTimeZone(defaultSite);
      const date = formatDateTime(params.value, true, siteTimeZone, { hour12: false, second: "2-digit" });
      return React.createElement(CustomTooltip, {
        value: date,
        children: date,
      });
    } else {
      return "";
    }
  },
},
    {
      field: "comments",
      headerName: t("comments", { ns: ["usersAudit"] }),
      headerClassName: "super-theme--header",
      width: 250,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        return React.createElement(CustomTooltip, {
          value: params.value || "",
          children: params.value || "",
        });
      },
    },
  ];

  const actions = {
    edit: false,
    delete: false,
    view: false,
    add: false,
  };

  const [userAuditLogsTableInfo, setUserAuditLogsTableInfo] =
    useState<ITableInfo>({
      data: items,
      totalCount: 0,
      columns: columns,
      pagination: true,
      paginationOptions: {
        size: [10, 20, 50, 100],
        currentPage: 0,
        pageSize: 50,
      },
      checkBox: false,
      actions: false,
      actionsType: actions,
      search: true,
      filters: false,
      sort: true,
      sortOptions: {
        sortOrder: "DESC",
        sortColumn: "ModifiedOn",
      },
      tableType: "server",
      export: false,
      deleteAll: false,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        selectedColumn: selectedColumn,
        updateColumns: handleUserAuditColumn,
      },
    });

const getUserAuditLogsList = (payload: IUserAuditLogsPayload) => {
  if (!payload.siteId || payload.siteId === 0 || isLoading) return;


  setIsLoading(true);

  if (abortControllerRef.current) {
    abortControllerRef.current.abort();
  }
  abortControllerRef.current = new AbortController();

  UserAuditLogsList(payload, {
    signal: abortControllerRef.current.signal,
  })
    .then((res: any) => {
      setTotalCount(res?.data?.totalCount || 0);

      if (res?.data?.auditLogs) {
        const logsWithId = res.data.auditLogs.map(
          (log: IUserAuditLog, index: number) => {
            return {
              ...log,
              id: log.auditId,
              fieldId: index + 1,
            };
          }
        );

        setUserAuditLogsTableInfo((prev: any) => ({
          ...prev,
          data: logsWithId,
        }));
        setItems(logsWithId);
      } else {
        setUserAuditLogsTableInfo((prev: any) => ({
          ...prev,
          data: [],
        }));
        setItems([]);
        setTotalCount(0);
      }
    })
    .catch((err: any) => {
      if (err.name !== "AbortError") {
        console.error("Error fetching user audit logs:", err?.message || err);
      }
    })
    .finally(() => {
      setIsLoading(false);
    });
};

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

const handleTableChanges = (tableChanges: any, event: string) => {
  const fieldMapping: Record<string, string> = {
    userId: "UserId",
    userEmail: "UserEmail",
    fieldName: "FieldName",
    oldValue: "OldValue",
    newValue: "NewValue",
    modifiedBy: "ModifiedBy",
    modifiedOn: "ModifiedOn",
    comments: "Comments",
  };

  if (event === "sort") {
    const sortOrder = tableChanges?.sort 
      ? tableChanges.sort.toUpperCase() 
      : "DESC";
    const sortColumn = tableChanges?.field || "modifiedOn";
    const mappedColumn = fieldMapping[sortColumn] || "ModifiedOn";

    // Update table sorting state 
    setSorting([{ field: sortColumn, sort: tableChanges?.sort || "desc" }]);

    // Update API payload 
    setPayload((prev: any) => ({
      ...prev,
      sortOrder: sortOrder,
      sortColumn: mappedColumn,
      pageNumber: 1,
    }));

    setPaginationOptions((prev: any) => ({
      ...prev,
      currentPage: 0,
    }));
  }

  if (event === "pagination") {
    setPayload((prev: any) => {
      const newPayload = {
        ...prev,
        pageNumber: tableChanges?.page + 1,
        pageSize: tableChanges?.pageSize,
       
        sortOrder: prev.sortOrder || "DESC",
        sortColumn: prev.sortColumn || "ModifiedOn",
      };
      return newPayload;
    });
    
    setPaginationOptions((prev: any) => ({
      ...prev,
      currentPage: tableChanges?.page,
      pageSize: tableChanges?.pageSize,
    }));
  }

  if (event === "search") {
    
    setPayload((prev: any) => ({
      ...prev,
      searchQuery: typeof tableChanges === "string" ? tableChanges.trim() : "",
      pageNumber: 1,
      sortOrder: prev.sortOrder || "DESC",
      sortColumn: prev.sortColumn || "ModifiedOn",
    }));
    
    setPaginationOptions((prev: any) => ({
      ...prev,
      currentPage: 0,
    }));
  }
};
  return {
    items,
    breadcrumbs,
    userAuditLogsTableInfo,
    totalCount,
    payload,
    paginationOptions,
    selectedColumn,
    sorting,
    hasUserAuditPermission,
    handleTableChanges,
  };
};

export default UserAuditLogsHandler;