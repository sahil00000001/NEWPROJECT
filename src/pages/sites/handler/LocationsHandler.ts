import React, { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import {
  DeleteLocation,
  GetLocationsByRoomId,
  GetBuildingAttributes,
  UpdateSitesColumn,
  LocationColumn,
} from "../provider/SitesProvider";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BUILDINGS,
  FLOORS,
  INITIAL_ASSETLOCATION_DATA,
  LOCATIONS,
  ROOMS,
  SITES,
} from "../constants/SitesConstants";
import { showToast } from "../../../components/toast/Toast";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { setLocationData } from "../redux/AssetLocationRedux";

const LocationsHandler = ({ runEffects = false }: any) => {
  const { t } = useTranslation(["common", "sites", "locations"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [searchParams] = useSearchParams();
  const [BuildingId, setBuildingId] = useState<string | null>(null);
  const [FloorId, setSetFloorId] = useState<string | null>(null);
  const [siteName, setSiteName] = useState<string | null>(null);
  const navigate = useNavigate();
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [roomId, setRoomId] = useState<number | null>(null);
  const dispatch = useDispatch();
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContentForAssets", { ns: ["locations"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const roomIdParam = searchParams.get("roomId");

  const defaultSite = useSelector((store: RootState) => store.appState);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      LocationColumn(defaultSite?.defaultSite, {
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

  const handleUserColumn = (data: any) => {
    const payload = {
      type: "Locations",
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
        headerName: t("locationName", { ns: ["sites"] }),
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
        field: "clientLocationAlias",
        headerName: t("clientLocationAlias", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "siteLocationAlias",
        headerName: t("siteLocationAlias", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "roomName",
        headerName: t("roomName", { ns: ["sites"] }),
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
  const getLocationsByRoomId = useCallback(
    (roomId: any) => {
      setRoomId(roomId);
      const payload = {
        siteName: defaultSite?.defaultSite,
        pageNumber: 1,
        pageSize: 1000,
        sortOrder: "",
        sortColumn: "",
        searchQuery: "",
        roomId: roomId,
      };
      setShowLoader(true);
      GetLocationsByRoomId(payload).then((res: any) => {
        if (res === undefined) {
          setShowLoader(false);
        }

        if (
          res &&
          res.data &&
          Array.isArray(res.data.locations) &&
          res.data.locations.length > 0
        ) {
          const locationswithId = res.data.locations.map(
            (data: any, index: number) => ({
              ...data,
              id: data.locationId,
              fieldId: index + 1,
            })
          );
          setItems(locationswithId);
        } else {
          setItems([]);
        }
        setShowLoader(false);
      });
    },
    [defaultSite?.defaultSite]
  );

  const getAllBuildingAttributes = useCallback(
    (
      buildingIdParam: any,
      siteNameParam: string | null,
      floorIdParam: string | null,
      roomIdParam: string | null
    ) => {
      const payload = {
        buildingId: buildingIdParam,
        floorId: floorIdParam,
        roomId: roomIdParam,
      };
      GetBuildingAttributes(payload).then((res: any) => {
        dispatch(setLocationData({ siteName: siteNameParam }));
        dispatch(setLocationData({ buildingName: res?.data?.buildingName }));
        dispatch(setLocationData({ floorName: res?.data?.floorName }));
        dispatch(setLocationData({ roomName: res?.data?.roomName }));
      });
    },
    []
  );

  useEffect(() => {
    const buildingIdParam = searchParams.get("buildingId");
    const siteNameParam = searchParams.get("sitename");
    const floorIdParam = searchParams.get("floorId");
    const roomIdParam = searchParams.get("roomId");
    if (buildingIdParam) {
      getAllBuildingAttributes(
        buildingIdParam,
        siteNameParam,
        floorIdParam,
        roomIdParam
      );
    }
  }, [searchParams, getAllBuildingAttributes]);

  useEffect(() => {
    setBuildingId(searchParams.get("buildingId"));
    setSiteName(searchParams.get("sitename"));
    setSetFloorId(searchParams.get("floorId"));
    if (runEffects && roomIdParam && defaultSite?.defaultSite) {
      const roomId = parseInt(roomIdParam, 10);
      getLocationsByRoomId(roomId);
    }
  }, [runEffects, roomIdParam, defaultSite?.defaultSite, getLocationsByRoomId]);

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
            path: `${BUILDINGS}?sitename=${siteName}`,
            isActive: true,
          },
          {
            value: t("floors", { ns: ["sites"] }),
            path: `${FLOORS}?sitename=${siteName}&buildingId=${BuildingId}`,
            isActive: true,
          },
          {
            value: t("rooms", { ns: ["sites"] }),
            path: `${ROOMS}?sitename=${siteName}&buildingId=${BuildingId}&floorId=${FloorId}`,
            isActive: true,
          },
          {
            value: t("locations", { ns: ["sites"] }),
            path: `${LOCATIONS}`,
            isActive: false,
          },
        ],
      },
    ],
    [t, FloorId, BuildingId, siteName, defaultSite?.defaultSite]
  );

  const handleDialogCancel = useCallback(() => {
    setConfirmationOpen(false);
  }, []);

  const locationsTableInfo = {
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
      updateColumns: handleUserColumn,
    },
    exportName: "Locations",
  };

  useEffect(() => {
    const checkAndRedirect = () => {
      const siteName = searchParams.get("sitename");
      const buildingId = searchParams.get("buildingId");
      const floorId = searchParams.get("floorId");
      const roomId = searchParams.get("roomId");

      let targetUrl = "";

      if (!siteName) {
        targetUrl = `${SITES}`;
      } else if (!buildingId) {
        targetUrl = `${BUILDINGS}?sitename=${siteName}`;
      } else if (!floorId) {
        targetUrl = `${FLOORS}?sitename=${siteName}&buildingId=${buildingId}`;
      } else if (!roomId) {
        targetUrl = `${ROOMS}?sitename=${siteName}&buildingId=${buildingId}&floorId=${floorId}`;
      }

      if (targetUrl) {
        navigate(targetUrl);
      }

      setBuildingId(buildingId);
      setSiteName(siteName);
      setSetFloorId(floorId);
    };

    checkAndRedirect();
  }, [searchParams, navigate, getLocationsByRoomId]);
  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };
  const handleDeleteLocation = useCallback(() => {
    setDisabled(true);
    DeleteLocation(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        if (runEffects && roomIdParam) {
          const id = parseInt(roomIdParam, 10);
          getLocationsByRoomId(id);
        }
        showToast(t("locationDeleted", { ns: ["locations"] }), "success");
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  }, [selectedRow, runEffects, roomIdParam, getLocationsByRoomId, t]);
  const handleAdd = (expand: boolean) => {
    let initialBuildingFormState = INITIAL_ASSETLOCATION_DATA;
    if (roomIdParam !== null) {
      const id = parseInt(roomIdParam, 10);
      initialBuildingFormState.roomId = id;
    } else {
      initialBuildingFormState.roomId = 0;
    }
    setInitialValue(initialBuildingFormState);
    setDrawerOpen(expand);
  };
  const handleEdit = (row: any) => {
    setInitialValue({
      locationId: row?.locationId,
      name: row?.name,
      siteLocationAlias: row?.siteLocationAlias,
      clientLocationAlias: row?.clientLocationAlias,
      description: row?.description,
      roomId: roomId,
    });
    setDrawerOpen(true);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasLocationPermission = React.useMemo(() => {
    return {
      Create: permissions.locations?.create,
      Delete: permissions.locations?.delete,
      Edit: permissions.locations?.edit,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    locationsTableInfo,
    confirmationOpen,
    showLoader,
    drawerOpen,
    dialogDeleteContent,
    disabled,
    deleteDialogOpen,
    selectedRow,
    initialValue,
    roomId,
    hasLocationPermission,
    handleDeleteLocation,
    setDeleteDialogOpen,
    setConfirmationOpen,
    setDrawerOpen,
    handleDialogCancel,
    getLocationsByRoomId,
    handleAdd,
    handleEdit,
    handleDelete,
  };
};

export default LocationsHandler;
