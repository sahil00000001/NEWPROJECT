import React, { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import i18n from "../../../core/i18n/i18n";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  DeleteFloor,
  FloorColumn,
  FloorListByBuildingId,
  GetBuildingAttributes,
  UpdateSitesColumn,
} from "../provider/SitesProvider";
import {
  BUILDINGS,
  FLOORS,
  INITIAL_ASSETFLOOR_DATA,
  ROOMS,
  SITES,
} from "../constants/SitesConstants";
import { showToast } from "../../../components/toast/Toast";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { setLocationData } from "../redux/AssetLocationRedux";

const FloorsHandler = ({ runEffects = false }: any) => {
  const { t } = useTranslation(["common", "sites", "floors"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [buildingId, setBuildingId] = useState<number | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sitenameParam, setSitenameParam] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const dispatch = useDispatch();
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [selectedBuildingName, setSelectedBuildingName] = useState<
    string | null
  >(null);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContentForAssets", { ns: ["floors"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "name",
        headerName: t("floorName", { ns: ["sites"] }),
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
        field: "buildingName",
        headerName: t("buildingName", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
    ],
    [t]
  );

  const actions = useMemo(
    () => ({ edit: true, delete: true, view: false, add: true }),
    []
  );

  const defaultSite = useSelector((store: RootState) => store.appState);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      FloorColumn(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        setSelectedColumn(JSON.parse(res?.data));
      });
    }
  }, [defaultSite?.defaultSite]);

  const columnVisibilityModel = React.useMemo(() => {
    if (selectedColumn) {
      return selectedColumn;
    }
  }, [selectedColumn]);

  const handleFloorColumn = (data: any) => {
    const payload = {
      type: "Floor",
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

  const getFloorsByBuildingId = useCallback(
    (buildingId: any) => {
      setBuildingId(buildingId);
      const payload = {
        siteName: defaultSite?.defaultSite,
        pageNumber: 1,
        pageSize: 1000,
        sortOrder: "",
        sortColumn: "",
        searchQuery: "",
        buildingId: buildingId,
      };
      setShowLoader(true);
      FloorListByBuildingId(payload).then((res: any) => {
        if (res === undefined) {
          setShowLoader(false);
        }
        // dispatch(setLocationData({ siteName: res.data.site.name }));
        // dispatch(setLocationData({ buildingName: res.data.building.name }));
        if (
          res &&
          res.data &&
          Array.isArray(res.data.floors) &&
          res.data.floors.length > 0
        ) {
          const floorswithId = res.data.floors.map(
            (data: any, index: number) => ({
              ...data,
              id: data.floorId,
              fieldId: index + 1,
            })
          );
          const buildingName =
            floorswithId.length > 0 ? floorswithId[0].buildingName : null;
          setSelectedBuildingName(buildingName);
          setItems(floorswithId);
        } else {
          setItems([]);
        }
        setShowLoader(false);
      });
    },
    [defaultSite?.defaultSite]
  );
  const buildingIdParam = searchParams.get("buildingId");

  const getAllBuildingAttributes = useCallback(
    (buildingIdParam: any, siteNameParam: string | null) => {
      const payload = {
        buildingId: buildingIdParam,
        floorId: null,
        roomId: null,
      };
      GetBuildingAttributes(payload).then((res: any) => {
        dispatch(setLocationData({ siteName: siteNameParam }));
        dispatch(setLocationData({ buildingName: res?.data?.buildingName }));
      });
    },
    []
  );

  useEffect(() => {
    const buildingIdParam = searchParams.get("buildingId");
    const siteNameParam = searchParams.get("sitename");
    setSitenameParam(siteNameParam);
    if (buildingIdParam) {
      getAllBuildingAttributes(buildingIdParam, siteNameParam);
    }
  }, [searchParams, getAllBuildingAttributes]);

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
            path: `${BUILDINGS}?sitename=${sitenameParam}`,
            isActive: true,
          },
          {
            value: t("floors", { ns: ["sites"] }),
            path: `${FLOORS}`,
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, sitenameParam, defaultSite?.defaultSite]
  );

  const handleDialogCancel = useCallback(() => {
    setConfirmationOpen(false);
  }, []);

  const floorsTableInfo = {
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
      updateColumns: handleFloorColumn,
    },
    exportName: "Floor",
  };

  useEffect(() => {
    const checkAndRedirect = () => {
      const siteName = searchParams.get("sitename");
      const buildingId = searchParams.get("buildingId");

      let targetUrl = "";

      if (!siteName) {
        targetUrl = `${SITES}`;
      } else if (!buildingId) {
        targetUrl = `${BUILDINGS}?sitename=${siteName}`;
      }

      if (targetUrl) {
        navigate(targetUrl);
      } else if (buildingId && defaultSite?.defaultSite) {
        getFloorsByBuildingId(parseInt(buildingId, 10));
      }
    };

    checkAndRedirect();
  }, [searchParams, navigate, getFloorsByBuildingId, defaultSite?.defaultSite]);

  const handleFloorClick = useCallback(
    (floorId: number, floorName: string) => {
      dispatch(setLocationData({ floorName }));
      const currentBuildingId = searchParams.get("buildingId");
      const currentSiteName = searchParams.get("sitename");

      if (currentSiteName && currentBuildingId) {
        navigate(
          `${ROOMS}?sitename=${currentSiteName}&buildingId=${currentBuildingId}&floorId=${floorId}`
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
  const handleDeleteFloor = useCallback(() => {
    setDisabled(true);
    DeleteFloor(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        if (runEffects && buildingIdParam) {
          const id = parseInt(buildingIdParam, 10);
          getFloorsByBuildingId(id);
        }
        showToast(t("floorDeleted", { ns: ["floors"] }), "success");
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  }, [selectedRow, runEffects, buildingIdParam, getFloorsByBuildingId, t]);
  const handleAdd = (expand: boolean) => {
    let initialBuildingFormState = INITIAL_ASSETFLOOR_DATA;
    if (buildingId !== null) {
      initialBuildingFormState.buildingId = buildingId;
    } else {
      initialBuildingFormState.buildingId = 0;
    }
    setInitialValue(initialBuildingFormState);
    setDrawerOpen(expand);
  };
  const handleEdit = (row: any) => {
    setInitialValue({
      floorId: row?.floorId,
      name: row?.name,
      description: row?.description,
      buildingId: buildingId,
    });
    setDrawerOpen(true);
  };
  const buildingDetails = {
    siteName: sitenameParam,
    buildingName: selectedBuildingName,
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasReadRoomPermission = React.useMemo(() => {
    return permissions.rooms?.read;
  }, [permissions]);
  const hasFloorPermission = React.useMemo(() => {
    return {
      Create: permissions.floors?.create,
      Delete: permissions.floors?.delete,
      Edit: permissions.floors?.edit,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    floorsTableInfo,
    confirmationOpen,
    showLoader,
    drawerOpen,
    buildingId,
    items,
    disabled,
    deleteDialogOpen,
    selectedRow,
    dialogDeleteContent,
    initialValue,
    buildingDetails,
    hasReadRoomPermission,
    hasFloorPermission,
    handleEdit,
    setConfirmationOpen,
    setDrawerOpen,
    handleDialogCancel,
    getFloorsByBuildingId,
    handleFloorClick,
    setItems,
    handleDelete,
    handleDeleteFloor,
    setDeleteDialogOpen,
    handleAdd,
  };
};

export default FloorsHandler;
