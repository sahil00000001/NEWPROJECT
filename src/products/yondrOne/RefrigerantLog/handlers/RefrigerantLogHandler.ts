import React, { useEffect, useMemo, useState, useRef } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  RefrigerantLogList,
  UpdateRefrigerantLogColumn,
  RefrigerantLogColumn,
  DeleteRefrigerantLog,
  GetRefrigerantLogDropdowns,
  GetRefrigerantLogAssets,
  GetRefrigerantLogUsers,
  getAdvanceFilter,
  SaveAdvanceFilter,
} from "../providers/RefrigerantLogProviders";
import {
  ITableInfo,
  IRefrigerantLogData,
} from "../modal/RefrigerantLogInterface";
import i18n from "../../../../core/i18n/i18n";
import {
  ERROR,
  SUCCESS,
  API_EXPORT_TO_EXCEL,
  ADVANCED_FILTER_REFRIGERANT_LOG,
} from "../constants/RefrigerantLogConstants";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";
import { getformattedDateTime } from "../../../../core/utilities/Misc";

const RefrigerantLogHandler = () => {
  const { t } = useTranslation(["common", "refrigerantlog"]);
  const defaultSite = useSelector((store: RootState) => store.appState);
  const permissions = useSelector((state: RootState) => state.appState.permissions);

  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const hasRefrigerantLogPermission = React.useMemo(() => {
    return {
      Create: permissions.refrigerantLog?.create ?? false,
      Delete: permissions.refrigerantLog?.delete ?? false,
      Edit: permissions.refrigerantLog?.edit ?? false,
      Export: permissions.refrigerantLog?.export ?? false,
      View: permissions.refrigerantLog?.read ?? false,
    };
  }, [permissions]);
  const hasShownToast = useRef(false);

  useEffect(() => {
    if (!hasRefrigerantLogPermission.View && !hasShownToast.current) {
      hasShownToast.current = true;
      showToast(
        t("unauthorizedAccess", {ns: ["common"],}),ERROR);
    }
  }, [hasRefrigerantLogPermission.View]);

  const [items, setItems] = useState<IRefrigerantLogData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [initialRow, setInitialRow] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [selectedRowForEdit, setSelectedRowForEdit] = useState<any>(null);
  const [selectedColumn, setSelectedColumn] = useState<object>({});
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [advancedFilterValues, setAdvancedFilterValues] = useState(
    ADVANCED_FILTER_REFRIGERANT_LOG
  );

  const [advancedFilterOptions, setAdvancedFilterOptions] = useState<any>({
    assets: [],
    refrigerantTypes: [],
    users: [],
  });

  const formatDateTime = (date: string | Date | null | undefined) => {
    if (!date) return "";
    return getformattedDateTime({ date, showTime: true, defaultSite });
  };

  const [payload, setPayload] = useState<any>({
    siteId: currentSiteId,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "desc",
    sortColumn: "loggedOn",
    searchQuery: "",
  });

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });

  const [sorting, setSorting] = useState<any>({
    sortOrder: "desc",
    sortColumn: "loggedOn",
  });

  const abortControllerRef = React.useRef<AbortController | null>(null);

//Trandformation function

const transformAdvancedFiltersToPayload = (filters: any) => {
  const transformed: any = {
    assetIds: null,              
    refrigerantTypeIds: null,   
    loggedBy: null,               
  };

  // Convert array [1,2,3] to "1,2,3"
  if (filters.assetId?.length > 0) {
    const assetIds = filters.assetId
      .map((item: any) => (typeof item === "object" ? item.id || item.assetId : item))
      .join(",");
    transformed.assetIds = assetIds;  
  }

  // Convert array [1,2,3] to "1,2,3"
  if (filters.refrigerantTypeId?.length > 0) {
    const typeIds = filters.refrigerantTypeId
      .map((item: any) => (typeof item === "object" ? item.id : item))
      .join(",");
    transformed.refrigerantTypeIds = typeIds;  // ✅ camelCase
  }

  // Convert array to "email1,email2,email3"
  if (filters.loggedBy?.length > 0) {
    const loggedBy = filters.loggedBy
      .map((item: any) => {
        if (typeof item === "object" && item.email) return item.email;
        if (typeof item === "object" && item.name) return item.name;
        if (typeof item === "number" || !isNaN(item)) {
          const user = advancedFilterOptions.users.find(
            (u: any) => u.id === Number(item)
          );
          return user ? user.email : null;
        }
        return item;
      })
      .filter((val: any) => val !== null && val !== undefined && val !== "")
      .join(",");

    if (loggedBy) {
      transformed.loggedBy = loggedBy; 
    }
  }

  // Date range formatting
  const formatDate = (date: any) => {
    if (!date) return null;

    try {
      const dateObj = date instanceof Date ? date : new Date(date);
      if (isNaN(dateObj.getTime())) return null;

      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    } catch (error) {
      return null;
    }
  };

  const loggedOnStart = formatDate(filters.loggedOn?.start);
  const loggedOnEnd = formatDate(filters.loggedOn?.end);

  if (loggedOnStart || loggedOnEnd) {
    transformed.loggedOn = {};  
    if (loggedOnStart) transformed.loggedOn.start = loggedOnStart;
    if (loggedOnEnd) transformed.loggedOn.end = loggedOnEnd;     
  }

  return transformed;
};
  
  const exportPayload = useMemo(() => {
    const transformedFilters = transformAdvancedFiltersToPayload(advancedFilterValues);

    return {
      siteId: currentSiteId || 0,
      pageNumber: 1,
      pageSize: 0,
      sortOrder: payload.sortOrder,
      sortColumn: payload.sortColumn,
      searchQuery: payload.searchQuery,
      advancedFilterDto: transformedFilters,
    };
  }, [
    currentSiteId,
    payload.sortOrder,
    payload.sortColumn,
    payload.searchQuery,
    advancedFilterValues,
  ]);

  const columns: GridColDef[] = [
    {
      field: "assetName",
      headerName: t("assetName", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 250,
    },
    {
      field: "refrigerantType",
      headerName: t("refrigerantType", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 200,
    },
    {
      field: "designPressureHigh",
      headerName: t("designPressureHigh", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 220,
    },
    {
      field: "designPressureLow",
      headerName: t("designPressureLow", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 220,
    },
    {
      field: "circuit1",
      headerName: t("circuit1", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "circuit2",
      headerName: t("circuit2", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "chargeTotal",
      headerName: t("chargeTotal", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "loggedBy",
      headerName: t("loggedBy", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 180,
    },
    {
      field: "loggedOn",
      headerName: t("loggedOn", { ns: ["refrigerantlog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 180,
      renderCell: (params: any) => formatDateTime(params?.value),
    },
  ];

  const actions = {
    edit: hasRefrigerantLogPermission.Edit,
    delete: hasRefrigerantLogPermission.Delete,
    view: false,
    add: false,
  };

  const dialogContent = useMemo(
    () => ({
      title: t("deleteTitle", { ns: ["common"] }),
      content: t("deleteContent", { ns: ["common"] }),
      cancel: t("deleteCancel", { ns: ["common"] }),
      ok: t("deleteOk", { ns: ["common"] }),
    }),
    [t]
  );

  const isAdvancedFilterActive = useMemo(() => {
    return Object.values(advancedFilterValues).some((val: any) => {
      if (Array.isArray(val)) return val.length > 0;
      if (val && typeof val === "object") {
        return Object.values(val).some((v) => v !== null);
      }
      return val !== null && val !== "";
    });
  }, [advancedFilterValues]);

  const refrigerantLogTableInfo: ITableInfo = {
    data: items,
    totalCount: totalCount,
    columns: columns,
    pagination: true,
    paginationOptions: paginationOptions,
    checkBox: false,
    actions:
      hasRefrigerantLogPermission.Edit || hasRefrigerantLogPermission.Delete,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    sortOptions: sorting,
    tableType: "server",
    export: hasRefrigerantLogPermission.Export,
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: exportPayload,
    exportName: "RefrigerantLog",
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: (newColumns: any) => handleRefrigerantLogColumn(newColumns),
    },
    manageAdvancedFilter: {
      advancedFilter: true,
      handleOpen: () => setFilterDrawerOpen(true),
      handleFilterDrawer: () => setFilterDrawerOpen(true),
      isActive: isAdvancedFilterActive,
    },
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
            value: t("Assets", { ns: ["refrigerantlog"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("RefrigerantLog", { ns: ["refrigerantlog"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  const getColumns = async () => {
    const currentSiteName =
      localStorage.getItem("siteName") || defaultSite?.defaultSite;

    try {
      const res = await RefrigerantLogColumn(currentSiteName, {
        showToastOn404: false,
        showLoader: false,
      });

      if (res?.data) {
        const parsedColumns = JSON.parse(res.data);
        setSelectedColumn(parsedColumns);
      }
    } catch (err) {
      // Error handled silently
    }
  };

  async function handleRefrigerantLogColumn(data: any) {
    const currentSiteName =
      localStorage.getItem("siteName") || defaultSite?.defaultSite;

    const { actions, ...columnsToSave } = data;

    const payloadData = {
      type: "RefrigerantLog",
      siteName: currentSiteName,
      columnJson: JSON.stringify(columnsToSave),
    };

    UpdateRefrigerantLogColumn(payloadData, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  }

  const getRefrigerantLogList = (payloadData: any, filters?: any) => {
    if (!currentSiteId) return;
    if (!hasRefrigerantLogPermission.View) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const transformedFilters = filters
      ? transformAdvancedFiltersToPayload(filters)
      : {
          AssetIds: null,
          RefrigerantTypeIds: null,
          LoggedBy: null,
          LoggedOn: null,
        };

    const finalPayload = {
      siteId: currentSiteId,
      pageNumber: payloadData.pageNumber,
      pageSize: payloadData.pageSize,
      sortOrder: payloadData.sortOrder,
      sortColumn: payloadData.sortColumn,
      searchQuery: payloadData.searchQuery,
      advancedFilterDto: transformedFilters,
    };

    RefrigerantLogList(finalPayload, {
      signal: abortControllerRef.current.signal,
    })
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount || 0);

        if (res?.data?.refrigerantLog) {
          const logsWithId = res.data.refrigerantLog.map(
            (log: IRefrigerantLogData, index: number) => {
              return {
                ...log,
                id: log.id || index + 1,
                fieldId: index + 1,
              };
            }
          );

          setItems(logsWithId);
        } else {
          setItems([]);
          setTotalCount(0);
        }
      })
      .catch((err: any) => {
        if (err.name !== "AbortError") {
          // Error handled silently
        }
      });
  };

  const handleEdit = (row: IRefrigerantLogData) => {
    setSelectedRowForEdit(row);
    setInitialRow(row?.id);
    row?.id && setDrawerOpen(true);
  };

  const handleAdd = (expand: boolean) => () => {
    setDrawerOpen(expand);
    setInitialRow(0);
    setSelectedRowForEdit(null);
  };

  const handleDelete = (row: IRefrigerantLogData) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  };

  const handleRefrigerantLogDelete = async () => {
    setDisabled(true);
    setConfirmationOpen(false);

    try {
      const response = await DeleteRefrigerantLog(selectedRow?.id, {
        showLoader: true,
      });

      if (response?.status === 204 || response?.status === 200) {
        showToast(
          t("refrigerantLogDeleted", { ns: ["refrigerantlog"] }),
          SUCCESS
        );
        getRefrigerantLogList(payload, advancedFilterValues);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        t("errorDeletingRefrigerantLog", { ns: ["refrigerantlog"] });
      showToast(errorMessage, ERROR);
    } finally {
      setDisabled(false);
    }
  };

  const handleDialogCancel = () => {
    setConfirmationOpen(false);
  };

  const handleTableChanges = (
    tableChanges: any,
    event: string,
    sortType?: string
  ) => {
    if (event === "sort") {
      let sortOrder, sortColumn;

      if (tableChanges?.field) {
        sortOrder = tableChanges?.sort || "asc";
        sortColumn = tableChanges?.field;
      } else if (Array.isArray(tableChanges) && tableChanges.length > 0) {
        sortOrder = tableChanges[0]?.sort || sortType || "asc";
        sortColumn = tableChanges[0]?.field;
      } else {
        sortOrder = sortType || payload.sortOrder;
        sortColumn = payload.sortColumn;
      }

      setSorting({
        sortOrder,
        sortColumn,
      });

      const updatedPayload = {
        ...payload,
        sortOrder,
        sortColumn,
      };

      setPayload(updatedPayload);
      getRefrigerantLogList(updatedPayload, advancedFilterValues);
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
      getRefrigerantLogList(updatedPaginationPayload, advancedFilterValues);
      return;
    }

    if (event === "search") {
      const searchQuery =
        typeof tableChanges === "string" || tableChanges === ""
          ? tableChanges.trim()
          : payload?.searchQuery?.trim();

      const updatedSearchPayload = {
        ...payload,
        searchQuery: searchQuery,
        pageNumber: 1,
      };

      setPayload(updatedSearchPayload);
      getRefrigerantLogList(updatedSearchPayload, advancedFilterValues);
      return;
    }
  };
  useEffect(() => {
    if (!hasRefrigerantLogPermission.View) return;

    if (currentSiteId) {
      Promise.all([
        GetRefrigerantLogAssets(currentSiteId),
        GetRefrigerantLogUsers(currentSiteId),
        GetRefrigerantLogDropdowns(currentSiteId),
      ])
        .then(([assetsRes, usersRes, dropdownsRes]) => {
          setAdvancedFilterOptions({
            assets:
              assetsRes?.data?.assets?.map((item: any) => ({
                id: item.assetId,
                name: item.assetName,
              })) || [],
            users:
              usersRes?.data?.users?.map((item: any) => ({
                id: item.email,
                name: `${item.userName || item.email} (${item.email})`, 
              })) || [],
            refrigerantTypes:
              dropdownsRes?.data?.refrigerantTypes?.map((item: any) => ({
                id: item.id,
                name: item.name,
              })) || [],
          });
        })
        .catch(() => {
          setAdvancedFilterOptions({
            assets: [],
            users: [],
            refrigerantTypes: [],
          });
        });
    }
  }, [currentSiteId, hasRefrigerantLogPermission.View]);

  // Fetch saved filters and initial data
  useEffect(() => {
    if (!hasRefrigerantLogPermission.View) return;

    if (currentSiteId !== 0) {
      const filterPayload = {
        siteId: currentSiteId,
        type: "RefrigerantLog",
      };

      getAdvanceFilter(filterPayload, {
        showLoader: false,
        showToastOn404: false,
      })
        .then((res: any) => {
          let filtersToApply = ADVANCED_FILTER_REFRIGERANT_LOG;

          if (res?.data) {
            try {
              const parsedData = JSON.parse(res.data);
              filtersToApply = parsedData;
            } catch (error) {
              // Use default
            }
          }

          setAdvancedFilterValues(filtersToApply);

          const freshPayload = {
            siteId: currentSiteId,
            pageNumber: 1,
            pageSize: 50,
            sortOrder: "desc",
            sortColumn: "loggedOn",
            searchQuery: "",
          };

          setPayload(freshPayload);
          getRefrigerantLogList(freshPayload, filtersToApply);
        })
        .catch(() => {
          const freshPayload = {
            siteId: currentSiteId,
            pageNumber: 1,
            pageSize: 50,
            sortOrder: "desc",
            sortColumn: "loggedOn",
            searchQuery: "",
          };
          setPayload(freshPayload);
          getRefrigerantLogList(freshPayload, ADVANCED_FILTER_REFRIGERANT_LOG);
        });

      getColumns();
    }
  }, [currentSiteId, hasRefrigerantLogPermission.View]);

  const handleApplyAdvancedFilter = (filterData: any) => {
    const filterPayload = {
      siteId: currentSiteId,
      name: "RefrigerantLog",
      filterJson: JSON.stringify(filterData),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201 || res?.status === 200) {
        setAdvancedFilterValues(filterData);
        getRefrigerantLogList(payload, filterData);
        showToast(t("filterSaved", { ns: ["refrigerantlog"] }), SUCCESS);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });

    setFilterDrawerOpen(false);
  };

  const handleResetAdvancedFilter = () => {
    const isSame =
      JSON.stringify(advancedFilterValues) ===
      JSON.stringify(ADVANCED_FILTER_REFRIGERANT_LOG);
    if (isSame) return;

    const filterPayload = {
      siteId: currentSiteId,
      name: "RefrigerantLog",
      filterJson: JSON.stringify(ADVANCED_FILTER_REFRIGERANT_LOG),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201 || res?.status === 200) {
        setAdvancedFilterValues(ADVANCED_FILTER_REFRIGERANT_LOG);
        getRefrigerantLogList(payload, ADVANCED_FILTER_REFRIGERANT_LOG);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
  };

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    items,
    breadcrumbs,
    refrigerantLogTableInfo,
    drawerOpen,
    initialRow,
    selectedRow,
    selectedRowForEdit,
    totalCount,
    payload,
    paginationOptions,
    selectedColumn,
    sorting,
    hasRefrigerantLogPermission,
    confirmationOpen,
    dialogContent,
    disabled,
    currentSiteId,
    filterDrawerOpen,
    setFilterDrawerOpen,
    advancedFilterValues,
    setAdvancedFilterValues,
    advancedFilterOptions,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    getRefrigerantLogList,
    handleEdit,
    handleAdd,
    handleDelete,
    setDrawerOpen,
    handleTableChanges,
    handleDialogCancel,
    handleRefrigerantLogDelete,
  };
};

export default RefrigerantLogHandler;