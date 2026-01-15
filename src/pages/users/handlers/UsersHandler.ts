import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  ACTIONS,
  LIST_PAYLOAD,
  INITIAL_USER_DATA,
  SUCCESS,
  ERROR,
  TestId,
  API_EXPORT_TO_EXCEL,
} from "../constants/FormConstants";
import {
  DeleteUser,
  GetAllAttributes,
  GetUserByEmail,
  UpdateUserColumn,
  UserColumn,
  UserList,
} from "../providers/UsersProvider";
import { useSelector } from "react-redux";
import { showToast } from "../../../components/toast/Toast";
import i18n from "../../../core/i18n/i18n";
import { RootState } from "../../../store/Store";
import React from "react";

const UsersHandler = () => {
  const { t } = useTranslation(["common", "users"]);
  const [userList, setUserList] = useState<IData[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [userOptions, setUserOptions] = useState([]);
  const [initialValue, setInitialValue] = useState<any>();
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const defaultSite = useSelector((store: any) => store.appState);
  const [showLoader, setShowLoader] = useState(false);
  const [exportPayload, setExportPayload] = useState({
    siteName: "",
    pageNumber: 1,
    pageSize: 0,
    sortOrder: "",
    sortColumn: "",
    searchQuery: "",
  });
  // Define grid column names (exclude export-only columns)
  const GRID_COLUMN_KEYS = [
    'firstName',
    'lastName',
    'email',
    'roleName',
    'phoneNumber'
  ];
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
            value: t("administration", { ns: ["users"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("users", { ns: ["users"] }),
            path: "/administration/roles",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  useEffect(() => {
    UserColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      const allPreferences = JSON.parse(res?.data);    
      // Filter to only include grid columns
      const gridPreferences = Object.keys(allPreferences)
        .filter(key => GRID_COLUMN_KEYS.includes(key))
        .reduce((obj: any, key) => {
          obj[key] = allPreferences[key];
          return obj;
        }, {});
      
      setSelectedColumn(gridPreferences);
    });
    getUsersList();
    setExportPayload((prev) => ({
      ...prev,
      siteName: defaultSite?.defaultSite || "",
    }));
  }, [t, i18n, defaultSite?.defaultSite]);

  const handleColumn = (data: any) => {
    //  Get current full preferences from DB
    UserColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((currentRes: any) => {
      const fullPreferences = JSON.parse(currentRes?.data);
      
      // Merge: Keep export columns, update grid columns
      const updatedPreferences = {
        ...fullPreferences,  // Keeps workflowRolePermissions, sites
        ...data              // Updates grid columns 
      };
    const payload = {
      type: "users",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(updatedPreferences),
      };
    UpdateUserColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
      });
    });
  };

  const columns: GridColDef[] = [
    {
      field: "firstName",
      headerName: t("firstName", { ns: ["users"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 300,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "lastName",
      headerName: t("lastName", { ns: ["users"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 300,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "email",
      headerName: t("email", { ns: ["users"] }),
      headerClassName: "super-theme--header",
      width: 400,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "roleName",
      headerName: t("role", { ns: ["users"] }),
      headerClassName: "super-theme--header",
      width: 200,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    ...(import.meta.env.VITE_APP_NAME === "Global"
      ? [
          {
            field: "siteName",
            headerName: t("Sites", { ns: ["users"] }),
            headerClassName: "super-theme--header",
            flex: 2,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            minWidth: 120,
          },
        ]
      : []),
    {
      field: "phoneNumber",
      headerName: t("phoneNumber", { ns: ["users"] }),
      headerClassName: "super-theme--header",
      width: 300,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
  ];
  const updateExportSearchQuery = (searchQuery: string) => {
    setExportPayload((prev) => ({
      ...prev,
      searchQuery,
    }));
  };

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasUsersPermission = React.useMemo(() => {
    return {
      Create: permissions.user?.create,
      Delete: permissions.user?.delete,
      Edit: permissions.user?.edit,
      Export: permissions.user?.Export,
      View: permissions.user?.read,
    };
  }, [permissions]);

  const tableInfo: ITableInfo = {
    data: userList,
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
    id: TestId.usersTable,
    filters: true,
    sort: true,
    tableType: "client",
    export: hasUsersPermission.Export,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "Users",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: exportPayload,
    searchQuery: "",
    updateExportSearchQuery: updateExportSearchQuery,
  };

  const loadUserAttributes = () => {
    return new Promise((resolve) => {
      if (userOptions?.length === 0) {
        GetAllAttributes().then((res: any) => {
          setUserOptions(res?.data);
          resolve(res?.data);
        });
      } else {
        resolve(userOptions);
      }
    });
  };

  const getUsersList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite?.defaultSite;
    setShowLoader(true);
    UserList(payload).then((res: any) => {
      if (res?.data?.users?.length > 0) {
        const userWithId = res?.data?.users?.map((user: any, index: number) => {
          return {
            ...user,
            id: user.userId,
            fieldId: index + 1,
          };
        });
        setShowLoader(false);
        setUserList(userWithId);
      } else {
        setUserList([]);
        setShowLoader(false);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    DeleteUser(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getUsersList();
        showToast(t("userDeleted", { ns: ["users"] }), SUCCESS);
      } else {
        showToast(t("wrong", { ns: ["users"] }), ERROR);
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    let initialUserFormState = INITIAL_USER_DATA;
    setInitialValue(initialUserFormState);
    loadUserAttributes().then(() => {
      setDrawerOpen(expand);
    });
  };

  const handleEdit = (row: any) => {
    loadUserAttributes().then(() => {
      GetUserByEmail(row?.email).then((res: any) => {
        setInitialValue({
          userId: res?.data?.userId,
          email: res?.data?.email,
          firstName: res?.data?.firstName,
          lastName: res?.data?.lastName,
          phoneNumber: res?.data?.phoneNumber,
          roleId: res?.data?.roleId,
          workFlowRoleIds: res?.data?.workFlowRoles,
          primarySiteId: res?.data?.primarySiteId,
          siteIds: res?.data?.siteIds,
          imageUrl: "",
        });
        setDrawerOpen(true);
      });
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
    userEmail,
    userOptions,
    hasUsersPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getUsersList,
    showLoader,
  };
};

export default UsersHandler;
