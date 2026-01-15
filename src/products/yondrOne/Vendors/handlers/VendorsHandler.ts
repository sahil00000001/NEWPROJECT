import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../modals/VendorsInterface";
import {
  VendorsList,
  VendorsColumn,
  UpdateVendorsColumn,
  DeleteVendors,
} from "../providers/VendorsProvider";
import {
  ACTIONS,
  INITIAL_VENDOR_DATA,
  LIST_PAYLOAD,
} from "../constants/VendorsConstant";
import { useSelector } from "react-redux";
import i18n from "../../../../core/i18n/i18n";
import { showToast } from "../../../../components/toast/Toast";

const VendorsHandler = () => {
  const currentSiteId = useSelector((store: any) => store.appState);
  const [vendorList, setVendorList] = useState<IData[]>([]);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [initialValue, setInitialValue] = useState<any>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const { t } = useTranslation(["vendors", "home"]);
  const defaultSite = useSelector((store: any) => store.appState);

  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const handleColumn = (data: any) => {
    if (!currentSiteId?.currentSiteId) return;
    const payload = {
      type: "Vendors",
      siteId: currentSiteId.currentSiteId,
      columnJson: JSON.stringify(data),
    };
    UpdateVendorsColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };
  useEffect(() => {
    if (currentSiteId?.currentSiteId) {
      VendorsColumn(currentSiteId.currentSiteId, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        setSelectedColumn(JSON.parse(res?.data));
      });
      getVendorsList();
    }
  }, [t, i18n, currentSiteId?.currentSiteId]);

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
            value: t("maintenance", { ns: ["vendors"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("vendors", { ns: ["vendors"] }),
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
      field: "name",
      headerName: t("companyName", { ns: ["vendors"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "address",
      headerName: t("vendorAddress", { ns: ["vendors"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "phone",
      headerName: t("phone", { ns: ["vendors"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "email",
      headerName: t("email", { ns: ["vendors"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
  ];

  const tableInfo: ITableInfo = {
    data: vendorList,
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
    export: false,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "Vendors",
  };

  const getVendorsList = () => {
    if (!currentSiteId?.currentSiteId) return;
    let payload = { ...LIST_PAYLOAD };
    payload.siteId = currentSiteId.currentSiteId;

    VendorsList(payload).then((res: any) => {
      if (res?.data?.vendorManagement?.length > 0) {
        const vendors = res?.data?.vendorManagement?.map(
          (vendor: any, index: number) => {
            return {
              ...vendor,
              id: vendor.id,
              fieldId: index + 1,
            };
          }
        );
        setVendorList(vendors);
      } else {
        setVendorList([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };
  const handleDeleteVendor = () => {
    DeleteVendors(selectedRow?.id).then((res: any) => {
      if (res.status === 200) {
        setDeleteDialogOpen(false);
        getVendorsList();
        showToast(t("vendorsDeleted", { ns: ["vendors"] }), "success");
      } else {
        showToast(t("wrong", { ns: ["vendors"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_VENDOR_DATA);
    setDrawerOpen(expand);
  };

  const handleEdit = async (row: any) => {
    const id = row?.id;
    setInitialValue({
      id: id,
      name: row?.name,
      address: row?.address,
      phone: row?.phone,
      email: row?.email,
      siteId: currentSiteId?.currentSiteId,
    });
    setDrawerOpen(true);
  };

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasVendorPermission = React.useMemo(() => {
    return {
      Delete: permissions.vendors?.delete,
      Edit: permissions.vendors?.edit,
      Create: permissions.vendors?.create,
      View: permissions.vendors?.read,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    getVendorsList,
    tableInfo,
    handleDeleteVendor,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    handleDelete,
    setDeleteDialogOpen,
    hasVendorPermission,
    handleAdd,
    drawerOpen,
    setDrawerOpen,
    initialValue,
    handleEdit,
  };
};

export default VendorsHandler;
