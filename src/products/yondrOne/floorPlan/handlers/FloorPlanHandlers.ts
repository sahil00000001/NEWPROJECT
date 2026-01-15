import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  DeleteFloorPlan,
  FloorPlanColumn,
  FloorPlanList,
  GetFloorPlanById,
  UpdateFloorPlanColumn,
} from "../providers/FloorPlanProviders";
import { useSelector } from "react-redux";
import { IFloorPlan, ITableInfo } from "../models/FloorPlanInterfaces";
import i18n from "../../../../core/i18n/i18n";
import {
  ACTIONS,
  INITIAL_FLOORPLAN_DATA,
} from "../constants/FloorPlanConstants";
import { showToast } from "../../../../components/toast/Toast";
import { useNavigate } from "react-router-dom";

const FloorPlanHandlers = () => {
  const [floorPlanList, setFloorPlanList] = useState<IFloorPlan[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [disabled, setDisabled] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [viewFloorPlan, setViewFloorPlan] = useState<any>(null);
  const navigate = useNavigate();
  const { t } = useTranslation(["common", "floorPlan"]);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const defaultSite = useSelector((store: any) => store.appState);

  useEffect(() => {
    FloorPlanColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
    getFloorPlanList();
  }, [t, i18n]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "FloorPlan",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateFloorPlanColumn(payload, {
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
            value: t("maintenance", { ns: ["floorPlan"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("floorplans", { ns: ["floorPlan"] }),
            path: "/maintenance/floorplans",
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
      headerName: t("name", { ns: ["floorPlan"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "description",
      headerName: t("description", { ns: ["floorPlan"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "createdBy",
      headerName: t("createdBy", { ns: ["floorPlan"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 120,
    },
  ];

  const tableInfo: ITableInfo = {
    data: floorPlanList,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    actions: true,
    id: "id",
    actionsType: ACTIONS,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: true,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "FloorPlans",
  };

  const getFloorPlanList = () => {
    FloorPlanList(defaultSite?.defaultSite)
      .then((res: any) => {
        const floorplanWithId = res.data?.length
          ? res.data.map((floorplan: any, index: number) => {
              return {
                ...floorplan,
                id: floorplan.id,
                fieldId: index + 1,
              };
            })
          : [];

        setFloorPlanList(floorplanWithId);
      })
      .catch(() => {
        setFloorPlanList([]);
      });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteFloorPlan = () => {
    setDisabled(true);
    DeleteFloorPlan(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getFloorPlanList();
        showToast(t("floorplanDeleted", { ns: ["floorPlan"] }), "success");
        setDisabled(false);
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    const initialFloorPlan = {
      ...INITIAL_FLOORPLAN_DATA,
      siteName: defaultSite?.defaultSite,
    };
    setInitialValue(initialFloorPlan);
    setDrawerOpen(expand);
  };

  const handleEdit = async (row: any) => {
    setInitialValue({
      id: row.id,
      name: row.name,
      description: row.description,
      siteName: defaultSite?.defaultSite,
      floorData: "",
    });
    setDrawerOpen(true);
  };

  const handleFloorPlan = (id: any) => {
    navigate(`/${defaultSite?.defaultSite}/maintenance/floorplan/manage/` + id);
  };

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasFloorPlanPermission = React.useMemo(() => {
    return {
      Create: permissions.floorplan?.create,
      Delete: permissions.floorplan?.delete,
      Edit: permissions.floorplan?.edit,
      View : permissions.floorplan?.read,
    };
  }, [permissions]);
  console.log("permissions", hasFloorPlanPermission);
  const handleView = (row: any) => {
    GetFloorPlanById(row?.id)
      .then((res: any) => {
        setViewFloorPlan(res?.data);
      })
      .catch(() => {
        setViewFloorPlan(null);
      });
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
    hasFloorPlanPermission,
    viewFloorPlan,
    setViewFloorPlan,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteFloorPlan,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getFloorPlanList,
    handleFloorPlan,
    handleView,
  };
};

export default FloorPlanHandlers;
