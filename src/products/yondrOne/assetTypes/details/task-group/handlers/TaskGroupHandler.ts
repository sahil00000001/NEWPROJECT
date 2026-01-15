import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  TaskGroupData,
  ITableInfo,
  selected_Column,
} from "../model/TaskGroupInterface";
import i18n from "../../../../../../core/i18n/i18n";
import {
  ACTIONS,
  ERROR,
  INITIAL_USER_DATA,
  LIST_PAYLOAD,
  SUCCESS,
} from "../constants/TaskGroupConstants";
import { useSelector } from "react-redux";
import {
  DeleteTaskGroup,
  Task_Group_List,
  UpdateUserColumn,
  UserColumn,
} from "../providers/TaskGroupProvider";
import { showToast } from "../../../../../../components/toast/Toast";
import { useParams } from "react-router-dom";

const TaskGroupHandler = () => {
  const { t } = useTranslation(["common", "TaskGroup"]);
  const { id } = useParams();
  const [TaskGroupList, setTaskGroupList] = useState<TaskGroupData[]>([]);

  const [selectedColumn, setSelectedColumn] = useState<selected_Column | null>(
    null
  );
  const [selectedRow, setSelectedRow] = useState<TaskGroupData>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<TaskGroupData | {}>({});
  const defaultSite = useSelector((store: any) => store.appState);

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
            value: t("administration", { ns: ["users"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("Task-Group", { ns: ["users"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  // To Get The Task Column
  useEffect(() => {
    UserColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
    getTaskGroupList();
  }, []);

  const columnVisibilityModel = useMemo(() => {
    if (selectedColumn) {
      return selectedColumn;
    }
  }, [selectedColumn]);

  // To update The Task Column
  const handleColumn = (data: selected_Column) => {
    const payload = {
      type: "TaskGroup",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateUserColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const columns: GridColDef[] = [
    {
      field: "name",
      headerName: t("MaintenanceGroup", { ns: ["TaskGroup"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 135,
    },
    // {
    //   field: "GroupDescription",
    //   headerName: t("Description", { ns: ["TaskGroup"] }),
    //   headerClassName: "super-theme--header",
    //   sortable: true,
    //   flex: 2,
    //   filterable: false,
    //   disableColumnMenu: true,
    //   minWidth: 135,
    // },
    {
      field: "assetType",
      headerName: t("assetType", { ns: ["TaskGroup"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      minWidth: 185,
    },
    {
      field: "taskNames",
      headerName: t("Tasks", { ns: ["TaskGroup"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      minWidth: 185,
    },
  ];

  // To Get All Task Group List
  const getTaskGroupList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite?.defaultSite;
    payload.id = id ? Number(id) : 0;
    Task_Group_List(payload).then((res: any) => {
      if (res?.data?.assetTypeGroups?.length > 0) {
        const Task_WithId = res?.data?.assetTypeGroups?.map(
          (Task_Group: any, index: number) => {
            return {
              ...Task_Group,
              id: Task_Group.id,
              fieldId: index + 1,
            };
          }
        );
        setTaskGroupList(Task_WithId);
      } else {
        setTaskGroupList([]);
      }
    });
  };

  const tableInfo: ITableInfo = {
    data: TaskGroupList,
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
    export: false,
    deleteAll: false,
    columnVisibilityModel: columnVisibilityModel,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "TaskGroup",
  };

  const handleDelete = (row: TaskGroupData) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  // to Handle Delete Api Call
  const handleDeletTaskGroup = () => {
    DeleteTaskGroup(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getTaskGroupList();
        showToast(t("TaskGroupDeleted", { ns: ["TaskGroup"] }), SUCCESS);
      } else {
        showToast(t("wrong", { ns: ["TaskGroup"] }), ERROR);
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    let initialUserFormState = INITIAL_USER_DATA;
    setInitialValue(initialUserFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: TaskGroupData) => {
    setInitialValue(row);
    setDrawerOpen(true);
  };

  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    setDeleteDialogOpen,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    handleDeletTaskGroup,
    handleDelete,
    getTaskGroupList,
  };
};

export default TaskGroupHandler;
