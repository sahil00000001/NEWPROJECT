import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { useSelector } from "react-redux";
import {
  ACTIONS,
  API_EXPORT_TO_EXCEL,
  DEFAULT_FORM_VALUE,
  DEFAULT_PAYLOAD,
  EXPORT_NAME,
  USER_PREFERENCE_NAME,
  VISIBLE_COLUMN,
} from "../constants/faultCodesConstants";
import {
  IFaultCodeData,
  INewFaultCode,
  ITableInfo,
} from "../models/faultCodesInterface";
import {
  GetFaultCodesList,
  GetFaultCodesColumn,
  UpdateFaultCodesColumnPreferences,
  DeleteFaultCode,
  AssetTypeDiscipline,
} from "../provider/faultCodesProvider";
import i18n from "../../../../core/i18n/i18n";
import { getColumnPreferences } from "../../../../core/utilities/Misc";
import { showToast } from "../../../../components/toast/Toast";
import { useNavigate } from "react-router-dom";

const useFaultCodesHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const navigate = useNavigate();

  const [faultCodesList, setFaultCodesList] = useState<IFaultCodeData[]>([]);

  const [formDrawerOpen, setFormDrawerOpen] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);

  const deleteFaultCode = useRef<IFaultCodeData | null>(null);
  const [disciplineList, setDisciplineList] = useState<any>([]);
  const formInitialValue = useRef<INewFaultCode>(DEFAULT_FORM_VALUE);

  const { t } = useTranslation(["common", "faultCodes"]);
  const permissionsList = useSelector((state: any) => state?.appState)
    ?.permissions?.faultCodes;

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
            value: t("maintenance", { ns: ["faultCodes"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("FaultCodes", { ns: ["faultCodes"] }),
            path: "/maintenance/fault-codes",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const updateFaultCodesColumnPreferences = (data: any) => {
    const payload = {
      type: USER_PREFERENCE_NAME,
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateFaultCodesColumnPreferences(payload).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const fetchFaultCodesList = () => {
    GetFaultCodesList().then((res: any) => {
      if (!(res?.data) || (Array.isArray(res?.data) && res.data.length === 0))
        setFaultCodesList([]);
      else setFaultCodesList(res?.data);
    });
  };

  const fetchFaultCodesColumnPreferences = () => {
    GetFaultCodesColumn(defaultSite?.defaultSite).then((res: any) => {
      let columns = getColumnPreferences(VISIBLE_COLUMN, JSON.parse(res?.data));
      if (!columns.isSame) {
        updateFaultCodesColumnPreferences(columns.columnsEnabled);
      } else {
        setSelectedColumn(columns.columnsEnabled);
      }
    });
  };

  const handleDeleteBtnClick = (row: any) => {
    deleteFaultCode.current = row;
    setDeleteDialogOpen(true);
  };

  const userPermissions = useMemo(() => {
    return {
      view: permissionsList?.read,
      create: permissionsList?.create,
      delete: permissionsList?.delete,
      edit: permissionsList?.edit,
      export: permissionsList?.export,
    };
  }, [permissionsList]);

  const handleAdd = () => {
    setFormDrawerOpen(true);
    formInitialValue.current = DEFAULT_FORM_VALUE;
    if (!disciplineList || disciplineList.length === 0) {
      AssetTypeDiscipline().then((res) => {
        setDisciplineList(res?.data ?? []);
      });
    }
  };

  const handleEdit = (row: any) => {
    if (!row?.id) return;
    formInitialValue.current = row ?? DEFAULT_FORM_VALUE;
    setFormDrawerOpen(true);
    if (!disciplineList || disciplineList.length === 0) {
      AssetTypeDiscipline().then((res) => {
        setDisciplineList(res?.data ?? []);
      });
    }
  };
  const handleDelete = () => {
    if (!deleteFaultCode.current) return;

    const rowId = deleteFaultCode.current?.id;
    deleteFaultCode.current = null;
    DeleteFaultCode(rowId)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          fetchFaultCodesList();
          showToast(t("faultCodeDeleted", { ns: ["faultCodes"] }), "success");
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  useEffect(() => {
    if (defaultSite?.defaultSiteID) {
      fetchFaultCodesList();
      fetchFaultCodesColumnPreferences();
    }
  }, [defaultSite?.defaultSiteID, defaultSite?.currentSiteId]);

  const columns: GridColDef[] = [
    {
      field: "faultCode",
      headerName: t("FaultCode", { ns: ["faultCodes"] }),
      headerClassName: "super-theme--header",
      flex: 3,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "discipline",
      headerName: t("Discipline", { ns: ["faultCodes"] }),
      headerClassName: "super-theme--header",
      flex: 3,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "description",
      headerName: t("Description", { ns: ["faultCodes"] }),
      headerClassName: "super-theme--header",
      flex: 3,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    ...(userPermissions?.edit || userPermissions?.delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",
            minWidth: 100,
            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 1,
            resizable: false,
            renderCell: (params: any) => params?.value,
          },
        ]
      : []),
  ];

  const handleFaultCodeDetails = (faultCodeId: any) => {
    navigate(
      `/${defaultSite?.defaultSite}/maintenance/fault-codes/${faultCodeId}`
    );
  };

  const tableInfo: ITableInfo = {
    data: faultCodesList,
    columns: columns,
    pagination: true,
    checkBox: false,
    actions: true,
    id: "id",
    actionsType: ACTIONS,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: updateFaultCodesColumnPreferences,
    },
    export: userPermissions?.export,
    exportName: EXPORT_NAME,
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: { ...DEFAULT_PAYLOAD, siteId: defaultSite?.defaultSiteID },
  };

  const deleteConfigProps = {
    open: deleteDialogOpen,
    dialogCancelContent: dialogDeleteContent,
    handleCancel: () => setDeleteDialogOpen(false),
    handleClose: handleDelete,
    data: deleteFaultCode.current?.faultCode,
  };

  const faultCodesFormProps = {
    initialValues: formInitialValue.current,
    disciplineAttributes: disciplineList,
    handleDrawerClose: () => {
      setFormDrawerOpen(false);
    },
    updateList: fetchFaultCodesList,
  };

  return {
    tableInfo,
    breadcrumbs,
    userPermissions,
    faultCodesFormProps,
    formDrawerOpen,
    handleFaultCodeDetails,
    setFormDrawerOpen,
    fetchFaultCodesList,
    handleEdit,
    handleAdd,
    handleDeleteBtnClick,
    deleteConfigProps,
  };
};

export default useFaultCodesHandler;
