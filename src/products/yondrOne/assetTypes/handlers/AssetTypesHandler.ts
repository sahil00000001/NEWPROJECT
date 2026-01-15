import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AssetTypeDiscipline,
  AssetTypeDisciplineById,
  AssetTypeList,
  DeleteAssetType,
  UpdateAssetTypeColumn,
  AssetTypeColumn,
  SaveAdvanceFilter,
  getAdvanceFilter,
} from "../providers/AssetTypesProvider";
import { IData } from "../modal/AssetTypesInterface";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import AdvancedFilterHandler from "./AssetTypeAdvancedFilterHandler";
import {
  API_EXPORT_TO_EXCEL,
  CRITICAL,
  INITIAL_ASSETTYPE_DATA,
  LIST_PAYLOAD,
  NON_CRITICAL,
  actions,
  ADVANCED_FILTER,
  SUCCESS,
  ERROR,
  VISIBLE_COLUMN,
  COLUMNS_MAPPING,
} from "../constants/AssetTypesConstant";
const AssetTypesHandler = () => {
  const { t, i18n } = useTranslation(["common", "assetTypes"]);
  const navigate = useNavigate();
  const currentSiteId = useSelector(
    (store: any) => store.appState.currentSiteId
  );
  const defaultSite = useSelector((store: any) => store.appState);
  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValues] = useState<any>();
  const [disciplineOptions, setDisciplineOptions] = useState<any>([]);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);
  const { handleApplyReset } = AdvancedFilterHandler({});

  useEffect(() => {
    if (!currentSiteId) {
      return;
    }
    const fetchData = async () => {
      try {
        const columnsResponse = await AssetTypeColumn(currentSiteId, {
          showToastOn404: false,
          showToastOn403: false,
        });

        if (columnsResponse?.data) {
          let parsedColumnPreference = JSON.parse(columnsResponse?.data);
          let columnsEnabled = Object.keys(VISIBLE_COLUMN).reduce(
            (acc: any, name: any) => {
              let val = parsedColumnPreference?.[name];
              acc[name] = val !== false;
              return acc;
            },
            {}
          );
          if (!Object.values(columnsEnabled).includes(true)) {
            var keys = Object.keys(columnsEnabled);
            columnsEnabled[keys[keys.length - 1]] = true;
          }
          setSelectedColumn(columnsEnabled);
        }

        await fetchSavedFiltersAndData();
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };

    fetchData();
  }, [currentSiteId]);

  const fetchAssetTypesList = async (filterValues = advancedFilterValues) => {
    if (!currentSiteId) {
      console.warn("Cannot fetch asset types - no site ID available");
      return;
    }
    try {
      let businessCriticalValue = [];
      if (filterValues?.critical) {
        businessCriticalValue.push(true);
      }
      if (filterValues?.nonCritical) {
        businessCriticalValue.push(false);
      }
      const listPayload = {
        ...LIST_PAYLOAD,
        siteId: currentSiteId,
        advancedFilterDto: {
          maintenancePlan: filterValues?.maintenancePlan
            ? filterValues?.maintenancePlan
            : null,
          assetTypeName: filterValues?.assetTypeName
            ? filterValues?.assetTypeName
            : null,
          assetTypeDiscipline: filterValues?.assetTypeDiscipline
            ? filterValues?.assetTypeDiscipline
            : null,
          businessCritical:
            filterValues?.critical || filterValues?.nonCritical
              ? businessCriticalValue
              : null,
        },
      };

      const res = await AssetTypeList(listPayload);
      setTotalCount(res?.data?.totalCount || 0);
      const assetTypes = res?.data?.assetTypes || [];

      const formattedAssetTypes = assetTypes.map((asset: any) => {
        const { createdBy, ...assetWithoutCreatedBy } = asset;
        return {
          ...assetWithoutCreatedBy,
          businessCritical: asset.businessCritical,
        };
      });

      setItems(formattedAssetTypes);
    } catch (error) {
      console.error("Error fetching asset types:", error);
      setItems([]);
    }
  };

  const fetchSavedFiltersAndData = async () => {
    if (!currentSiteId) return;

    const filterPayload = {
      siteId: currentSiteId,
      type: "AssetTypes",
    };

    try {
      const res = await getAdvanceFilter(filterPayload);
      let filtersToApply = advancedFilterValues;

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

      await fetchAssetTypesList(filtersToApply);
    } catch (error) {
      console.error("Error fetching saved filters:", error);
      await fetchAssetTypesList(advancedFilterValues);
    }
  };

  const handleFilterDrawer = (expand: boolean) => {
    fetchDisciplineOptions(null);
    setFilterDrawerOpen(expand);
  };

  const handleAssetTypeColumn = (data: any) => {
    if (!currentSiteId) {
      console.warn("Cannot update columns - no site ID available");
      return;
    }
    const payload = {
      type: "AssetTypes",
      siteId: currentSiteId,
      columnJson: JSON.stringify(data),
    };

    UpdateAssetTypeColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    })
      .then(() => {
        setSelectedColumn(data);
      })
      .catch((error) => {
        console.error("Error updating columns:", error);
      });
  };

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasAssetTypePermission = useMemo(() => {
    return {
      Create: permissions.assetTypes?.create,
      Delete: permissions.assetTypes?.delete,
      Edit: permissions.assetTypes?.edit,
      View: permissions.assetTypes?.read,
      Export: permissions.assetTypes?.Export,
    };
  }, [permissions]);

  const columns: GridColDef[] = useMemo(() => {
    const baseColumns: GridColDef[] = [
      {
        field: "maintenancePlan",
        headerName: t("maintenancePlan", { ns: ["assetTypes"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "assetType",
        headerName: t("assetType", { ns: ["assetTypes"] }),
        headerClassName: "super-theme--header",
        flex: 1.7,
        width :200 ,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "description",
        headerName: t("description", { ns: ["assetTypes"] }),
        headerClassName: "super-theme--header",
        flex: 1.7,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "assetTypeDiscipline",
        headerName: t("assetTypeDiscipline", { ns: ["assetTypes"] }),
        headerClassName: "super-theme--header",
        flex: 1.5,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "businessCritical",
        headerName: t("businessCritical", { ns: ["assetTypes"] }),
        headerClassName: "super-theme--header",
        flex: 0.9,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,

        sortComparator: (v1, v2) => {
          const num1 = v1 ? 1 : 0;
          const num2 = v2 ? 1 : 0;
          return num2 - num1;
        },
      },
    ];

    const hasAnyPermission =
      // hasAssetTypePermission.Create ||
      hasAssetTypePermission.Edit || hasAssetTypePermission.Delete;

    if (hasAnyPermission) {
      baseColumns.push({
        field: "actions",
        headerName: t("actions", { ns: ["common"] }),
        headerClassName: "super-theme--header",
        flex: 0.7,
        minWidth: 50,
        filterable: false,
        sortable: false,
        disableColumnMenu: true,
        resizable: false,
      });
    }

    return baseColumns;
  }, [t, i18n.language, hasAssetTypePermission]);

  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        isActive: true,
        parentPath: currentSiteId
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        children: [
          {
            value: t("maintenance", { ns: ["assetTypes"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("AssetTypes", { ns: ["assetTypes"] }),
            path: "/maintenance/assetTypes",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const transformAdvancedFilter = () => {
      const {
        maintenancePlan,
        assetTypeName,
        assetTypeDiscipline,
        critical,
        nonCritical,
      } = advancedFilterValues;
      const businessCritical = [];

      if (critical) businessCritical.push(true);
      if (nonCritical) businessCritical.push(false);

      return {
        maintenancePlan: maintenancePlan || null,
        assetTypeName: assetTypeName || null,
        assetTypeDiscipline: assetTypeDiscipline || null,
        businessCritical: businessCritical.length ? businessCritical : null,
      };
  };

  const handleResetAdvancedFilter = () => {
    handleApplyReset();
    const isSame =
      JSON.stringify(advancedFilterValues) === JSON.stringify(ADVANCED_FILTER);
    if (isSame) return;
    const filterPayload = {
      siteId: currentSiteId,
      name: "AssetTypes",
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        fetchAssetTypesList(ADVANCED_FILTER);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });

    setAdvancedFilterValues(ADVANCED_FILTER);
  };

  const handleApplyAdvancedFilter = (data: any) => {
    const filterPayload = {
      siteId: currentSiteId,
      name: "AssetTypes",
      filterJson: JSON.stringify(data),
    };
    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        setAdvancedFilterValues(data);
        showToast(t("filterSaved", { ns: ["assetTypes"] }), SUCCESS);
        fetchAssetTypesList(data);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
    setFilterDrawerOpen(false);
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleCancel = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const handleDeleteSite = () => {
    if (!currentSiteId) {
      console.warn("Cannot delete - no site ID available");
      return;
    }

    DeleteAssetType(selectedRow?.id)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          fetchAssetTypesList(advancedFilterValues);
          showToast(
            t("assetTypeDeletedSuccessfylly", { ns: ["assetTypes"] }),
            "success"
          );
        }
      })
      .catch((error) => {
        console.error("Error deleting asset type:", error);
      });
  };

  const fetchDisciplineOptions = useCallback(async (data: any) => {
    try {
      const response = await AssetTypeDiscipline();
      setDisciplineOptions(response?.data);
      if (data) {
        setInitialValues(data);
        setDrawerOpen(true);
      }
    } catch (error) {
      console.error("Error fetching discipline options:", error);
      setDisciplineOptions([]);
      if (data) {
        setInitialValues(data);
        setDrawerOpen(true);
      }
    }
  }, []);

  const handleAdd = useCallback(() => {
    setInitialValues(INITIAL_ASSETTYPE_DATA);
    fetchDisciplineOptions(INITIAL_ASSETTYPE_DATA);
  }, [fetchDisciplineOptions]);

  const handleEdit = (row: any) => {
    AssetTypeDisciplineById(row?.id)
      .then((res: any) => {
        fetchDisciplineOptions({
          id: res?.data?.id,
          assetType: res?.data?.assetType,
          siteName: res?.data?.siteName,
          description: res?.data?.description,
          disciplineId: res?.data?.disciplineId,
          maintenancePlan: res?.data?.maintenancePlan,
          businessCritical: res?.data?.businessCritical
            ? CRITICAL
            : NON_CRITICAL,
        });
      })
      .catch((error) => {
        console.error("Error fetching discipline by ID:", error);
      });
  };

  const handleAssetTypeDetails = (id: number) => {
    const selectedAssetType = items.find((item) => item.id === id);
    if (selectedAssetType) {
      const assetTypeId = selectedAssetType.id;
      navigate(
        `/${defaultSite?.defaultSite}/maintenance/tasks?assetTypeId=${assetTypeId}`
      );
    }
  };

    const tableInfo = {
      data: items,
      columns: columns,
      pagination: true,
      checkBox: false,
      actions: true,
      actionsType: actions,
      search: true,
      filters: true,
      sort: true,
      tableType: "client",
      deleteAll: false,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        selectedColumn: selectedColumn,
        updateColumns: handleAssetTypeColumn,
      },
      manageAdvancedFilter: {
        advancedFilter: true,
        isActive: JSON.stringify(advancedFilterValues) !== JSON.stringify(ADVANCED_FILTER),
        handleFilterDrawer: handleFilterDrawer,
        columnMapping: COLUMNS_MAPPING,
      },
      export: hasAssetTypePermission.Export,
      exportEndpoint: API_EXPORT_TO_EXCEL,
      exportPayload: {
        ...LIST_PAYLOAD,
        siteId: currentSiteId,
        advancedFilterDto: transformAdvancedFilter(),
      },
      exportName: "AssetTypes",
    };

  return {
    items,
    totalCount,
    dialogDeleteContent,
    breadcrumbs,
    hasAssetTypePermission,
    deleteDialogOpen,
    selectedRow,
    drawerOpen,
    initialValue,
    disciplineOptions,
    selectedColumn,
    getAssetTypesList: fetchAssetTypesList,
    tableInfo,
    handleDelete,
    handleDeleteSite,
    setDeleteDialogOpen,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    handleCancel,
    handleAssetTypeDetails,
    handleAssetTypeColumn,
    filterDrawerOpen,
    setFilterDrawerOpen,
    advancedFilterValues,
    handleFilterDrawer,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  };
};

export default AssetTypesHandler;
