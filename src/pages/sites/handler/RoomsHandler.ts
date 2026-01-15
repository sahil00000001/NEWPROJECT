import React, { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  DeleteRoom,
  GetRoomsByFloorId,
  GetBuildingAttributes,
  UpdateSitesColumn,
  RoomColumn,
} from "../provider/SitesProvider";
import {
  BUILDINGS,
  FLOORS,
  INITIAL_ASSETROOM_DATA,
  LOCATIONS,
  ROOMS,
  SITES,
} from "../constants/SitesConstants";
import { showToast } from "../../../components/toast/Toast";

import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { setLocationData } from "../redux/AssetLocationRedux";
const RoomsHandler = ({ runEffects = false }: any) => {
  const { t } = useTranslation(["common", "sites"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [BuildingId, setBuildingId] = useState<string | null>(null);
  const [FloorId, setSetFloorId] = useState<string | null>(null);
  const [floorId, setSetFloorsId] = useState<number | null>(null);
  const [siteName, setSiteName] = useState<string | null>(null);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const dispatch = useDispatch();
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContentForAssets", { ns: ["rooms"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const floorIdParam = searchParams.get("floorId");
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "name",
        headerName: t("roomName", { ns: ["sites"] }),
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
        field: "floorName",
        headerName: t("floorName", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
    ],
    [t]
  );
  const defaultSite = useSelector((store: RootState) => store.appState);

  const actions = useMemo(
    () => ({ edit: true, delete: true, view: false, add: true }),
    []
  );

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      RoomColumn(defaultSite?.defaultSite, {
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
      type: "Rooms",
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

  const getRoomsByFloorId = useCallback(
    (floorId: any) => {
      setSetFloorsId(floorId);
      const payload = {
        siteName: defaultSite?.defaultSite,
        pageNumber: 1,
        pageSize: 1000,
        sortOrder: "",
        sortColumn: "",
        searchQuery: "",
        floorId: floorId,
      };
      setShowLoader(true);
      GetRoomsByFloorId(payload)
        .then((res: any) => {
          if (res === undefined) {
            setShowLoader(false);
          }
          if (
            res &&
            res.data &&
            Array.isArray(res.data.rooms) &&
            res.data.rooms.length > 0
          ) {
            const roomwithId = res.data.rooms.map(
              (data: any, index: number) => ({
                ...data,
                id: data.roomId,
                fieldId: index + 1,
              })
            );
            setItems(roomwithId);
          } else {
            setItems([]);
          }
          setShowLoader(false);
        })
        .catch((_error) => {
          setShowLoader(false);
          setItems([]);
        });
    },
    [defaultSite?.defaultSite]
  );

  const getAllBuildingAttributes = useCallback(
    (
      buildingIdParam: any,
      siteNameParam: string | null,
      floorIdParam: string | null
    ) => {
      const payload = {
        buildingId: buildingIdParam,
        floorId: floorIdParam,
        roomId: null,
      };
      GetBuildingAttributes(payload).then((res: any) => {
        dispatch(setLocationData({ siteName: siteNameParam }));
        dispatch(setLocationData({ buildingName: res?.data?.buildingName }));
        dispatch(setLocationData({ floorName: res?.data?.floorName }));
      });
    },
    []
  );

  useEffect(() => {
    const buildingIdParam = searchParams.get("buildingId");
    const siteNameParam = searchParams.get("sitename");
    const floorIdParam = searchParams.get("floorId");
    if (buildingIdParam) {
      getAllBuildingAttributes(buildingIdParam, siteNameParam, floorIdParam);
    }
  }, [searchParams, getAllBuildingAttributes]);

  useEffect(() => {
    const floorIdParam = searchParams.get("floorId");
    const currentBuildingId = searchParams.get("buildingId");
    const currentFloorId = searchParams.get("floorId");
    const currentSiteName = searchParams.get("sitename");
    setBuildingId(currentBuildingId);
    setSetFloorId(currentFloorId);
    setSiteName(currentSiteName);
    if (runEffects && floorIdParam && defaultSite?.defaultSite) {
      const fId = parseInt(floorIdParam, 10);
      getRoomsByFloorId(fId);
    }
  }, [runEffects, searchParams, defaultSite?.defaultSite, getRoomsByFloorId]);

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
            path: `${ROOMS}?floorId=${FloorId}`,
            isActive: false,
          },
        ],
      },
    ],
    [t, BuildingId, FloorId, siteName, defaultSite?.defaultSite]
  );

  const handleDialogCancel = useCallback(() => {
    setConfirmationOpen(false);
  }, []);

  const roomsTableInfo = {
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
      setSelectedColumn: setSelectedColumn,
      updateColumns: handleUserColumn,
    },
    exportName: "Rooms",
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
      } else if (floorId) {
        getRoomsByFloorId(parseInt(floorId, 10));
      }
    };

    checkAndRedirect();
  }, [searchParams, navigate, getRoomsByFloorId]);

  const handleRoomClick = useCallback(
    (roomId: number, roomName: string) => {
      dispatch(setLocationData({ roomName }));
      const currentBuildingId = searchParams.get("buildingId");
      const currentFloorId = searchParams.get("floorId");
      const currentSiteName = searchParams.get("sitename");

      if (currentSiteName && currentBuildingId && currentFloorId) {
        navigate(
          `${LOCATIONS}?sitename=${currentSiteName}&buildingId=${currentBuildingId}&floorId=${currentFloorId}&roomId=${roomId}`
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
  const handleDeleteRoom = useCallback(() => {
    setDisabled(true);
    DeleteRoom(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        if (runEffects && floorIdParam) {
          const id = parseInt(floorIdParam, 10);
          getRoomsByFloorId(id);
        }
        showToast(t("roomDeleted", { ns: ["rooms"] }), "success");
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  }, [selectedRow, runEffects, floorIdParam, getRoomsByFloorId, t]);
  const handleAdd = (expand: boolean) => {
    let initialBuildingFormState = INITIAL_ASSETROOM_DATA;
    if (floorId !== null) {
      initialBuildingFormState.floorId = floorId;
    } else {
      initialBuildingFormState.floorId = 0;
    }
    setInitialValue(initialBuildingFormState);
    setDrawerOpen(expand);
  };
  const handleEdit = (row: any) => {
    setInitialValue({
      roomId: row?.roomId,
      name: row?.name,
      description: row?.description,
      floorId: floorId,
    });
    setDrawerOpen(true);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasReadLocationPermission = React.useMemo(() => {
    return permissions.locations?.read;
  }, [permissions]);
  const hasRoomPermission = React.useMemo(() => {
    return {
      Create: permissions.rooms?.create,
      Delete: permissions.rooms?.delete,
      Edit: permissions.rooms?.edit,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    roomsTableInfo,
    confirmationOpen,
    showLoader,
    drawerOpen,
    initialValue,
    floorId,
    selectedRow,
    dialogDeleteContent,
    disabled,
    deleteDialogOpen,
    items,
    hasReadLocationPermission,
    hasRoomPermission,
    setConfirmationOpen,
    setDrawerOpen,
    handleDialogCancel,
    handleRoomClick,
    getRoomsByFloorId,
    handleDelete,
    handleDeleteRoom,
    setDeleteDialogOpen,
    handleAdd,
    handleEdit,
  };
};

export default RoomsHandler;
