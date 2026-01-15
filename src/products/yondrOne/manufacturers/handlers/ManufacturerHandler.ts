import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  ACTIONS,
  LIST_PAYLOAD,
  INITIAL_MANUFACTURER_DATA,
} from "../constants/FormConstants";
import {
  ManufacturersList,
  DeleteManufacturer,
  UpdateManufactureColumn,
  ManufactureColumn,
} from "../providers/ManufacturersProvider";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";

const ManufacturerHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const [manufacturerList, setManufacturerList] = useState<IData[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const { t } = useTranslation(["common", "manufacturers"]);
  const currentSiteId = useSelector((store: any) => store.appState);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const defaultSiteID = useSelector(
    (store: any) => store.appState.defaultSiteID
  );
  useEffect(() => {
    ManufactureColumn(
      currentSiteId?.currentSiteId
        ? currentSiteId.currentSiteId
        : defaultSiteID,
      {
        showToastOn404: false,
        showLoader: false,
      }
    ).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
    getManufacturerList();
  }, [t, i18n, currentSiteId?.currentSiteId]);

  const handleManufactureColumn = (data: any) => {
    if (!currentSiteId?.currentSiteId) return;
    const payload = {
      type: "Manufactures",
      siteId: currentSiteId?.currentSiteId,
      columnJson: JSON.stringify(data),
    };
    UpdateManufactureColumn(payload, {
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
            value: t("assets", { ns: ["manufacturers"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("manufacturers", { ns: ["manufacturers"] }),
            path: "/assets/manufacturers",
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
      headerName: t("name", { ns: ["manufacturers"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      sortable: true,
      filterable: false,
      disableColumnMenu: true,
      width: 200,
    },
    {
      field: "address",
      headerName: t("address", { ns: ["manufacturers"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },

    {
      field: "contactName",
      headerName: t("contactName", { ns: ["manufacturers"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },

    {
      field: "contactEmail",
      headerName: t("contactEmail", { ns: ["manufacturers"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 250,
    },

    {
      field: "contactNumber",
      headerName: t("contactNumber", { ns: ["manufacturers"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },
  ];

  const tableInfo: ITableInfo = {
    data: manufacturerList,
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
      setSelectedColumn: setSelectedColumn,
      updateColumns: handleManufactureColumn,
    },
    exportName: "Manufacture",
  };

  const getManufacturerList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteId = currentSiteId?.currentSiteId
      ? currentSiteId.currentSiteId
      : defaultSiteID;
    ManufacturersList(payload).then((res: any) => {
      if (res?.data?.manufacturers?.length > 0) {
        const manufactures = res?.data?.manufacturers?.map(
          (manufacture: any, index: number) => {
            return {
              ...manufacture,
              id: manufacture.id,
              fieldId: index + 1,
            };
          }
        );
        setManufacturerList(manufactures);
      } else {
        setManufacturerList([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    DeleteManufacturer(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getManufacturerList();
        showToast(
          t("manufacturerDeleted", { ns: ["manufacturers"] }),
          "success"
        );
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_MANUFACTURER_DATA);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    setInitialValue({
      id: row?.id,
      name: row?.name,
      contactName: row?.contactName,
      address: row?.address,
      contactEmail: row?.contactEmail,
      contactPhone: row?.contactNumber,
      siteId: currentSiteId?.currentSiteId,
    });
    setDrawerOpen(true);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasManufacturersPermission = React.useMemo(() => {
    return {
      Create: permissions.manufacturer?.create,
      Delete: permissions.manufacturer?.delete,
      Edit: permissions.manufacturer?.edit,
      View: permissions.manufacturer?.read,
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
    hasManufacturersPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getManufacturerList,
  };
};

export default ManufacturerHandler;
