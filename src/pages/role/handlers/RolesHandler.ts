import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  ACTIONS,
  INITIAL_ROLE_DATA,
  API_EXPORT_TO_EXCEL,
} from "../constants/FormConstants";
import {
  AssignedPermissions,
  DeleteRole,
  RoleColumn,
  RolesList,
  UnAssignedPermissions,
  UpdateRoleColumn,
} from "../providers/RolesProviders";
import { showToast } from "../../../components/toast/Toast";
import i18n from "../../../core/i18n/i18n";
import { useSelector } from "react-redux";

const RolesHandler = () => {
  const [roleList, setRoleList] = useState<IData[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [assignedUnassignedPermissions, setAssignedUnassignedPermissions] =
    useState<any>();
  const [disabled, setDisabled] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [exportPayload, setExportPayload] = useState({
    siteName: "",
    pageNumber: 1,
    pageSize: 0,
    sortOrder: "",
    sortColumn: "",
    searchQuery: "",
  });

  const { t } = useTranslation(["common", "roles"]);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };
  const defaultSite = useSelector((store: any) => store.appState);
  useEffect(() => {
    if (!defaultSite?.defaultSite) return;
    RoleColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
    getRolesList();
  }, [t, i18n, defaultSite?.defaultSite]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "Roles",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    if (defaultSite?.defaultSite !== null) {
      UpdateRoleColumn(payload, {
        showLoader: false,
        showToastOn404: false,
      }).then((_res: any) => {
        setSelectedColumn(data);
      });
    }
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
            value: t("roles", { ns: ["roles"] }),
            path: "/administration/roles",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const columns: GridColDef[] = [
    {
      field: "roleName",
      headerName: t("roleName", { ns: ["roles"] }),
      headerClassName: "super-theme--header",
      width: 300,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "description",
      headerName: t("description", { ns: ["roles"] }),
      headerClassName: "super-theme--header",
      width: 300,
      flex: 1,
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
  const hasRolePermission = React.useMemo(() => {
    return {
      Create: permissions.role?.create,
      Delete: permissions.role?.delete,
      Edit: permissions.role?.edit,
      Export: permissions.role?.Export,
      View: permissions.role?.read,
    };
  }, [permissions]);

  const tableInfo: ITableInfo = {
    data: roleList,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    actions: true,
    id: "roleid",
    actionsType: ACTIONS,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: hasRolePermission.Export,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "Roles",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: exportPayload,
    searchQuery: "",
    updateExportSearchQuery: updateExportSearchQuery,
  };

  const getRolesList = () => {
    RolesList()
      .then((res: any) => {
        const userWithId = res.data?.length
          ? res.data.map((role: any, index: number) => {
              return {
                ...role,
                id: role.roleId,
                fieldId: index + 1,
                roleName: role.roleName,
                description: role.description,
              };
            })
          : [];
        setRoleList(userWithId);
      })
      .catch(() => {
        setRoleList([]);
      });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteRole = () => {
    setDisabled(true);
    DeleteRole(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        setDeleteDialogOpen(false);
        getRolesList();
        showToast(t("roleDeleted", { ns: ["roles"] }), "success");
      } else if (res) {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
      setDisabled(false);
    });
  };
  const getPermissionList = async (roleId: number = 0) => {
    try {
      let assigned: any[] = [];
      let unassigned: any[] = [];

      if (roleId > 0) {
        const [assignedRes, unassignedRes] = await Promise.all([
          AssignedPermissions(roleId),
          UnAssignedPermissions(),
        ]);

        assigned =
          assignedRes?.data?.map(
            ({ permissionId: id, permissionName: name }: any) => ({ id, name })
          ) || [];
        const assignedIds = new Set(assigned.map((p) => p.id));
        unassigned =
          unassignedRes?.data
            ?.filter((p: any) => !assignedIds.has(p.id))
            .map(({ id, name }: any) => ({ id, name })) || [];
      } else {
        const { data } = await UnAssignedPermissions();
        unassigned = data?.map(({ id, name }: any) => ({ id, name })) || [];
      }

      const result = { assignedItems: assigned, unassignedItems: unassigned };
      setAssignedUnassignedPermissions(result);
      return result;
    } catch (_error) {
      return { assignedItems: [], unassignedItems: [] };
    }
  };

  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_ROLE_DATA);
    getPermissionList();
    setDrawerOpen(expand);
  };

  const handleEdit = async (row: any) => {
    const roleId = row?.roleId;
    try {
      const { assignedItems } = await getPermissionList(roleId);
      const assignedPermissionsIds = assignedItems.map((item: any) => item.id);

      setInitialValue({
        roleId: roleId,
        roleName: row?.roleName,
        description: row?.description,
        permissionsIds: assignedPermissionsIds,
      });
      setDrawerOpen(true);
    } catch (_error) {}
  };

  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    assignedUnassignedPermissions,
    breadcrumbs,
    disabled,
    hasRolePermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteRole,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getRolesList,
  };
};

export default RolesHandler;
