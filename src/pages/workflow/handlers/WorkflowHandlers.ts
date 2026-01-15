import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  ACTIONS,
  LIST_PAYLOAD,
  INITIAL_WORKFLOW_DATA,
  VISIBLE_COLUMN,
} from "../constants/FormConstants";
import {
  WorkFlowList,
  DeleteWorkflow,
  UpdateWorkflowColumn,
  WorkflowColumn,
  formatFilePathsInResponse,
} from "../providers/WorkflowProviders";
import { useSelector } from "react-redux";
import { showToast } from "../../../components/toast/Toast";
import i18n from "../../../core/i18n/i18n";
import { getColumnPreferences } from "../../../core/utilities/Misc";

const WorkflowHandler = () => {
  const [workflowList, setworkflowList] = useState<IData[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const { t } = useTranslation(["common", "workflow"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);

  const [historyPopupOpen, setHistoryPopupOpen] = useState<boolean>(false);
  const [selectedWorkflowHistory, _setSelectedWorkflowHistory] =
    useState<any>(null);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      WorkflowColumn(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        let columns = getColumnPreferences(
          VISIBLE_COLUMN,
          JSON.parse(res?.data)
        );
        if (!columns.isSame) {
          handleWorkflowColumn(columns.columnsEnabled);
        } else {
          setSelectedColumn(columns.columnsEnabled);
        }
      });
      getWorkflowList();
    }
  }, [t, i18n, defaultSite?.defaultSite]);

  const handleWorkflowColumn = (data: any) => {
    if (!defaultSite?.defaultSite) return;
    const payload = {
      type: "Workflow",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateWorkflowColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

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
            value: t("Ticket", { ns: ["workflow"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("workflow", { ns: ["workflow"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "name",
        headerName: t("workflowName", { ns: ["workflow"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: false,
        disableColumnMenu: true,
        width: 380,
      },
      {
        field: "normalisedName",
        headerName: t("normalisedName", { ns: ["workflow"] }),
        headerClassName: "super-theme--header",
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 430,
      },
      {
        field: "createdBy",
        headerName: t("createdBy", { ns: ["workflow"] }),
        headerClassName: "super-theme--header",
        sortable: true,

        filterable: false,
        disableColumnMenu: true,
        width: 380,
      },
    ],
    [t]
  );

  const tableInfo: ITableInfo = {
    data: workflowList,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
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
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleWorkflowColumn,
    },
    exportName: "Workflow",
  };

  const getWorkflowList = () => {
    if (!defaultSite?.defaultSite) return;
    let payload = { ...LIST_PAYLOAD };
    payload.siteName = defaultSite?.defaultSite;
    WorkFlowList(payload).then((res: any) => {
      if (res?.data?.workflows?.length > 0) {
        const workflows = res?.data?.workflows.map((workflow: any) => {
          return {
            ...workflow,
            name: workflow.workflowName || workflow.name,
          };
        });
        setworkflowList(workflows);
      } else {
        setworkflowList([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    if (!selectedRow?.id) return;
    DeleteWorkflow(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getWorkflowList();
        showToast(t("workflowDeleted", { ns: ["workflow"] }), "success");
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    const initialData = {
      ...INITIAL_WORKFLOW_DATA,
    };
    setInitialValue(initialData);
    setDrawerOpen(expand);
  };
  const handleEdit = (row: any) => {
    if (!row?.id) return;
    const formattedFilePath = formatFilePathsInResponse({
      filePath: row.filePath,
    })?.filePath;
    const initialValues = {
      id: row?.id,
      workflowName: row?.name,
      normalisedName: row?.normalisedName,
      filePath: formattedFilePath,
    };
    setInitialValue(initialValues);
    setDrawerOpen(true);
  };

  const handleViewHistory = async (row: any) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  };
  const handleDownload = async (row: any) => {
    try {
      const response = await fetch(row.filePath);
      const blobData = await response.blob();

      const url = window.URL.createObjectURL(blobData);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${row.normalisedName}.bpmn`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast(t("downloadSucess", { ns: ["workflow"] }), "success");
    } catch (error) {
      showToast(t("downloadFailed", { ns: ["workflow"] }), "error");
    }
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasWorkflowsPermission = React.useMemo(() => {
    return {
      Create: permissions.workflow?.create,
      Delete: permissions.workflow?.delete,
      Edit: permissions.workflow?.edit,
    };
  }, [permissions]);
  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    hasWorkflowsPermission,
    confirmationOpen,
    selectedWorkflowHistory,
    selectedColumn,
    historyPopupOpen,
    handleDelete,
    setDeleteDialogOpen,
    setConfirmationOpen,
    handleDeleteSite,
    handleAdd,
    setDrawerOpen,
    getWorkflowList,
    handleEdit,
    handleWorkflowColumn,
    handleDownload,
    setHistoryPopupOpen,
    handleViewHistory,
  };
};

export default WorkflowHandler;
