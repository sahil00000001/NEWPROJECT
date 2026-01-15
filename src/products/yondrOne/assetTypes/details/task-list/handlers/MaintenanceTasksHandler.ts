import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  MaintenanceTasksData,
  ITableInfo,
  SelectedColumn,
} from "../model/MaintenanceTasksInterface";
import i18n from "../../../../../../core/i18n/i18n";
import {
  ACTIONS,
  INITIAL_USER_DATA,
  LIST_PAYLOAD,
} from "../constants/MaintenanceTasksConstants";
import { useSelector } from "react-redux";
import {
  DeleteMaintenanceTasks,
  MaintenanceTasksList,
} from "../provider/MaintenanceProvider";
import { showToast } from "../../../../../../components/toast/Toast";

const MaintenanceTasksHandler = () => {
  const { t } = useTranslation(["common", "maintenanceTasks"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const [taskList, setTaskList] = useState<MaintenanceTasksData[]>([]);

  const [selectedColumn, _setSelectedColumn] = useState<SelectedColumn | {}>(
    {}
  );
  const [selectedRow, setSelectedRow] = useState<any | {}>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<MaintenanceTasksData | {}>(
    {}
  );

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
        parentPath: defaultSite?.defaultSite ? "/"+defaultSite?.defaultSite + "/home" : "/home",
        isActive: true,
        children: [
          {
            value: t("Maintenance", { ns: ["common"] }),
            path: "/maintenance",
            isActive: false,
          },
          {
            value: t("MaintenanceTasks", { ns: ["maintenanceTasks"] }),
            path: "/maintenance-task",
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
  const handleColumn = (data: SelectedColumn) => {
    console.log("data1", data);
  };

  const columns: GridColDef[] = [
    {
      field: "assetType",
      headerName: t("AssetType", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
    {
      field: "maintenanceTask",
      headerName: t("MaintenanceTask", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
    {
      field: "maintenancePlan",
      headerName: t("MaintenancePlan", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 150,
    },
    {
      field: "discipline",
      headerName: t("Discipline", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 100,
    },

    {
      field: "frequency",
      headerName: t("Frequency", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      minWidth: 120,
    },
    {
      field: "levelOfRisk",
      headerName: t("LevelOfRisk", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      minWidth: 120,
    },
  ];

  const tableInfo: ITableInfo = {
    data: taskList,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: true,
    actionsType: ACTIONS,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: true,
    deleteAll: false,
    columnVisibilityModel: {
      maintenanceTasksName: "",
      statutory: "",
      frequency: "",
      levelOfRisk: "",
      duration: "",
    },
    manageColumn: {
      selectedColumn: columnVisibilityModel,
      updateColumns: handleColumn,
    },
    exportName: "MaintenanceTasks",
  };

  const handleDelete = (row: MaintenanceTasksData) => {
    setSelectedRow(row);
    console.log("rowone", selectedColumn);
    setDeleteDialogOpen(true);
  };

  const handleAdd = (expand: boolean) => {
    let initialUserFormState = INITIAL_USER_DATA;
    setInitialValue(initialUserFormState);
    console.log("initialValue", initialUserFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: MaintenanceTasksData) => {
    console.log("row", row);
    setInitialValue(row);
    setDrawerOpen(true);
    setSelectedRow(row);
  };

  const getTaskList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite?.defaultSite;
    MaintenanceTasksList(payload).then((res: any) => {
      if (res?.data?.assetTypeTasks?.length > 0) {
        setTaskList(res?.data?.assetTypeTasks);
      } else {
        setTaskList([]);
      }
    });
  };

  const handleDeleteMaintenance = () => {
    DeleteMaintenanceTasks(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        setDeleteDialogOpen(false);
        getTaskList();
        showToast(
          t("Maintenance Task deleted successfully!", {
            ns: ["maintenanceTasks"],
          }),
          "success"
        );
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  useEffect(() => {
    getTaskList();
  }, []);
  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    handleDeleteMaintenance,
    handleDelete,
    setDeleteDialogOpen,
    handleAdd,
    handleEdit,
    setDrawerOpen,
  };
};

export default MaintenanceTasksHandler;
