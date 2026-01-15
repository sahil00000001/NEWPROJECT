import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { IData, ITableInfo } from "../model/FormInterface";
import {
  ACTIONS,
  LIST_PAYLOAD,
  INITIAL_SLAS_DATA,
  VISIBLE_COLUMN,
} from "../constants/FormConstants";
import {
  SlaList,
  DeleteSlas,
  UpdateManufactureColumn,
  ManufactureColumn,
} from "../providers/SlasProvider";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";
import { RootState } from "../../../../store/Store";
import { getColumnPreferences } from "../../../../core/utilities/Misc";

const SlasHandler = () => {
  const defaultSite = useSelector((store: RootState) => store.appState);
  const [SlasList, setSlasList] = useState<IData[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const { t } = useTranslation(["common", "TicketsSLA"]);
  const currentSiteId = useSelector((store: any) => store.appState);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const defaultSiteID = useSelector(
    (store: RootState) => store.appState.defaultSiteID
  );

  const handleColumn = (data: any) => {
    if (currentSiteId?.currentSiteId === 0 || !currentSiteId?.currentSiteId)
      return;
    const payload = {
      type: "slas",
      siteId: currentSiteId?.currentSiteId,
      columnJson: JSON.stringify(data),
    };
    UpdateManufactureColumn(payload, {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  useEffect(() => {
    if (currentSiteId?.currentSiteId === 0 || !currentSiteId?.currentSiteId)
      return;
   ManufactureColumn(
  currentSiteId?.currentSiteId
    ? currentSiteId.currentSiteId
    : defaultSiteID,
  {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  }
).then((res: any) => {
      let columns = getColumnPreferences(
               VISIBLE_COLUMN,
               JSON.parse(res?.data)
             );
             if (!columns.isSame) {
               handleColumn(columns.columnsEnabled);
             } else {
               setSelectedColumn(columns.columnsEnabled);
             }
});
    getSlasList();
  }, [t, i18n, currentSiteId?.currentSiteId]);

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
            value: t("Tickets", { ns: ["all-tickets"] }),
            path: "/tickets/alltickets",
            isActive: false,
          },
          {
            value: t("SLAs", { ns: ["TicketsSLA"] }),
            path: "/assets/Slass",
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
      headerName: t("Name", { ns: ["TicketsSLA"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      width: 200,
    },

    {
      field: "owner",
      headerName: t("Owner", { ns: ["TicketsSLA"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
      flex: 1,
    },
  ];

  const tableInfo: ITableInfo = {
    data: SlasList,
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
    exportEndpoint: "/WorkflowSLAConfiguration/export-to-excel",
    exportPayload: { ...LIST_PAYLOAD, siteId: currentSiteId?.currentSiteId },
    disableExport: SlasList.length,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      setSelectedColumn: setSelectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "slas",
  };

  const getSlasList = () => {
    let payload = LIST_PAYLOAD;
    payload.siteId = currentSiteId?.currentSiteId;
    SlaList(payload).then((res: any) => {
      if (res?.data?.length > 0) {
        const slas = res?.data?.map((sla: any, index: number) => {
          return {
            ...sla,
            id: sla.id,
            fieldId: index + 1,
          };
        });
        setSlasList(slas);
      } else {
        setSlasList([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {
    DeleteSlas(selectedRow?.id).then((res: any) => {
      if (res.status === 204) {
        setDeleteDialogOpen(false);
        getSlasList();
        showToast(t("SlasDeleted", { ns: ["TicketsSLA"] }), "success");
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_SLAS_DATA);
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
  const hasSlasPermission = React.useMemo(() => {
    return {
      Create: permissions.Slas?.create,
      Delete: permissions.Slas?.delete,
      Edit: permissions.Slas?.edit,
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
    hasSlasPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getSlasList,
  };
};

export default SlasHandler;
