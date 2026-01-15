import React, { useEffect, useMemo, useState } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import {
  FreezeDateColumn,
  FreezeDateList,
  DeleteFreezeDate,
  UpdateFreezeDateColumn,
  GetFreezeDateById,
} from "../providers/FreezeDatesProvider";
import i18n from "../../../../core/i18n/i18n";
import { showToast } from "../../../../components/toast/Toast";
import { useSelector } from "react-redux";
import {
  LIST_PAYLOAD,
  ACTIONS,
  INITIAL_FREEZE_DATES,
  API_EXPORT_TO_EXCEL,
  VISIBLE_COLUMN,
} from "../constants/FreezeDatesConstant";
import { ERROR, SUCCESS } from "../../../../core/constants/AppConstants";
import { ITableInfo } from "../modal/FreezeDatesInterface";
import { getColumnPreferences, getSiteTimeZone } from "../../../../core/utilities/Misc";

const FreezeDatesHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const currentSiteId = useSelector((store: any) => store.appState);
  const { t } = useTranslation(["common", "freezedates"]);
  const [items, setItems] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);
  const [initialValue, setInitialValue] = useState<any>();
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasFreezeDatePermission = React.useMemo(() => {
    return {
      Create: permissions.freezeDates?.create,
      Delete: permissions.freezeDates?.delete,
      Edit: permissions.freezeDates?.edit,
      View: permissions.freezeDates?.read,
    };
  }, [permissions]);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const siteTimeZone = getSiteTimeZone(defaultSite);

  useEffect(() => {
    if (currentSiteId?.currentSiteId) {
      FreezeDateColumn(currentSiteId.currentSiteId, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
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
      getFreezeDateList();
    }
  }, [t, i18n, currentSiteId?.currentSiteId]);

  const handleColumn = (data: any) => {
    if (!currentSiteId?.currentSiteId) return;
    const payload = {
      type: "FreezeDates",
      siteId: currentSiteId.currentSiteId,
      columnJson: JSON.stringify(data),
    };
    UpdateFreezeDateColumn(payload, {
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
        isActive: true,
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        children: [
          {
            value: t("Maintenance", { ns: ["freezedates"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("FreezeDates", { ns: ["freezedates"] }),
            path: "/support/freezeDates",
            isActive: false,
          },
        ],
      },
    ],
    [t]
  );

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "reason",
        headerName: t("name", { ns: ["freezedates"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 230,
      },
      {
        field: "clientReference",
        headerName: t("clientReference", { ns: ["freezedates"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 135,
      },
      {
        field: "attachment",
        headerName: t("attachment", { ns: ["freezedates"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 130,
      },
    ],
    [t]
  );

  const tableInfo: ITableInfo = {
    data: items,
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
    export: true,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "FreezeDates",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: { ...LIST_PAYLOAD, siteId: currentSiteId.currentSiteId },
  };

  const getFreezeDateList = () => {
    if (!currentSiteId?.currentSiteId) return;
    let payload = { ...LIST_PAYLOAD };
    payload.siteId = currentSiteId.currentSiteId;

    FreezeDateList(payload).then((res: any) => {
      if (res?.data?.freezeDate?.length > 0) {
        const freezeDate = res?.data?.freezeDate?.map(
          (freezeDate: any, index: number) => {
            return {
              ...freezeDate,
              id: freezeDate.id,
              fieldId: index + 1,
              attachment: "N/A",
            };
          }
        );
        setItems(freezeDate);
      } else {
        setItems([]);
      }
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleFreezeDateDelete = () => {
    if (!selectedRow?.id) return;

    DeleteFreezeDate(selectedRow.id).then((res: any) => {
      if (res?.status === 204) {
        setDeleteDialogOpen(false);
        getFreezeDateList();
        showToast(t("freezeDateDeleted", { ns: ["freezedates"] }), SUCCESS);
      } else {
        showToast(t("wrong", { ns: ["freezedates"] }), ERROR);
      }
    });
  };

  const handleAdd = (expand: boolean) => {
    const initialData = {
      ...INITIAL_FREEZE_DATES,
      siteId: currentSiteId?.currentSiteId,
    };
    setInitialValue(initialData);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    if (!row?.id) return;

    GetFreezeDateById(row.id).then((res: any) => {
      if (res?.data) {
        setInitialValue({
          id: res?.data?.id,
          name: res?.data?.reason,
          clientReference: res?.data?.clientReference,
          startDate: res?.data?.startDate,
          endDate: res?.data?.endDate,
          attachmentFilePath: res?.data?.attachmentFilePath,
          siteId: currentSiteId?.currentSiteId,
        });
        setDrawerOpen(true);
      }
    });
  };


  return {
    breadcrumbs,
    tableInfo,
    setDeleteDialogOpen,
    handleDelete,
    handleFreezeDateDelete,
    deleteDialogOpen,
    drawerOpen,
    setDrawerOpen,
    hasFreezeDatePermission,
    getFreezeDateList,
    dialogDeleteContent,
    siteTimeZone,
    selectedRow,
    handleEdit,
    handleAdd,
    initialValue,
  };
};

export default FreezeDatesHandler;
