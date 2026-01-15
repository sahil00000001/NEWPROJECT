import React, { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import i18n from "../../../core/i18n/i18n";
import {
  BuildingsListBySiteName,
  DeleteBuilding,
  UpdateSitesColumn,
  BuildingColumn,
} from "../provider/SitesProvider";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  BUILDINGS,
  FLOORS,
  INITIAL_ASSETBUILDING_DATA,
  SITES,
} from "../constants/SitesConstants";
import { showToast } from "../../../components/toast/Toast";
import { useDispatch, useSelector } from "react-redux";
import { setLocationData } from "../redux/AssetLocationRedux";
import { RootState } from "../../../store/Store";

// import { useSelector } from "react-redux";

const BuildingsHandler = ({ runEffects = false }: any) => {
  const { t } = useTranslation(["common", "sites", "buildings"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [siteName, setSiteName] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const dispatch = useDispatch();
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const defaultSite = useSelector((store: any) => store.appState);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContentForAssets", { ns: ["buildings"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      BuildingColumn(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        setSelectedColumn(JSON.parse(res?.data));
      });
    }
  }, []);

  const columnVisibilityModel = React.useMemo(() => {
    if (selectedColumn) {
      return selectedColumn;
    }
  }, [selectedColumn]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "Building",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateSitesColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "name",
        headerName: t("buildingName", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "description",
        headerName: t("description", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "siteName",
        headerName: t("siteName", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
    ],
    [t]
  );
  const siteIdParam = searchParams.get("sitename");
  const location = useLocation();
  const siteId = useSelector(
    (state: RootState) => state.assetLocationState.locationData.siteId
  );
  const actions = useMemo(
    () => ({ edit: true, delete: true, view: false, add: true }),
    []
  );
  const getBuildingsBySitename = useCallback((siteName: any) => {
    setSiteName(siteName);
    const payload = {
      siteName: siteName,
      pageNumber: 1,
      pageSize: 1000,
      sortOrder: "",
      sortColumn: "",
      searchQuery: "",
    };
    setShowLoader(true);
    BuildingsListBySiteName(payload, {
      showToastOn404: false,
    }).then((res: any) => {
      if (res === undefined) {
        setShowLoader(false);
        setItems([]);
      }
      if (Number(siteId) === 0 && res.data.site) {
        dispatch(setLocationData({ siteId: res.data.site.id }));
      }

      dispatch(setLocationData({ siteName: res.data.site.name }));
      if (
        res &&
        res.data &&
        Array.isArray(res.data.buildings) &&
        res.data.buildings.length > 0
      ) {
        const buildingswithId = res.data.buildings.map(
          (data: any, index: number) => ({
            ...data,
            id: data.buildingId,
            fieldId: index + 1,
          })
        );
        setItems(buildingswithId);
      } else {
        setShowLoader(false);
        setItems([]);
      }
      setShowLoader(false);
    });
  }, []);

  useEffect(() => {
    if (siteIdParam) {
      getBuildingsBySitename(siteIdParam);
    } else if (runEffects) {
      getBuildingsBySitename(siteIdParam);
    } else {
      navigate(`${SITES}`);
    }
  }, [getBuildingsBySitename, location.search]);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        isActive: true,
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        children: [
          {
            value: t("administration", { ns: ["sites"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("sites", { ns: ["sites"] }),
            path: `${SITES}`,
            isActive: true,
          },
          {
            value: t("buildings", { ns: ["sites"] }),
            path: `${BUILDINGS}`,
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const handleDialogCancel = useCallback(() => {
    setConfirmationOpen(false);
  }, []);

  const handleBuildingClick = useCallback(
    (buildingId: number, buildingName: string) => {
      dispatch(setLocationData({ buildingName }));
      const currentSiteName = searchParams.get("sitename");
      if (currentSiteName) {
        navigate(
          `${FLOORS}?sitename=${currentSiteName}&buildingId=${buildingId}`
        );
      } else {
        const event = new Event("popstate");
        window.dispatchEvent(event);
      }
    },
    [navigate, searchParams]
  );

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };
  const handleDeleteBuilding = () => {
    setDisabled(true);
    DeleteBuilding(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        if (siteIdParam) {
          getBuildingsBySitename(siteIdParam);
        }
        showToast(t("buildingDelete", { ns: ["buildings"] }), "success");
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const buildingsTableInfo = {
    data: items,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: true,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
    columnVisibilityModel: columnVisibilityModel,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "Building",
  };

  const handleAdd = (expand: boolean) => {
    let initialBuildingFormState = INITIAL_ASSETBUILDING_DATA;
    initialBuildingFormState.siteId = Number(siteId);
    setInitialValue(initialBuildingFormState);
    setDrawerOpen(expand);
  };
  const handleEdit = (row: any) => {
    setInitialValue({
      buildingId: row?.buildingId,
      name: row?.name,
      description: row?.description,
      buildingContact: row?.buildingContact,
      gpsCoordinates: row?.gpsCoordinates,
      siteId: siteId,
    });
    setDrawerOpen(true);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasReadFloorPermission = React.useMemo(() => {
    return permissions.floors?.read;
  }, [permissions]);
  const hasBuildingPermission = React.useMemo(() => {
    return {
      Create: permissions.buildings?.create,
      Delete: permissions.buildings?.delete,
      Edit: permissions.buildings?.edit,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    buildingsTableInfo,
    confirmationOpen,
    showLoader,
    drawerOpen,
    deleteDialogOpen,
    selectedRow,
    initialValue,
    siteId,
    siteIdParam,
    disabled,
    dialogDeleteContent,
    hasReadFloorPermission,
    hasBuildingPermission,
    siteName,
    setConfirmationOpen,
    setDrawerOpen,
    handleDialogCancel,
    handleBuildingClick,
    getBuildingsBySitename,
    handleDelete,
    handleDeleteBuilding,
    setDeleteDialogOpen,
    handleAdd,
    handleEdit,
  };
};

export default BuildingsHandler;
