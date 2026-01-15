import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  API_EXPORT_TO_EXCEL,
  INITIAL_ASSETGROUP_DATA,
  ADVANCED_FILTER,
} from "../constants/FormConstants";
import {
  AssetGroupsList,
  AssociatedAssets,
  DeleteSite,
  getAdvanceFilter,
  SaveAdvanceFilter,
  AssetGroupsColumns,
  UpdateAssetGroupsColumns,
} from "../providers/AssetGroupsProviders";
import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";
import React from "react";
import AssetGroupsAdvancedFilterHandler from "./AssetGroupsAdvancedFilter";
// import { View } from "lucide-react";

const AssetGroupsHandler = ({}: any) => {
  const defaultSite = useSelector((store: RootState) => store.appState);

  const { t } = useTranslation(["common", "assetGroups"]);
  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [assetType, setAssetType] = useState<string>("");
  const [assetLocation, setAssetLocation] = useState<string>("");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const { handleApplyReset } = AssetGroupsAdvancedFilterHandler({});
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);

  const [payload, setPayload] = useState<any>({
    siteId: defaultSite?.defaultSiteID,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "asc",
    sortColumn: "name",
    searchQuery: "",
  });

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });
  const [sorting, setSorting] = useState<any>({
    sortOrder: "asc",
    sortColumn: "name",
  });

  const [associatedUnAssociatedAssets, setAssociatedUnAssociatedAssets] =
    useState<any>();
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const handleColumn = (data: any) => {
    const payload = {
      type: "AssetGroups",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };

    UpdateAssetGroupsColumns(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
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
            value: t("Assets", { ns: ["assetGroups"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("assetGroups", { ns: ["assetGroups"] }),
            path: "/assets/assetGroups",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: t("name", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 400,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "description",
      headerName: t("description", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,

      width: 500,
    },
    {
      field: "assetType",
      headerName: t("assetType", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },
    {
      field: "maintenancePlan",
      headerName: t("maintenancePlan", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",
      minWidth: 70,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },

    {
      field: "location",
      headerName: t("location", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 210,
    },

    {
      field: "assets",
      headerName: t("assets", { ns: ["assetGroups"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 300,
    },
  ];
  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };
  const handleFilterDrawer = (expand: boolean) => {
    setFilterDrawerOpen(expand);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasAssetGroupPermission = React.useMemo(() => {
    return {
      Create: permissions.assetGroup?.create,
      Delete: permissions.assetGroup?.delete,
      Edit: permissions.assetGroup?.edit,
      Export: permissions.assetGroup?.Export,
      View: permissions.assetGroup?.read,
    };
  }, [permissions]);

  useEffect(() => {
    if (defaultSite?.defaultSiteID !== 0) {
      fetchSavedFiltersAndData();
      AssetGroupsColumns(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: true,
      }).then((res: any) => {
        setSelectedColumn(JSON.parse(res?.data));
      });
    }
  }, [defaultSite?.defaultSiteID]);

  const fetchSavedFiltersAndData = () => {
    if (!defaultSite?.defaultSiteID) return;

    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      type: "AssetGroups",
    };

    getAdvanceFilter(filterPayload)
      .then((res: any) => {
        let filtersToApply = ADVANCED_FILTER;

        if (res?.data) {
          try {
            const parsedData = JSON.parse(res.data);

            const hasValues =
              parsedData &&
              Object.values(parsedData).some(
                (val) => val !== null && val !== undefined && val !== ""
              );

            if (hasValues) {
              filtersToApply = parsedData;
            }
          } catch (error) {
            console.error("Error parsing saved filters:", error);
          }
        }

        setAdvancedFilterValues(filtersToApply);
        getAssetGroupsList(payload, filtersToApply);
      })
      .catch((error) => {
        console.error("Error fetching saved filters:", error);
        getAssetGroupsList(payload, ADVANCED_FILTER);
      });
  };

  const getAssetGroupsList = (payload: any, filters: any) => {
    if (!defaultSite?.defaultSiteID) return;

    const finalPayload = {
      ...payload,
      siteId: defaultSite?.defaultSiteID,
      advancedFilter: filters
        ? {
            groupName: filters?.groupName ? filters?.groupName : null,
            location: filters?.location ? filters?.location : null,
            assetName: filters?.assetName ? filters?.assetName : null,
            maintenancePlan: filters?.maintenancePlan
              ? filters?.maintenancePlan
              : null,
            assetType: filters?.assetType ? filters?.assetType : null,
          }
        : ADVANCED_FILTER,
    };

    AssetGroupsList(finalPayload)
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount);
        if (res?.data?.assetGroups) {
          setItems(res.data.assetGroups);
        } else {
          setItems([]);
          setTotalCount(0);
        }
      })
      .catch((err: any) => {
        console.error("Error fetching asset groups:", err?.message || err);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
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

      getAssetGroupsList(updatedPayload, advancedFilterValues);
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
      getAssetGroupsList(updatedPaginationPayload, advancedFilterValues);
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
      getAssetGroupsList(updatedSearchPayload, advancedFilterValues);
      return;
    }

    const payloadData = {
      siteName: localStorage.getItem("siteName") || defaultSite?.defaultSite,
      pageNumber:
        event === "search"
          ? 1
          : tableChanges?.page || tableChanges?.page === 0
          ? tableChanges?.page + 1
          : payload?.pageNumber,
      pageSize: tableChanges?.pageSize
        ? tableChanges?.pageSize
        : payload?.pageSize,
      sortOrder: sortType ?? tableChanges[0]?.sort ?? "desc",
      sortColumn: tableChanges[0]?.field
        ? tableChanges[0]?.field
        : payload?.sortColumn,
      searchQuery:
        typeof tableChanges === "string" || tableChanges === ""
          ? tableChanges?.trim()
          : payload?.searchQuery?.trim(),
    };

    getAssetGroupsList(payloadData, advancedFilterValues);
  };

  const handleResetAdvancedFilter = () => {
    handleApplyReset();
    const isSame =
      JSON.stringify(advancedFilterValues) === JSON.stringify(ADVANCED_FILTER);
    if (isSame) return;

    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      name: "AssetGroups",
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };
    SaveAdvanceFilter(filterPayload)
      .then((res: any) => {
        if (res?.status === 201) {
          setAdvancedFilterValues(ADVANCED_FILTER);
          getAssetGroupsList(payload, ADVANCED_FILTER);
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch((error) => {
        console.error("Error saving reset filters:", error);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const handleApplyAdvancedFilter = (data: any) => {
    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      name: "AssetGroups",
      filterJson: JSON.stringify(data),
    };
    SaveAdvanceFilter(filterPayload)
      .then((res: any) => {
        if (res?.status === 201) {
          setAdvancedFilterValues(data);
          getAssetGroupsList(payload, data);
          showToast(t("filterSaved", { ns: ["assetGroups"] }), "success");
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch((error) => {
        console.error("Error saving applied filters:", error);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });

    setFilterDrawerOpen(false);
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    DeleteSite(selectedRow?.id)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          getAssetGroupsList(payload, advancedFilterValues);
          showToast(t("assetGroupDeleted", { ns: ["assetGroups"] }), "success");
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch((error) => {
        console.error("Error deleting site:", error);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const handleAdd = (expand: boolean) => {
    setAssetType("");
    setAssociatedUnAssociatedAssets({
      associatedItems: [],
      unassciatedItems: [],
    });
    let initialAssetGroupFormState = INITIAL_ASSETGROUP_DATA;
    initialAssetGroupFormState.siteId = defaultSite?.defaultSiteID;
    setInitialValue(initialAssetGroupFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    setAssetLocation(row?.location);
    setAssetType(row?.assetType);
    const payload = {
      assetTypeId: row?.assetTypeId,
      groupCode: row?.name,
      searchTerm: "",
      siteId: defaultSite?.defaultSiteID,
    };
    AssociatedAssets(payload)
      .then((res: any) => {
        const associatedAssetIds = res?.data?.map((item: any) => item.id);
        setAssociatedUnAssociatedAssets({
          associatedItems: res?.data,
          unassciatedItems: [],
        });
        setInitialValue({
          id: row?.id,
          groupName: row?.name,
          siteName: defaultSite?.defaultSite,
          description: row?.description,
          assetTypeId: row?.assetTypeId,
          location: row?.location,
          associatedAssetsId: associatedAssetIds,
        });
        setDrawerOpen(true);
      })
      .catch((error) => {
        console.error("Error getting associated assets:", error);
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const assetsTableInfo: ITableInfo = {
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
    export: hasAssetGroupPermission.Export,
    exportName: "AssetGroups",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: {
      ...payload,
      siteId: defaultSite?.defaultSiteID,
      advancedFilter: advancedFilterValues,
    },
    disableExport: items.length,
    deleteAll: false,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    columnVisibilityModel: selectedColumn,
    manageAdvancedFilter: {
      advancedFilter: true,
      isActive: Object.values(advancedFilterValues).some(
        (val) => val !== null && val !== undefined && val !== ""
      ),
      handleFilterDrawer: handleFilterDrawer,
    },
  };

  return {
    assetsTableInfo,
    payload,
    paginationOptions,
    sorting,
    dialogDeleteContent,
    filterDrawerOpen,
    advancedFilterValues,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    associatedUnAssociatedAssets,
    assetType,
    totalCount,
    hasAssetGroupPermission,
    assetLocation,
    selectedColumn,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getAssetGroupsList,
    handleTableChanges,
    handleResetAdvancedFilter,
    handleApplyAdvancedFilter,
    handleFilterDrawer,
    setFilterDrawerOpen,
    setAdvancedFilterValues,
  };
};

export default AssetGroupsHandler;
