import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import AdvancedFilterHandler from "./MaintenanceTaskAdvancedFilterHandler";
import {
  ACTIONS,
  IN_HOUSE,
  INITIAL_MAINTENANCE_DATA,
  LIST_PAYLOAD,
  VENDOR,
  ADVANCED_FILTER,
  SUCCESS,
  ERROR,
  VISIBLE_COLUMN,
  API_EXPORT_TO_EXCEL,
} from "../constants/MaintenanceTaskConstants";
import {
  IMaintenanceAttributes,
  IMaintenanceData,
  ITableInfo,
} from "../models/MaintenanceTaskInterface";
import {
  DeleteMaintenanceTask,
  getAdvanceFilter,
  GetMaintenanceTaskAttributes,
  GetMaintenanceTaskById,
  MaintenanceTaskColumn,
  MaintenanceTaskList,
  SaveAdvanceFilter,
  UpdateMaintenanceTaskColumn,
} from "../providers/MaintenanceTaskProviders";
import i18n from "../../../../core/i18n/i18n";
import { showToast } from "../../../../components/toast/Toast";
import { getColumnPreferences } from "../../../../core/utilities/Misc";

const MaintenanceTaskHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const [searchParams] = useSearchParams();
  const [maintenanceList, setMaintenanceList] = useState<IMaintenanceData[]>(
    []
  );
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [disabled, setDisabled] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const { handleApplyReset } = AdvancedFilterHandler({});

  const [maintenanceAttributes, setMaintenanceAttributes] =
    useState<IMaintenanceAttributes>({
      levelOfRisk: [],
      frequencies: [],
      vendorManagements: [],
      assetTypes: [],
    });

  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const permissions = useSelector((state: any) => state?.appState?.permissions);
  const currentSiteId = useSelector((store: any) => store?.appState);
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);

  const exportPayload = useMemo(() => {
    const assetTypeId = searchParams.get("assetTypeId");
    return {
      siteName: defaultSite?.defaultSite || "",
      siteId: currentSiteId?.currentSiteId || "",
      pageNumber: 1,
      pageSize: 0,
      sortOrder: "",
      sortColumn: "",
      searchQuery: "",
      assetTypeId: assetTypeId ? parseInt(assetTypeId) : 0,
      advancedFilterDto: advancedFilterValues,
    };
  }, [
    defaultSite?.defaultSite,
    currentSiteId?.currentSiteId,
    advancedFilterValues,
    searchParams,
  ]);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);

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
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("maintenance", { ns: ["maintenanceTasks"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("MaintenanceTasks", { ns: ["maintenanceTasks"] }),
            path: "/maintenance/maintenance-task",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const columnVisibilityModel = useMemo(() => {
    if (selectedColumn) {
      return selectedColumn;
    }
  }, [selectedColumn]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "maintenanceTasks",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateMaintenanceTaskColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const getMaintenanceTaskAttributesOptions = (initialData: any) => {
    GetMaintenanceTaskAttributes(currentSiteId?.currentSiteId)
      .then((res: any) => {
        if (res?.status === 200) {
          setMaintenanceAttributes(res?.data);
        }
      })
      .then(() => {
        setInitialValue(initialData);
        setDrawerOpen(true);
      })
      .catch((_error: any) => {
        showToast(
          t("attributesFetchError", { ns: ["maintenanceTasks"] }),
          "error"
        );
      });
  };

  const getMaintenanceTaskAttributes = () => {
    GetMaintenanceTaskAttributes(currentSiteId?.currentSiteId)
      .then((res: any) => {
        if (res?.status === 200) {
          setMaintenanceAttributes(res?.data);
        }
      })
      .catch((_error: any) => {
        showToast(
          t("attributesFetchError", { ns: ["maintenanceTasks"] }),
          "error"
        );
      });
  };

  const handleFilterDrawer = (expand: boolean) => {
    getMaintenanceTaskAttributes();
    setFilterDrawerOpen(expand);
  };

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "maintenancePlan",
        headerName: t("maintenancePlan", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 3,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "assetType",
        headerName: t("assetType", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "maintenanceTask",
        headerName: t("taskName", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "levelOfRisk",
        headerName: t("LevelOfRisk", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "frequency",
        headerName: t("frequency", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: true,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "statutoryCompliance",
        headerName: t("statutoryCompliance", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 3,
        sortable: true,
        filterable: true,
        disableColumnMenu: true,
      },
      {
        field: "taskType",
        headerName: t("taskType", { ns: ["maintenanceTasks"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: true,
        sortable: true,
        disableColumnMenu: true,
      },
    ],
    [t, i18n.language]
  );

  const tableInfo: ITableInfo = useMemo(
    () => ({
      data: maintenanceList,
      columns: columns,
      pagination: true,
      paginationOptions: {
        size: [10, 20, 50, 100],
        currentPage: 0,
        pageSize: 50,
      },
      checkBox: false,
      actions: true,
      id: "id", // TODO: check this value if it is correct.
      actionsType: ACTIONS,
      search: true,
      filters: true,
      sort: true,
      tableType: "client",
      export: true,
      deleteAll: false,
      columnVisibilityModel: columnVisibilityModel,
      manageColumn: {
        selectedColumn: selectedColumn,
        updateColumns: handleColumn,
      },
      manageAdvancedFilter: {
        advancedFilter: true,
        isActive: Object.values(advancedFilterValues).some(
          (val) =>
            (Array.isArray(val) && val.length > 0) ||
            (typeof val === "string" && val.trim() !== "")
        ),
        handleFilterDrawer: handleFilterDrawer,
      },
      exportName: "MaintenanceTask",
      exportEndpoint: API_EXPORT_TO_EXCEL,
      exportPayload: exportPayload,
    }),
    [
      maintenanceList,
      columns,
      columnVisibilityModel,
      selectedColumn,
      advancedFilterValues,
      exportPayload,
      handleColumn,
      handleFilterDrawer,
    ]
  );

  const getMaintenanceList = (filterValues: any, searchQuery: string = "") => {
    if (!currentSiteId?.currentSiteId) return;

    let statutoryCompliance = null;
    if (filterValues?.statutoryCompliance) {
      statutoryCompliance = filterValues?.statutoryCompliance.map(
        (value: number) => {
          return value === 1 ? true : false;
        }
      );
    }

    let taskType = null;
    if (filterValues?.taskType) {
      taskType = filterValues?.taskType.map((value: number) => {
        return value === 1 ? true : false;
      });
    }
    const assetTypeId = searchParams.get("assetTypeId");
    const payload = {
      ...LIST_PAYLOAD,
      siteId: currentSiteId?.currentSiteId,
      searchQuery: searchQuery,
      assetTypeId: assetTypeId ? parseInt(assetTypeId) : 0,
      advancedFilterDto: {
        ...filterValues,
        statutoryCompliance: filterValues?.statutoryCompliance
          ? statutoryCompliance
          : null,
        taskType: filterValues?.taskType ? taskType : null,
      },
    };
    MaintenanceTaskList(payload)
      .then((res: any) => {
        let maintenanceWithId = res?.data?.maintenanceTasks?.length
          ? res?.data?.maintenanceTasks?.map(
              (maintenance: any, index: number) => {
                return {
                  ...maintenance,
                  levelOfRisk: maintenance?.levelOfRisk,
                  taskType: maintenance?.isInHouse ? IN_HOUSE : VENDOR,
                  id: maintenance?.id,
                  fieldId: index + 1,
                };
              }
            )
          : [];
        const getCategory = (str: string) => {
          if (/^\d+$/.test(str)) return 0;
          if (/^\d+\w*$/.test(str)) return 1;
          return 2;
        };

        maintenanceWithId = maintenanceWithId.sort((a: any, b: any) => {
          const catA = getCategory(a.assetType);
          const catB = getCategory(b.assetType);

          if (catA !== catB) return catA - catB;
          return a.assetType
            .toLowerCase()
            .localeCompare(b.assetType.toLowerCase());
        });

        setMaintenanceList(maintenanceWithId);
      })
      .catch((error) => {
        console.error("Error fetching maintenance tasks:", error);
        setMaintenanceList([]);
      });
  };

  const handleDelete = (row: any) => {
    if (disabled) return;
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteMaintenance = () => {
    if (!selectedRow?.id || disabled) return;
    setDisabled(true);

    DeleteMaintenanceTask(selectedRow?.id)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          getMaintenanceList(advancedFilterValues);
          showToast(
            t("maintenanceDeleted", { ns: ["maintenanceTasks"] }),
            "success"
          );
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), "error");
      })
      .finally(() => {
        setDisabled(false);
        setSelectedRow(null);
      });
  };

  const handleAdd = (_expand: boolean) => {
    getMaintenanceTaskAttributesOptions(INITIAL_MAINTENANCE_DATA);
  };

  const handleEdit = async (row: any) => {
    GetMaintenanceTaskById(row?.id).then((res: any) => {
      const data = {
        id: res?.data?.id,
        assetTypeId: res?.data?.assetTypeId,
        name: res?.data?.name,
        statutoryCompliance: res?.data?.statutoryCompliance,
        vendorId: res?.data?.vendorId,
        isInHouse: res?.data?.isInHouse,
        levelOfRiskId: res?.data?.levelOfRiskId,
        standardFrequencyId: res?.data?.standardFrequencyId,
      };
      getMaintenanceTaskAttributesOptions(data);
    });
  };

  // Permission check in handler
  const hasMaintenancePermission = useMemo(() => {
    if (!permissions) return null; // Still loading
    
    const isAdmin = permissions?.administrator?.read;
    const maintenancePerms = permissions?.maintenance;
    
    const hasAccess = 
      isAdmin || 
      maintenancePerms?.create ||
      maintenancePerms?.edit ||
      maintenancePerms?.delete ||
      maintenancePerms?.view ;
    
    return {
      Create: isAdmin || maintenancePerms?.create,
      Delete: isAdmin || maintenancePerms?.delete,
      Edit: isAdmin || maintenancePerms?.edit,
      View: isAdmin || maintenancePerms?.view,
      hasAnyAccess: hasAccess,
    };
  }, [permissions]);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      MaintenanceTaskColumn(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        let columns = getColumnPreferences(
          VISIBLE_COLUMN,
          JSON.parse(res?.data)
        );
        if (!columns.isSame) {
          handleColumn(columns.columnsEnabled);
        } else {
          setSelectedColumn(columns.columnsEnabled);
        }
      });

      fetchSavedFiltersAndData();
    }
  }, [
    t,
    i18n,
    defaultSite?.defaultSite,
    currentSiteId?.currentSiteId,
    searchParams,
  ]);

  const fetchSavedFiltersAndData = () => {
    if (!currentSiteId?.currentSiteId) return;

    const filterPayload = {
      siteId: currentSiteId?.currentSiteId,
      type: "MaintenanceTasks",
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
        getMaintenanceList(filtersToApply);
      })
      .catch((error) => {
        console.error("Error fetching saved filters:", error);
        getMaintenanceList(ADVANCED_FILTER);
      });
  };

  const handleResetAdvancedFilter = () => {
    handleApplyReset();
    const isSame =
      JSON.stringify(advancedFilterValues) === JSON.stringify(ADVANCED_FILTER);

    if (isSame) return;
    const filterPayload = {
      siteId: currentSiteId?.currentSiteId,
      name: "MaintenanceTasks",
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        getMaintenanceList(ADVANCED_FILTER);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });

    setAdvancedFilterValues(ADVANCED_FILTER);
  };

  const handleApplyAdvancedFilter = (data: any) => {
    const filterPayload = {
      siteId: currentSiteId?.currentSiteId,
      name: "MaintenanceTasks",
      filterJson: JSON.stringify(data),
    };
    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        showToast(t("filterSaved", { ns: ["maintenanceTasks"] }), SUCCESS);
        getMaintenanceList(data);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
    setFilterDrawerOpen(false);
  };

  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    disabled,
    selectedColumn,
    hasMaintenancePermission,
    maintenanceAttributes,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteMaintenance,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getMaintenanceList,
    filterDrawerOpen,
    advancedFilterValues,
    handleFilterDrawer,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  };
};

export default MaintenanceTaskHandler;