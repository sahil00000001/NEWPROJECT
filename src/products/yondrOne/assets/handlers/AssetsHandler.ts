import React, { useEffect, useMemo, useState } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { GridRenderCellParams } from "@mui/x-data-grid";
import dayjs from "dayjs";
import {
  AssetsList,
  AssetsAttributes,
  DeleteAsset,
  UpdateAssetColumn,
  AssetColumn,
  getAdvanceFilter,
  SaveAdvanceFilter,
  getGraphValue,
} from "../providers/AssetRegisterProviders";
import {
  ITableInfo,
  IData,
  IAsset,
  ParentAssetList,
} from "../modal/AssetsInterface";
import i18n from "../../../../core/i18n/i18n";
import {
  ERROR,
  ADVANCED_FILTER,
  SUCCESS,
  VISIBLE_COLUMN,
  // GRAPH_PARAMS,
} from "../constants/AssetsConstants";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";
import { useLocation } from "react-router-dom";
//import AdvancedFilterHandler from "./AdvancedFilter";
import { palette } from "../../../../theme/palette";
// import { useConfig } from "../../../../config/ConfigProvider";
import { getColumnPreferences } from "../../../../core/utilities/Misc";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const AssetRegisterHandler = ({ handleCancelNew, onSubmitSuccess }: any) => {
  const colors = palette();
  const { t } = useTranslation(["common", "assetregister"]);
  const urlLocation = useLocation();
  //const { handleApplyReset } = AdvancedFilterHandler({});
  const currentLocation = urlLocation.pathname?.split("/")[1];
  const defaultSite = useSelector((store: any) => store.appState);
  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );
  const permissions = useSelector((state: any) => state.appState.permissions);
  // const { config } = useConfig();

  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [assetOptions, setAssetOptions] = useState<any>([]);
  const [initialRow, setInitialRow] = useState<number>(0);
  const [parentAssetList, _setParentAssetList] = useState<ParentAssetList[]>(
    []
  );
  const [disabled, setDisabled] = useState<boolean>(false);
  const [location, setLocation] = useState<string>("");
  const [parentAsset, setParentAsset] = useState<string>("");
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [menuWidth, setMenuWidth] = React.useState<number>(0);
  const open = Boolean(anchorEl);

  const handleCancelClick = () => {
    setDrawerOpen(false);
    handleCancelNew();
  };
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [selectedColumn, setSelectedColumn] = useState<object>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [openView, setOpenView] = useState<boolean>(false);
  const [validationWarnings, setValidationWarnings] = useState<any>([]);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
    const getCurrentSiteName = () => {
    return localStorage.getItem("siteName") || currentLocation || defaultSite?.defaultSite;
  };
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);
  const [payload, setPayload] = useState<any>({
    siteName:
      getCurrentSiteName(),
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "asc",
    sortColumn: "assetName",
    searchQuery: "",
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
      Export: permissions.assets?.Export,
      View: permissions.assets?.read,
    };
  }, [permissions]);

  const abortControllerRef = React.useRef<AbortController | null>(null);

  const [chartOption, setChartOption] = useState<any>(null);

  // Load columns first, then fetch assets list
  useEffect(() => {
    if (currentSiteId !== 0) {
      const loadData = async () => {
        await getColumns();
        getAssetsList(payload, ADVANCED_FILTER);
      };
      loadData();
    }
  }, [currentSiteId, t, i18n.language]);

  // Update table columns when translation or site changes
  useEffect(() => {
    setAssetsTableInfo((prev: any) => ({
      ...prev,
      columns: columns,
    }));
  }, [t, i18n, defaultSite]);
  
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

  const getColumns = async () => {
    const currentSiteName = defaultSite?.defaultSite;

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
    }
  };

  const handleAssetColumn = async (data: any) => {
    const previousColumnState = { ...selectedColumn };
    const currentSiteName = defaultSite?.defaultSite;

    const payload = {
      type: "Assets",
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

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (buttonRef.current) {
      setMenuWidth(buttonRef.current.offsetWidth);
    }
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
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
            value: t("Assets", { ns: ["assetregister"] }),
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

  const columns: GridColDef[] = [
    {
      field: "maintenancePlan",
      headerName: t("Maintenance Plan", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      width: 160,

      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "siteAssetAlias",
      headerName: t("siteAssetAlias", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "clientAssetAlias",
      headerName: t("clientAssetAlias", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "assetType",
      headerName: t("assetType", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 160,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "plantType",
      headerName: t("plantType", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 160,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "location",
      headerName: t("Location", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 140,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "building",
      headerName: t("building/floor/room", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 240,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "assetCondition",
      headerName: t("assetCondition", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 230,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "siteLocationAlias",
      headerName: t("siteLocationAlias", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 230,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "clientLocationAlias",
      headerName: t("clientLocationAlias", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 220,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "assetPurchasePrice",
      headerName:
        t(`assetPurchasePrice`, { ns: ["assetregister"] }) +
        " " +
        `(${currencySymbol ? currencySymbol : ""})`,
      headerClassName: "super-theme--header",

      width: 230,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "assetRating",
      headerName: t("assetRating", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 180,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "refrigerantQtyKg",
      headerName: t("refrigerantQtyKg", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 190,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "refrigerantType",
      headerName: t("refrigerantType", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "capacityType",
      headerName: t("capacityType", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 180,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "capacity",
      headerName: t("Capacity", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 140,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "capacityMetric",
      headerName: t("capacityMetric", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 190,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "manufacturer",
      headerName: t("manufacturer", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 180,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "modelNo",
      headerName: t("modelNo", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 180,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "serialNumber",
      headerName: t("serialNumber", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 180,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "warrantyStartDate",
      headerName: t("warrantyStartDate", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 220,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        if (params?.value) {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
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
      field: "warrantyEndDate",
      headerName: t("warrantyEndDate", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 220,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        if (params?.value) {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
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
      field: "installDate",
      headerName: t("installDate", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 200,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        if (params?.value) {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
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
      field: "deactivateDate",
      headerName: t("deactivateDate", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 220,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
      renderCell: (params: GridRenderCellParams) => {
        if (params?.value) {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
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
      field: "annualisedFailureRate",
      headerName: t("annualisedFailureRate", {
        ns: ["assetregister"],
      }),
      headerClassName: "super-theme--header",

      width: 240,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "expectedLifeCycleInYears",
      headerName: t("expectedLifeCycleInYears", {
        ns: ["assetregister"],
      }),
      headerClassName: "super-theme--header",

      width: 260,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "replacementYear",
      headerName: t("replacementYear", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 220,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "adjustedYearOfReplacement",
      headerName: t("adjustedYearOfReplacement", {
        ns: ["assetregister"],
      }),
      headerClassName: "super-theme--header",

      width: 280,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
    {
      field: "sku",
      headerName: t("sku", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      width: 160,

      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },

    {
      field: "comments",
      headerName: t("Comments", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",

      width: 160,
      sortable: true,
      filterable: true,
      disableColumnMenu: false,
    },
  ];

  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };
  const handleFilterDrawer = (expand: boolean) => {
    if (!assetOptions || Object.keys(assetOptions).length === 0) {
      getAssetAttributes();
    }
    setFilterDrawerOpen(expand);
  };

  const [assetsTableInfo, setAssetsTableInfo] = useState<ITableInfo>({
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

  const getAssetsList = (payload: any, ADVANCED_FILTER: any) => {
    if (!currentSiteId) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const filterPayload = {
      siteId: currentSiteId,
      type: "Assets",
    };

    getAdvanceFilter(filterPayload, {
      signal: abortControllerRef.current.signal,
    })
      .then((res: any) => {
        let updatedFilter = {};

        const parsedData = res?.data ? JSON.parse(res.data) : null;

        const hasDeepValue = (obj: any): boolean => {
          if (obj === null || obj === undefined || obj === "") return false;

          if (typeof obj === "object" && !Array.isArray(obj)) {
            return Object.values(obj).some((val) => hasDeepValue(val));
          }

          return true;
        };

        if (hasDeepValue(ADVANCED_FILTER)) {
          updatedFilter = ADVANCED_FILTER;
        } else if (hasDeepValue(parsedData)) {
          updatedFilter = parsedData;
        } else {
          updatedFilter = ADVANCED_FILTER;
        }

        const finalPayload = {
          ...payload,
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

        const updatedData = {
          ...finalPayload?.advancedFilterDto,
          statutoryCompliance:
            finalPayload?.advancedFilterDto?.statutoryCompliance === true
              ? 2
              : finalPayload?.advancedFilterDto?.statutoryCompliance === false
              ? 1
              : null,
          businessCritical:
            finalPayload?.advancedFilterDto?.businessCritical === true
              ? 1
              : finalPayload?.advancedFilterDto?.businessCritical === false
              ? 2
              : null,
        };

        setAdvancedFilterValues(updatedData);
        return AssetsList(finalPayload);
      })
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount);

        if (res?.data?.assets) {
          const assetWithId = res.data.assets.map(
            (asset: IAsset, index: number) => {
              const formattedLocation = [
                asset.building,
                asset.floor,
                asset.room,
              ]
                .filter(Boolean)
                .join(" / ");

              return {
                ...asset,
                id: asset.assetId,
                fieldId: index + 1,
                building: formattedLocation,
              };
            }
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
      })
      .catch((err: any) => {
        if (err.name !== "AbortError") {
          console.error("Error fetching asset list:", err?.message || err);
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

  const getAssetAttributes = () => {
    const attributesPayload = {
      siteName: defaultSite?.defaultSite,
    };
    AssetsAttributes(attributesPayload, defaultSite?.defaultSite).then(
      (res: any) => {
        setAssetOptions(res?.data ?? []);
      }
    );
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  };
  const handleAssetDelete = () => {
    setDisabled(true);
    setConfirmationOpen(false);
    DeleteAsset(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        getAssetsList(payload, ADVANCED_FILTER);
        showToast(t("assetdeleted", { ns: ["assetregister"] }), SUCCESS);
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
    getAssetsList(payload, ADVANCED_FILTER);
  };
  const handleCancelDialog = () => {
    setOpenDialog(false);
    handleCancelNew();
  };
  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleAdd = (expand: boolean) => () => {
    getAssetAttributes();
    setDrawerOpen(expand);
    setLocation("");
    setInitialRow(0);
  };

  const handleEdit = (row: IData) => {
    getAssetAttributes();
    setInitialRow(row?.assetId);
    setLocation(row?.location);
    setParentAsset(row?.parentAsset);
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
      siteName: localStorage.getItem("siteName") || defaultSite?.defaultSite,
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
    };

    if (event === "sort" || event === "pagination" || event === "search") {
      const updatedData = {
        ...advancedFilterValues,
        statutoryCompliance:
          advancedFilterValues?.statutoryCompliance === true
            ? 2
            : advancedFilterValues?.statutoryCompliance === false
            ? 1
            : null,
        businessCritical:
          advancedFilterValues?.businessCritical === true
            ? 1
            : advancedFilterValues?.businessCritical === false
            ? 2
            : null,
      };

      getAssetsList(payloadData, updatedData);
    }
  };

  const handleAssetDetails = (id: number) => {
    // const siteName = defaultSite?.defaultSite || localStorage.getItem("siteName");
    const route = `/${getCurrentSiteName()}/Maintenance/AssetDetails?assetId=${id}&siteName=${getCurrentSiteName()}`;
    window.open(route, "_blank");
  };
  const handleResetAdvancedFilter = () => {
    const filterPayload = {
      siteId: currentSiteId,
      name: "Assets",
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };

    SaveAdvanceFilter(filterPayload).then((res: any) => {
      if (res?.status === 201) {
        getAssetsList(payload, ADVANCED_FILTER);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
    setAdvancedFilterValues(ADVANCED_FILTER);
    //  getAssetsList(payload, ADVANCED_FILTER);
  };

  const handleApplyAdvancedFilter = (data: any) => {
    const updatedData = {
      ...data,
      statutoryCompliance:
        data?.statutoryCompliance === 2 ? true : data?.statutoryCompliance === 1 ? false : null,
      businessCritical:
        data?.businessCritical === 1
          ? true
          : data?.businessCritical === 2
          ? false
          : null,
      warrantyStart: {
        start: data?.warrantyStart?.start
          ? dayjs(data?.warrantyStart?.start).format("YYYY-MM-DD").split("T")[0]
          : null,
        end: data?.warrantyStart?.end
          ? dayjs(data?.warrantyStart?.end).format("YYYY-MM-DD").split("T")[0]
          : null,
      },
      warrantyEnd: {
        start: data?.warrantyEnd?.start
          ? dayjs(data?.warrantyEnd?.start).format("YYYY-MM-DD").split("T")[0]
          : null,
        end: data?.warrantyEnd?.end
          ? dayjs(data?.warrantyEnd?.end).format("YYYY-MM-DD").split("T")[0]
          : null,
      },
      installDate: {
        start: data?.installDate?.start
          ? dayjs(data?.installDate?.start).format("YYYY-MM-DD").split("T")[0]
          : null,
        end: data?.installDate?.end
          ? dayjs(data?.installDate?.end).format("YYYY-MM-DD").split("T")[0]
          : null,
      },
    };

    const filterPayload = {
      siteId: currentSiteId,
      name: "Assets",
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

  const handleCloseModal = () => {
    setOpenView(false);
  };

  const handleOpenLifecycleGraph = (assetId: number) => {
    getGraphValue(assetId).then((res: any) => {
      if (res?.status === 200) {
        setValidationWarnings(res?.data?.validationWarnings);
        const {
          calculatedReplacementYear,
          assetAgeInYears,
          remainingLifeInYears,
          deactivationDate,
        } = res.data;

        const chartOption = generateChartOption(
          calculatedReplacementYear,
          assetAgeInYears,
          remainingLifeInYears,
          deactivationDate
        );
        setChartOption(chartOption);
        setSelectedRow(assetId);
        setOpenView(true);
      } else {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      }
    });
  };

  const generateChartOption = (
    calculatedReplacementYear: number,
    assetAgeInYears: number,
    remainingLifeInYears: number,
    deactivationDate?: string // optional param for deactivation handling
  ) => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - assetAgeInYears;
    const endYear = calculatedReplacementYear;

    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) =>
      (startYear + i).toString()
    );

    const assetAgeData = years.map((_year, i) => assetAgeInYears + i);
    const remainingLifeData = years.map((_year, i) =>
      remainingLifeInYears - i >= 0 ? remainingLifeInYears - i : 0
    );

    // Optional marker line for deactivation
    const markLine = deactivationDate
      ? [
          {
            name: "Deactivation",
            xAxis: new Date(deactivationDate).getFullYear().toString(),
            label: {
              formatter: "Deactivation",
            },
            lineStyle: {
              type: "dashed",
              color: colors.common.red,
            },
          },
        ]
      : [];

    return {
      title: {
        text: "",
      },
      tooltip: {
        trigger: "axis",
      },
      legend: {
        data: [
          t("AssetAge", { ns: ["common", "assetregister"] }),
          t("RemainingLife", { ns: ["common", "assetregister"] }),
        ],
      },
      xAxis: {
        type: "category",
        data: years,
      },
      yAxis: {
        type: "value",
        name: "Years",
      },
      series: [
        {
          name: t("AssetAge", { ns: ["common", "assetregister"] }),
          type: "line",
          data: assetAgeData,
        },
        {
          name: t("RemainingLife", { ns: ["common", "assetregister"] }),
          type: "line",
          data: remainingLifeData,
          markLine: {
            data: markLine,
          },
        },
      ],
    };
  };

  return {
    items,
    disabled,
    anchorEl,
    buttonRef,
    open,
    menuWidth,
    onSubmitSuccess,
    openDialog,
    dialogCancelContent,
    breadcrumbs,
    assetsTableInfo,
    drawerOpen,
    confirmationOpen,
    dialogContent,
    parentAssetList,
    selectedRow,
    initialRow,
    assetOptions,
    totalCount,
    payload,
    location,
    paginationOptions,
    selectedColumn,
    sorting,
    hasAssetsPermission,
    parentAsset,
    filterDrawerOpen,
    advancedFilterValues,
    openView,
    chartOption,
    validationWarnings,
    getAssetsList,
    handleAdd,
    handleDialogClose,
    handleCancelDialog,
    handleClose,
    handleClick,
    setDrawerOpen,
    handleAssetDelete,
    handleDialogCancel,
    handleCancelClick,
    DeleteAsset,
    handleDelete,
    handleEdit,
    handleOnSubmitSuccess,
    handleCancel,
    handleTableChanges,
    handleAssetDetails,
    handleFilterDrawer,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
    handleCloseModal,
    handleOpenLifecycleGraph,
  };
};

export default AssetRegisterHandler;
