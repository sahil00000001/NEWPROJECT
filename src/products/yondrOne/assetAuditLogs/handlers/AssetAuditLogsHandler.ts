import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { IAuditLogData, IAuditLogListPayload, IAuditLogsTableInfo } from "../model/AssetAuditLogsInterface";
import {
  AssetAuditLogsList,
  AssetAuditLogsColumns,
  UpdateAssetAuditLogsColumns,
} from "../providers/AssetAuditLogsProvider";
import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";
import React from "react";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil"; 
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const AssetAuditLogsHandler = ({}: any) => {
  const defaultSite = useSelector((store: RootState) => store.appState);
  const { t } = useTranslation(["common", "assetAuditLogs"]);
  const { getFormattedDateTime } = useDateTimeUtil();

  const [items, setItems] = useState<IAuditLogData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [selectedColumn, setSelectedColumn] = useState<any>({});

  const [payload, setPayload] = useState<IAuditLogListPayload>({
    siteId: defaultSite?.currentSiteId,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "desc",
    sortColumn: "modifiedOn",
    searchQuery: "",
  });

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });

  const [sorting, setSorting] = useState<any>({
    sortOrder: "",
    sortColumn: "",
  });

  const handleColumn = (data: any) => {
    const columnPayload = {
      type: "AssetAuditLogs",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateAssetAuditLogsColumns(columnPayload, {
      showLoader: false,
      showToastOn404: false,
    }).then(() => setSelectedColumn(data));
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
        { value: t("administration", { ns: ["assetAuditLogs"] }), path: "#", isActive: false },
        { value: t("audits", { ns: ["assetAuditLogs"] }), path: "#", isActive: false },
        { value: t("assetAuditLogs", { ns: ["assetAuditLogs"] }), path: "/assets/audit-logs", isActive: false },
      ],
    },
  ],
  [t, i18n.language, defaultSite?.defaultSite]
);

  const columns: GridColDef[] = [
    {
      field: "assetId",
      headerName: t("assetId", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 210,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "assetName",
      headerName: t("assetName", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 290,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "fieldName",
      headerName: t("fieldName", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 290,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "oldValue",
      headerName: t("oldValue", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: false,
      width: 290,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "newValue",
      headerName: t("newValue", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: false,
      width: 290,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "modifiedBy",
      headerName: t("modifiedBy", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 290,
      filterable: false,
      disableColumnMenu: true,
    },
    {
  field: "modifiedOn",
  headerName: t("modifiedOn", { ns: ["assetAuditLogs"] }),
  headerClassName: "super-theme--header",
  sortable: true,
  width: 290,
  filterable: false,
  disableColumnMenu: true,
  renderCell: (params: GridRenderCellParams) => {
    if (params?.value) {
      const date = getFormattedDateTime({
        date: params.value,
        showTime: true,
        options: { hour12: false, second: "2-digit" },
      }) as string;
      
      return React.createElement(CustomTooltip, {
        value: date,
        children: date,
      });
    }
    return "";
  },
  },
    {
      field: "comments",
      headerName: t("comments", { ns: ["assetAuditLogs"] }),
      headerClassName: "super-theme--header",
      sortable: false,
      minWidth: 300,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
    },
  ];

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasAuditLogsPermission = React.useMemo(
    () => ({
      View: permissions?.assetAuditLogs?.read ?? false,
    }),
    [permissions]
  );

  useEffect(() => {
    if (defaultSite?.currentSiteId && defaultSite?.currentSiteId !== 0) {
      getAuditLogsList(payload);
      AssetAuditLogsColumns(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: true,
      }).then((res: any) => {
        if (res?.data) {
          setSelectedColumn(JSON.parse(res.data));
        }
      });
    }
  }, [defaultSite?.currentSiteId]);

  const getAuditLogsList = (payload: any) => {
    if (!defaultSite?.currentSiteId) return;

    const finalPayload = {
      ...payload,
      siteId: defaultSite?.currentSiteId,
    };

    AssetAuditLogsList(finalPayload)
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount);
        if (res?.data?.auditLogs) {
          setItems(res.data.auditLogs);
        } else {
          setItems([]);
          setTotalCount(0);
        }
      })
      .catch((err: any) => {
        console.error("Error fetching audit logs:", err?.message || err);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const handleTableChanges = (tableChanges: any, event: string, sortType?: string) => {
    if (event === "sort") {
      let sortOrder, sortColumn;
      if (tableChanges?.field) {
        sortOrder = tableChanges?.sort || "desc";
        sortColumn = tableChanges?.field;
      } else if (Array.isArray(tableChanges) && tableChanges.length > 0) {
        sortOrder = tableChanges[0]?.sort || sortType || "desc";
        sortColumn = tableChanges[0]?.field;
      } else {
        sortOrder = sortType || payload.sortOrder;
        sortColumn = payload.sortColumn;
      }
      setSorting({ sortOrder, sortColumn });
      const updatedPayload = { ...payload, sortOrder, sortColumn };
      setPayload(updatedPayload);
      getAuditLogsList(updatedPayload);
      return;
    }

    if (event === "pagination" && tableChanges?.pageSize) {
      const updatedPaginationPayload = {
        ...payload,
        pageNumber: tableChanges?.page + 1,
        pageSize: tableChanges?.pageSize,
      };
      setPayload(updatedPaginationPayload);
      setPaginationOptions((prev: any) => ({
        ...prev,
        currentPage: tableChanges?.page,
        pageSize: tableChanges?.pageSize,
      }));
      getAuditLogsList(updatedPaginationPayload);
      return;
    }

    if (event === "search") {
      const searchQuery =
        typeof tableChanges === "string" || tableChanges === ""
          ? tableChanges.trim()
          : payload?.searchQuery?.trim();
      const updatedSearchPayload = { ...payload, searchQuery, pageNumber: 1 };
      setPayload(updatedSearchPayload);
      getAuditLogsList(updatedSearchPayload);
      return;
    }
  };

  const auditLogsTableInfo: IAuditLogsTableInfo = {
    data: items,
    totalCount: totalCount,
    columns: columns,
    pagination: true,
    paginationOptions: paginationOptions,
    checkBox: false,
    actions: false,
    search: true,
    sort: true,
    sortOptions: sorting,
    tableType: "server",
    deleteAll: false,
    manageColumn: { selectedColumn: selectedColumn, updateColumns: handleColumn },
    columnVisibilityModel: selectedColumn,
  };

  return {
    auditLogsTableInfo,
    payload,
    paginationOptions,
    sorting,
    breadcrumbs,
    totalCount,
    hasAuditLogsPermission,
    selectedColumn,
    getAuditLogsList,
    handleTableChanges,
  };
};

export default AssetAuditLogsHandler;