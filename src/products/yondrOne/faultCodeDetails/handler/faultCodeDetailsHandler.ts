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
  FAILURE_TYPE_OPTIONS,
  USER_PREFERENCE_NAME,
  VISIBLE_COLUMN,
} from "../constants/faultCodeDetailsConstants";
import {
  IFaultCauseData,
  INewFaultCause,
  ITableInfo,
} from "../models/faultCodeDetailsInterface";
import {
  GetFaultCausesList,
  GetFaultCodeDetailsColumn,
  UpdateFaultCodeDetailsColumnPreferences,
  DeleteFaultCode,
} from "../provider/faultCodeDetailsProvider";
import i18n from "../../../../core/i18n/i18n";
import { getColumnPreferences } from "../../../../core/utilities/Misc";
import { showToast } from "../../../../components/toast/Toast";
import { useNavigate, useParams } from "react-router-dom";

const useFaultCodesHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const [faultCausesList, setFaultCausesList] = useState<IFaultCauseData[]>([]);

  const { faultCodeId } = useParams<{ faultCodeId : string}>();
  const navigate = useNavigate();
  const faultCodeName = useRef<string>("");
  const defaultFormValues = useRef<INewFaultCause>({
    ...DEFAULT_FORM_VALUE,
    faultCode: faultCodeName.current,
  });

  const [formDrawerOpen, setFormDrawerOpen] = useState<boolean>(false);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);

  const deleteFaultCause = useRef<IFaultCauseData | null>(null);
  const formInitialValue = useRef<INewFaultCause>(DEFAULT_FORM_VALUE);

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
            path: defaultSite?.defaultSite
              ? "/" + defaultSite?.defaultSite + "/maintenance/fault-codes"
              : "/maintenance/fault-codes",
            isActive: true,
          },
          {
            value: faultCodeName.current,
            path: "/maintenance/fault-codes/" + faultCodeName.current,
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite, faultCodeName.current]
  );

  const updateFaultCodeDetailsColumnPreferences = (data: any) => {
    const payload = {
      type: USER_PREFERENCE_NAME,
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateFaultCodeDetailsColumnPreferences(payload).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const fetchFaultCausesList = () => {
    GetFaultCausesList(faultCodeId!)
      .then((res: any) => {
        if (!res?.data) {
          throw new Error("No response from GetFaultCausesList");
        }
        faultCodeName.current = res?.data?.faultCode ?? "";
        defaultFormValues.current.faultCode = faultCodeName.current;
        setFaultCausesList(res?.data?.failureCause ?? []);
      })
      .catch((error: any) => {
        if (error) {
          navigate(`/${defaultSite?.defaultSite}/maintenance/fault-codes`);
        }
      });
  };

  const fetchFaultCodeDetailsColumnPreferences = () => {
    GetFaultCodeDetailsColumn(defaultSite?.defaultSite).then(
      (res: any) => {
        let columns = getColumnPreferences(
          VISIBLE_COLUMN,
          JSON.parse(res?.data)
        );
        if (!columns.isSame) {
          updateFaultCodeDetailsColumnPreferences(columns.columnsEnabled);
        } else {
          setSelectedColumn(columns.columnsEnabled);
        }
      }
    );
  };

  const handleDeleteBtnClick = (row: any) => {
    deleteFaultCause.current = row;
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
    formInitialValue.current = defaultFormValues.current;
  };

  const handleEdit = (row: any) => {
    if (!row?.id) return;
    formInitialValue.current = row ?? defaultFormValues.current;
    setFormDrawerOpen(true);
  };
  const handleDelete = () => {
    if (!deleteFaultCause.current) return;

    const rowId = deleteFaultCause.current?.id;
    const failureType = deleteFaultCause.current?.type;
    deleteFaultCause.current = null;
    DeleteFaultCode(rowId, failureType)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          fetchFaultCausesList();
          showToast(t("faultCauseDeleted", { ns: ["faultCodes"] }), "success");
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
      fetchFaultCausesList();
      fetchFaultCodeDetailsColumnPreferences();
    }
  }, [defaultSite?.defaultSiteID, defaultSite?.currentSiteId]);

  const columns: GridColDef[] = [
    {
      field: "type",
      headerName: t("Type", { ns: ["faultCodes"] }),
      headerClassName: "super-theme--header",
      flex: 3,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
    },
    {
      field: "name",
      headerName: t("Name", { ns: ["faultCodes"] }),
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
      field: "recommendation",
      headerName: t("Recommendation", { ns: ["faultCodes"] }),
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

  const tableInfo: ITableInfo = {
    data: faultCausesList,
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
      updateColumns: updateFaultCodeDetailsColumnPreferences,
    },
    export: userPermissions?.export,
    exportName: EXPORT_NAME,
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: { ...DEFAULT_PAYLOAD, siteId: defaultSite?.defaultSiteID, faultCodeId: Number(faultCodeId) },
  };

  const deleteConfigProps = {
    open: deleteDialogOpen,
    dialogCancelContent: dialogDeleteContent,
    handleCancel: () => setDeleteDialogOpen(false),
    handleClose: handleDelete,
    data: deleteFaultCause.current?.name,
  };

  const faultCodesFormProps = {
    initialValues: formInitialValue.current,
    faultCodeId: faultCodeId,
    faultCauseTypeAttributes: FAILURE_TYPE_OPTIONS,
    handleDrawerClose: () => {
      setFormDrawerOpen(false);
    },
    updateList: fetchFaultCausesList,
  };

  return {
    tableInfo,
    breadcrumbs,
    userPermissions,
    deleteConfigProps,
    faultCodesFormProps,
    formDrawerOpen,
    handleDeleteBtnClick,
    handleEdit,
    handleAdd,
  };
};

export default useFaultCodesHandler;
