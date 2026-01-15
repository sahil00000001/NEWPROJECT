import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";

import {
  AssetsList,
  AssetsAttributes,
  GetYNMSAssetTypes,
  DeleteAsset,
  UpdateAssetColumn,
  AssetColumn,
  getAdvanceFilter,
  SaveAdvanceFilter,
} from "../providers/YNMSAssetsRegisterProviders";
import {
  ITableInfo,
  IData,
  IAsset,
} from "../modal/YNMSAssetsInterface";
import i18n from "../../../../core/i18n/i18n";
import {
  ERROR,
  ADVANCED_FILTER,
  SUCCESS,
  VISIBLE_COLUMN,
  YNMS_ASSET_TYPE,
} from "../constants/YNMSAssetsConstants";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";
import AdvancedFilterHandler from "./YNMSAssetsAdvancedFilter";
import { getColumnPreferences } from "../../../../core/utilities/Misc";

const AssetRegisterHandler = ({ handleCancelNew, onSubmitSuccess }: any) => {
  const { t } = useTranslation(["common", "ynms", "assetregister"]);
  const { handleApplyReset } = AdvancedFilterHandler({});
  const defaultSite = useSelector((store: any) => store.appState);
  const permissions = useSelector((state: any) => state.appState.permissions);
  
  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [assetOptions, setAssetOptions] = useState<any>([]);
  const [initialRow, setInitialRow] = useState<number>(0);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [selectedColumn, setSelectedColumn] = useState<object>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);

  const [payload, setPayload] = useState<any>({
    siteId: currentSiteId,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "asc",
    sortColumn: "assetName",
    searchQuery: "",
    localization: {
      timeZoneId: "",
      locale: "",
    },
  });

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });
  
  const [sorting, setSorting] = useState<any>({
    sortOrder: "asc",
    sortColumn: "assetName",
  });

  const hasAssetsPermission = React.useMemo(() => {
    return {
      Create: permissions.assets?.create,
      Delete: permissions.assets?.delete,
      Edit: permissions.assets?.edit,
      View: permissions.assets?.read,
      Export: permissions.assets?.Export,
    };
  }, [permissions]);

  // Refs to prevent duplicate calls
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasInitializedRef = useRef(false);
  const isLoadingAssetsRef = useRef(false);
  const isLoadingColumnsRef = useRef(false);
  const isLoadingAttributesRef = useRef(false);
  const hasLoadedAttributesRef = useRef(false);
  const advanceFilterCacheRef = useRef<any>(null);

  // Combined initialization effect
  useEffect(() => {
    if (currentSiteId !== 0 && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      
      const initializeData = async () => {
        const updatedPayload = {
          ...payload,
          siteId: currentSiteId,
        };
        setPayload(updatedPayload);
        
        await getColumns();
        await getAssetsList(updatedPayload, ADVANCED_FILTER);
      };
      
      initializeData();
    }
  }, [currentSiteId]);

  // Sync table info with column visibility state
  useEffect(() => {
    setAssetsTableInfo((prev: any) => ({
      ...prev,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        ...prev.manageColumn,
        selectedColumn: selectedColumn,
      },
    }));
  }, [selectedColumn]);

  const getColumns = useCallback(async () => {
    if (isLoadingColumnsRef.current) {
      return;
    }

    isLoadingColumnsRef.current = true;
    const currentSiteName = localStorage.getItem("siteName") || defaultSite?.defaultSite;

    try {
      const res = await AssetColumn(currentSiteName, {
        showToastOn404: false,
      });

      if (res?.data) {
        const parsedColumns = JSON.parse(res.data);
        const columns = getColumnPreferences(VISIBLE_COLUMN, parsedColumns);

        setSelectedColumn(columns.columnsEnabled);
        setAssetsTableInfo((prev: any) => ({
          ...prev,
          columnVisibilityModel: columns.columnsEnabled,
        }));

        if (!columns.isSame) {
          await handleAssetColumn(columns.columnsEnabled);
        }
      } else {
        setSelectedColumn(VISIBLE_COLUMN);
        setAssetsTableInfo((prev: any) => ({
          ...prev,
          columnVisibilityModel: VISIBLE_COLUMN,
        }));
      }
    } catch (err) {
      console.error("Error fetching columns:", err);
      setSelectedColumn(VISIBLE_COLUMN);
      setAssetsTableInfo((prev: any) => ({
        ...prev,
        columnVisibilityModel: VISIBLE_COLUMN,
      }));
    } finally {
      isLoadingColumnsRef.current = false;
    }
  }, [defaultSite?.defaultSite]);

  const handleAssetColumn = async (data: any) => {
    const previousColumnState = { ...selectedColumn };
    const currentSiteName =
      localStorage.getItem("siteName") || defaultSite?.defaultSite;

    const payload = {
      type: YNMS_ASSET_TYPE, // Changed from "Assets" to "YnmsAsset"
      siteName: currentSiteName,
      columnJson: JSON.stringify(data),
    };

    try {
      const res = await UpdateAssetColumn(payload, {
        showLoader: false,
        showToastOn404: false,
      });

      if (res?.status === 200 || res?.status === 201 || res?.status === 204) {
        setSelectedColumn(data);
        setAssetsTableInfo((prev) => ({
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

  const dialogCancelContent = {
    title: t("header.title", { ns: ["common"] }),
    content: t("header.content", { ns: ["common"] }),
    cancel: t("cancelForm", { ns: ["common"] }),
    ok: t("cancelOk", { ns: ["common"] }),
    siteName: "",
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
            value: t("Assets", { ns: ["assetregister"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("YNMS-Assets", { ns: ["ynms"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const dialogContent = {
    title: t("deleteTitle", { ns: ["asset", "common"] }),
    content: t("deleteContent", { ns: ["asset", "common"] }),
    cancel: t("deleteCancel", { ns: ["asset", "common"] }),
    ok: t("deleteOk", { ns: ["asset", "common"] }),
  };

  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };

  // REMOVED: No need to fetch attributes for simplified filter
  const handleFilterDrawer = (expand: boolean) => {
    setFilterDrawerOpen(expand);
  };

  const [assetsTableInfo, setAssetsTableInfo] = useState<ITableInfo>({
    data: items,
    totalCount: 0,
    columns: [],
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    actions: true,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    sortOptions: {
      sortOrder: "asc",
      sortColumn: "assetName",
    },
    tableType: "server",
    export: hasAssetsPermission.Export,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleAssetColumn,
    },
    manageAdvancedFilter: {
      advancedFilter: true,
      isActive: false,
      handleFilterDrawer: handleFilterDrawer,
    },
  });

  const getAssetsList = useCallback(async (payloadData: any, advFilter: any) => {
    if (!currentSiteId || isLoadingAssetsRef.current) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    isLoadingAssetsRef.current = true;
    abortControllerRef.current = new AbortController();

    const hasDeepValue = (obj: any): boolean => {
      if (obj === null || obj === undefined || obj === "") return false;
      if (typeof obj === "object" && !Array.isArray(obj)) {
        return Object.values(obj).some((val) => hasDeepValue(val));
      }
      return true;
    };

    try {
      let updatedFilter = advFilter;
      
      if (!advanceFilterCacheRef.current) {
        const filterPayload = {
          siteId: currentSiteId,
          type: YNMS_ASSET_TYPE, // Changed from "Assets" to "YnmsAsset"
        };

        const res = await getAdvanceFilter(filterPayload, {
          signal: abortControllerRef.current.signal,
        });

        const parsedData = res?.data ? JSON.parse(res.data) : null;

        if (hasDeepValue(advFilter)) {
          updatedFilter = advFilter;
        } else if (hasDeepValue(parsedData)) {
          updatedFilter = parsedData;
        }

        advanceFilterCacheRef.current = updatedFilter;
      } else {
        updatedFilter = hasDeepValue(advFilter) 
          ? advFilter 
          : advanceFilterCacheRef.current;
      }

      const finalPayload = {
        siteId: currentSiteId,
        pageNumber: payloadData.pageNumber,
        pageSize: payloadData.pageSize,
        sortOrder: payloadData.sortOrder,
        sortColumn: payloadData.sortColumn,
        searchQuery: payloadData.searchQuery,
        localization: {
          timeZoneId: payloadData.localization?.timeZoneId || "",
          locale: payloadData.localization?.locale || "",
        },
        advancedFilterDto: { ...updatedFilter },
      };

      setAssetsTableInfo((prev: any) => ({
        ...prev,
        manageAdvancedFilter: {
          advancedFilter: true,
          isActive: hasDeepValue(updatedFilter),
          handleFilterDrawer: handleFilterDrawer,
        },
      }));

      setAdvancedFilterValues(updatedFilter);

      const assetsRes = await AssetsList(finalPayload);
      
      setTotalCount(assetsRes?.data?.totalCount || 0);

      if (assetsRes?.data?.ynmsAsset) {
        const assetWithId = assetsRes.data.ynmsAsset.map(
          (asset: IAsset, index: number) => ({
            ...asset,
            id: asset.assetId,
            fieldId: index + 1,
          })
        );

        setAssetsTableInfo((prev: any) => ({
          ...prev,
          data: assetWithId,
        }));
        setItems(assetWithId);
      } else {
        setAssetsTableInfo((prev: any) => ({
          ...prev,
          data: [],
        }));
        setItems([]);
        setTotalCount(0);
      }
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error("Error fetching asset list:", err?.message || err);
      }
    } finally {
      isLoadingAssetsRef.current = false;
    }
  }, [currentSiteId]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      isLoadingAssetsRef.current = false;
      isLoadingColumnsRef.current = false;
      isLoadingAttributesRef.current = false;
    };
  }, []);

  // Fetch attributes for Add/Edit drawer (still needed for form dropdowns)
  const getAssetAttributes = useCallback(async () => {
    if (hasLoadedAttributesRef.current || isLoadingAttributesRef.current) {
      return;
    }

    isLoadingAttributesRef.current = true;

    const attributesPayload = {
      siteName: defaultSite?.defaultSite,
    };
    
    try {
      const [ynmsAssetTypesRes, attributesRes] = await Promise.all([
        GetYNMSAssetTypes(defaultSite?.defaultSite),
        AssetsAttributes(attributesPayload, defaultSite?.defaultSite)
      ]);

      const options = {
        ...(attributesRes?.data || {}),
        assetTypes: ynmsAssetTypesRes?.data || [],
      };

      setAssetOptions(options);
      hasLoadedAttributesRef.current = true;
    } catch (error) {
      console.error("Error fetching asset attributes:", error);
      setAssetOptions({
        assetTypes: [],
        categories: [],
      });
    } finally {
      isLoadingAttributesRef.current = false;
    }
  }, [defaultSite?.defaultSite]);

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  };

  const handleAssetDelete = () => {
    setDisabled(true);
    setConfirmationOpen(false);
    DeleteAsset(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        getAssetsList(payload, advancedFilterValues);
        showToast(t("YNMSAssetDeleted", { ns: ["ynms"] }), SUCCESS);
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["sites"] }), ERROR);
      }
    });
  };

  const handleDialogCancel = () => {
    setConfirmationOpen(false);
  };

  const handleCancel = () => {
    setDrawerOpen(false);
  };

  const handleOnSubmitSuccess = () => {
    getAssetsList(payload, advancedFilterValues);
  };

  const handleCancelDialog = () => {
    setOpenDialog(false);
    handleCancelNew();
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  // Fetch attributes for Add/Edit form (NOT for filter)
  const handleAdd = (expand: boolean) => () => {
    if (expand) {
      getAssetAttributes();
    }
    setDrawerOpen(expand);
    setInitialRow(0);
  };

  const handleEdit = (row: IData) => {
    getAssetAttributes();
    setInitialRow(row?.assetId);
    row?.assetId && setDrawerOpen(true);
  };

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
    }

    if (event === "pagination" && tableChanges?.pageSize) {
      setPayload((prev: any) => ({
        ...prev,
        pageNumber: tableChanges?.page + 1,
        pageSize: tableChanges?.pageSize,
      }));
      setPaginationOptions((prev: any) => ({
        ...prev,
        currentPage: tableChanges?.page,
        pageSize: tableChanges?.pageSize,
      }));
    }

    if (event === "search") {
      setPayload((prev: any) => ({
        ...prev,
        searchQuery:
          typeof tableChanges === "string" ? tableChanges?.trim() : "",
        pageNumber: 1,
      }));
    }

    const payloadData = {
      siteId: currentSiteId,
      pageNumber:
        event === "search"
          ? 1
          : tableChanges?.page !== undefined
          ? tableChanges.page + 1
          : payload.pageNumber,
      pageSize: tableChanges?.pageSize || payload.pageSize,
      sortOrder:
        event === "sort" ? tableChanges?.sort || "asc" : payload.sortOrder,
      sortColumn:
        event === "sort"
          ? tableChanges?.field || payload.sortColumn
          : payload.sortColumn,
      searchQuery:
        typeof tableChanges === "string"
          ? tableChanges?.trim()
          : payload?.searchQuery?.trim(),
      localization: {
        timeZoneId: payload.localization?.timeZoneId || "",
        locale: payload.localization?.locale || "",
      },
    };

    if (event === "sort" || event === "pagination" || event === "search") {
      getAssetsList(payloadData, advancedFilterValues);
    }
  };

  const handleResetAdvancedFilter = () => {
    handleApplyReset();
    setAssetsTableInfo((prev: any) => ({
      ...prev,
      manageAdvancedFilter: {
        ...prev?.manageAdvancedFilter,
        isActive: false,
        advancedFilter: true,
      },
    }));
    
    advanceFilterCacheRef.current = null;
    setAdvancedFilterValues(ADVANCED_FILTER);
    
    const isSame =
      JSON.stringify(advancedFilterValues) === JSON.stringify(ADVANCED_FILTER);

    if (isSame) return;

    const filterPayload = {
      siteId: currentSiteId,
      name: YNMS_ASSET_TYPE, // Changed from "Assets" to "YnmsAsset"
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        getAssetsList(payload, ADVANCED_FILTER);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
  };

  const handleApplyAdvancedFilter = (data: any) => {
    // Include all 4 fields from simplified filter
    const updatedData = {
      assetName: data?.assetName || "",
      siteAliasName: data?.siteAliasName || "",
      assetTypeName: data?.assetTypeName || "",
      status: data?.status === null ? null : data?.status,
    };

    advanceFilterCacheRef.current = updatedData;

    const filterPayload = {
      siteId: currentSiteId,
      name: YNMS_ASSET_TYPE, // Changed from "Assets" to "YnmsAsset"
      filterJson: JSON.stringify(updatedData),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        showToast(t("filterSaved", { ns: ["assetregister"] }), SUCCESS);
        getAssetsList(payload, updatedData);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });

    setFilterDrawerOpen(false);
  };

  return {
    items,
    disabled,
    onSubmitSuccess,
    openDialog,
    dialogCancelContent,
    breadcrumbs,
    assetsTableInfo,
    drawerOpen,
    confirmationOpen,
    dialogContent,
    selectedRow,
    initialRow,
    assetOptions,
    totalCount,
    payload,
    paginationOptions,
    selectedColumn,
    sorting,
    hasAssetsPermission,
    filterDrawerOpen,
    advancedFilterValues,
    getAssetsList,
    handleAdd,
    handleDialogClose,
    handleCancelDialog,
    setDrawerOpen,
    handleAssetDelete,
    handleDialogCancel,
    DeleteAsset,
    handleDelete,
    handleEdit,
    handleOnSubmitSuccess,
    handleCancel,
    handleTableChanges,
    handleFilterDrawer,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  };
};

export default AssetRegisterHandler;