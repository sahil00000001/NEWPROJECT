import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { useNavigate } from "react-router-dom";
import { IData, ITableInfo, User } from "./../modal/DashboardsModel";
import {
  ACTIONS,
  LIST_PAYLOAD,
  INITIAL_DASHBOARD_DATA,
} from "../constants/DashboardsConstants";
import {
  DashboardsList,
  DeleteDashboard,
  GetDashboardById,
  UserList,
  WidgetList,
} from "../providers/DashboardsProviders";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";
import React from "react";
import { RootState } from "../../../../store/Store";

const DashboardsHandler = () => {
  const permissions = useSelector(
    (state: RootState) => state.appState.permissions
  );
  const hasDashboardPermission = React.useMemo(() => {
    return {
      Delete: permissions.dashboard?.delete,
      Create: permissions.dashboard?.create,
      Edit: permissions.dashboard?.edit,
      View: permissions.dashboard?.read,
    };
  }, [permissions]);
  const [dashboardList, setDashboardList] = useState<IData[]>([]);
  const [userList, setUsersList] = useState<User[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [layoutData, setLayoutData] = useState<any>([]);
  const [openView, setOpenView] = useState<boolean>(false);
  const { t } = useTranslation(["common", "dashboard"]);
  const navigate = useNavigate();
  const defaultSite = useSelector((store: RootState) => store.appState);
  const siteId = useSelector((store: any) => store.appState)?.currentSiteId;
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
            value: t("administration", { ns: ["dashboard"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("dashboards", { ns: ["dashboard"] }),
            path: "",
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
      headerName: t("name", { ns: ["dashboard"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 200,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "description",
      headerName: t("description", { ns: ["dashboard"] }),
      headerClassName: "super-theme--header",
      width: 400,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },

    {
      field: "modifiedBy",
      headerName: t("lastModifiedBy", { ns: ["dashboard"] }),
      headerClassName: "super-theme--header",
      width: 200,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },

    {
      field: "createdBy",
      headerName: t("createdBy", { ns: ["dashboard"] }),
      headerClassName: "super-theme--header",
      width: 200,
      filterable: false,
      sortable: true,

      disableColumnMenu: true,
    },
  ];

  const tableInfo: ITableInfo = {
    data: dashboardList,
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
  };

  useEffect(() => {
    getDashboardsList();
  }, []);

  const getDashboardsList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite?.defaultSite;
    DashboardsList(payload).then((res: any) => {
      if (res?.data?.dashboards?.length > 0) {
        setDashboardList(res?.data?.dashboards);
      } else {
        setDashboardList([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    DeleteDashboard(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        setDeleteDialogOpen(false);
        getDashboardsList();
        showToast(t("dashboardDeleted", { ns: ["dashboard"] }), "success");
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    if (userList?.length === 0) {
      UserList().then((res: any) => {
        if (res?.data?.length > 0) {
          setUsersList(res?.data);
        } else {
          setUsersList([]);
        }
      });
    }

    let initialDashboardFormState = INITIAL_DASHBOARD_DATA;
    setInitialValue(initialDashboardFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    if (userList?.length === 0) {
      UserList().then((res: any) => {
        if (res?.data?.length > 0) {
          setUsersList(res?.data);
        } else {
          setUsersList([]);
        }
      });
    }
    GetDashboardById(row?.id).then((res: any) => {
      const transformedUserRelations = res?.data?.userSites?.map(
        (item: { user: { id: any }; sites: any[] }) => ({
          userId: item.user.id,
          sites: item?.sites?.map((site) => site.id),
        })
      );
      setInitialValue({
        id: res?.data?.id,
        name: res?.data?.name,
        description: res?.data?.description,
        userSiteRelation: transformedUserRelations
          ? transformedUserRelations
          : [],
      });
      setDrawerOpen(true);
    });
  };

  const handleView = (row: any) => {
    setOpenView(true);
    setSelectedRow(row);
    if (siteId && siteId !== 0) {
      WidgetList({ siteId }).then((res: any) => {
        let layout: any = [];
        res?.data.forEach((item: any) => {
          if (row?.previewJson) {
            JSON.parse(row?.previewJson).map((widget: any) => {
              if (item.id.toString() === widget.i) {
                layout.push({
                  ...widget,
                  title: item.title,
                  description: item.description,
                  thumbnailUrl: item.thumbnailUrl,
                });
              }
            });
          }
        });
        setLayoutData(layout);
      });
    }
  };

  const handleCloseModal = () => {
    setSelectedRow(null);
    setLayoutData([]);
    setOpenView(false);
  };

  const handleDashboard = (selectedRow: { id: number }) => {
    navigate(`/administration/dashboards/manage/` + selectedRow?.id);
  };

  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    userList,
    hasDashboardPermission,
    layoutData,
    openView,
    setLayoutData,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    handleView,
    setDrawerOpen,
    getDashboardsList,
    handleDashboard,
    handleCloseModal,
  };
};

export default DashboardsHandler;
