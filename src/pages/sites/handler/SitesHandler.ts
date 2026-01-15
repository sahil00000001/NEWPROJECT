import { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import i18n from "../../../core/i18n/i18n";
import {
  GetCurrencies,
  SitesList,
  DeleteSite,
  SitesColumn,
  UpdateSitesColumn,
  GetSiteStatus,
} from "../provider/SitesProvider";
import { ICurrency } from "../modal/SitesInterface";
import { useNavigate } from "react-router-dom";
import { showToast } from "../../../components/toast/Toast";
import {
  API_EXPORT_TO_EXCEL,
  ERROR,
  SEARCHABLE_FIELDS,
  SUCCESS,
} from "../constants/SitesConstants";
import { BUILDINGS, SITES } from "../constants/SitesConstants";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { setLocationData } from "../redux/AssetLocationRedux";
import React from "react";
import { GLOBAL } from "../../../app/constants/AppConstants";
import { isGlobal } from "../../../core/constants/AppConstants";

const SitesHandler = () => {
  const { t } = useTranslation(["common", "sites"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [disabled, setDisabled] = useState<boolean>(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currency, setCurrency] = useState<ICurrency[]>([]);
  const [SiteStatus, setSiteStatus] = useState<any[]>([]);
  const [exportPayload, setExportPayload] = useState({
    siteName: "",
    pageNumber: 1,
    pageSize: 0,
    sortOrder: "",
    sortColumn: "",
    searchQuery: "",
  });
  const updateExportSearchQuery = (searchQuery: string) => {
    setExportPayload((prev) => ({
      ...prev,
      searchQuery,
    }));
  };
  const [siteValues, setSiteValues] = useState<any>({
    siteId: 0,
    name: "",
    city: "",
    latitude: "",
    longitude: "",
    siteURL: "",
    siteStatus: "",
    description: "",
    currencyId: "",
  });
  const defaultSite = useSelector((store: RootState) => store.appState);
  const isGlobalProject = import.meta.env.VITE_APP_NAME === GLOBAL;
  const [selectedColumn, setSelectedColumn] = useState<any>([]);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      SitesColumn(defaultSite?.defaultSite, {
        showToastOn404: false,
        showLoader: false,
      }).then((res: any) => {
        setSelectedColumn(JSON.parse(res?.data));
      });
      getSitesList();
    }
    setExportPayload((prev) => ({
      ...prev,
      siteName: defaultSite?.defaultSite || "",
    }));
  }, [t, i18n, defaultSite?.defaultSite]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "Sites",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateSitesColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const columns: GridColDef[] = useMemo(() => {
    const baseColumns = [
      {
        field: "name",
        headerName: t("name", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "description",
        headerName: t("description", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "city",
        headerName: t("city", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
      {
        field: "currency",
        headerName: t("currency", { ns: ["sites"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
      },
    ];

    if (isGlobal) {
      baseColumns.push(
        {
          field: "latitude",
          headerName: t("latitude", { ns: ["sites"] }),
          headerClassName: "super-theme--header",
          flex: 2,
          filterable: false,
          sortable: true,
          disableColumnMenu: true,
        },
        {
          field: "longitude",
          headerName: t("longitude", { ns: ["sites"] }),
          headerClassName: "super-theme--header",
          flex: 2,
          filterable: false,
          sortable: true,
          disableColumnMenu: true,
        },
        {
          field: "siteURL",
          headerName: t("siteURL", { ns: ["sites"] }),
          headerClassName: "super-theme--header",
          flex: 3.5,
          filterable: false,
          sortable: true,
          disableColumnMenu: true,
        },
        {
          field: "siteStatus",
          headerName: t("siteStatus", { ns: ["common", "sites"] }),
          headerClassName: "super-theme--header",
          flex: 1.5,
          filterable: false,
          sortable: true,
          disableColumnMenu: true,
        }
      );
    }

    return baseColumns;
  }, [t]);

  const actions = useMemo(
    () => ({ edit: true, delete: true, view: false, add: true }),
    []
  );

  const getSitesList = useCallback(() => {
    const payload = {
      siteName: defaultSite?.defaultSite,
      pageNumber: 1,
      pageSize: 1000,
      sortOrder: "",
      sortColumn: "",
      searchQuery: "",
    };
    setShowLoader(true);
    SitesList(payload).then((res: any) => {
      if (
        res &&
        res.data &&
        Array.isArray(res.data.sites) &&
        res.data.sites.length > 0
      ) {
        const filteredSites = res.data.sites.map((site: any, index: number) => {
          const filteredSite = SEARCHABLE_FIELDS.reduce((obj: any, key) => {
            if (site.hasOwnProperty(key)) {
              obj[key] = site[key];
            }
            return obj;
          }, {});
          return {
            ...filteredSite,
            id: site.siteId,
            fieldId: index + 1,
            latitude: site.latitude,
            longitude: site.longitude,
            siteURL: site.siteURL,
            siteStatus: site.siteStatus,
          };
        });

        setItems(filteredSites);
      } else {
        setItems([]);
      }
      setShowLoader(false);
    });
  }, [columns, defaultSite]);

  const getCurrencies = useCallback(async () => {
    const response = await GetCurrencies();
    const data = response.data.map((currency: ICurrency) => ({
      id: currency.id.toString(),
      name: currency.name,
    }));
    setCurrency(data);
    return data;
  }, []);

  const getSiteStatus = useCallback(async () => {
    const response = await GetSiteStatus();

    const data = response.data.map((Sitestatus: ICurrency) => ({
      id: Sitestatus.id.toString(),
      name: Sitestatus.name,
    }));
    setSiteStatus(data);
    return data;
  }, []);

  // Helper function to load required data for add/edit operations
  const loadFormData = useCallback(async () => {
    const promises = [];
    if (currency.length === 0) {
      promises.push(getCurrencies());
    }
    if (SiteStatus.length === 0) {
      promises.push(getSiteStatus());
    }
    if (promises.length > 0) {
      return Promise.all(promises);
    }
    return Promise.resolve([currency, SiteStatus]);
  }, [currency, SiteStatus, getCurrencies, getSiteStatus]);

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
            value: t("administration", { ns: ["sites"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("sites", { ns: ["sites"] }),
            path: `${SITES}`,
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const dialogContent = {
    title: t("deleteTitle", { ns: ["sites", "common"] }),
    content: isGlobalProject
      ? t("deleteContent", { ns: ["sites", "common"] })
      : t("deleteContentForAssets", { ns: ["sites", "common"] }),
    cancel: t("deleteCancel", { ns: ["sites", "common"] }),
    ok: t("deleteOk", { ns: ["sites", "common"] }),
  };

  const handleDialogCancel = useCallback(() => {
    setConfirmationOpen(false);
  }, []);

  const handleAdd = useCallback(() => {
    const emptyForm = {
      siteId: 0,
      name: "",
      city: "",
      description: "",
      currencyId: "",
      latitude: "",
      longitude: "",
      siteURL: "",
      siteStatus: "",
    };
    setSiteValues(emptyForm);
    loadFormData().then(() => {
      setDrawerOpen(true);
    });
  }, [loadFormData]);

  const handleEdit = useCallback(
    (row: any) => {
      loadFormData().then(([currencies, Sitestatus]) => {
        const currenciesToUse = currencies || currency;
        const statusToUse = Sitestatus || SiteStatus;

        const selectedCurrency = currenciesToUse.find(
          (c: any) => c.name === row.currency
        );
        const selectedStatus = statusToUse.find(
          (c: any) => c.name === row.siteStatus
        );

        let editForm: any = {
          siteId: row?.id,
          name: row.name,
          city: row.city,
          email: row.email,
          description: row.description,
          currencyId: selectedCurrency ? selectedCurrency.id.toString() : "",
        };
        if (isGlobal) {
          editForm = {
            ...editForm,
            latitude: row.latitude,
            longitude: row.longitude,
            siteURL: row.siteURL,
            siteStatus: selectedStatus ? selectedStatus.id.toString() : "",
          };
        }

        setSiteValues(editForm);
        setDrawerOpen(true);
      });
    },
    [currency, SiteStatus, loadFormData]
  );
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasReadBuildingPermission = React.useMemo(() => {
    return permissions.buildings?.read;
  }, [permissions]);
  const hasSitePermission = React.useMemo(() => {
    return {
      Create: permissions.sites?.create,
      Delete: permissions.sites?.delete,
      Edit: permissions.sites?.edit,
      Export: permissions.sites?.Export,
      View: permissions.sites?.read,
    };
  }, [permissions]);

  const sitesTableInfo = {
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
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: hasSitePermission.Export,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportName: "Sites",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: exportPayload,
    searchQuery: "",
    updateExportSearchQuery: updateExportSearchQuery,
  };

  const handleSiteClick = (site: { id: string; name: string }) => {
    dispatch(setLocationData({ siteName: site.name, siteId: site.id }));
    navigate(`${BUILDINGS}?sitename=${site.name}`, {
      state: { siteId: site.id },
    });
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  };

  const handleSiteDelete = () => {
    setDisabled(true);
    setConfirmationOpen(false);
    DeleteSite(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        getSitesList();
        showToast(t("siteDeleted", { ns: ["sites"] }), SUCCESS);
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["sites"] }), ERROR);
      }
    });
  };

  const handleCancel = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const handleOnSubmitSuccess = useCallback(() => {
    getSitesList();
    setDrawerOpen(false);
  }, [getSitesList]);

  return {
    breadcrumbs,
    sitesTableInfo,
    confirmationOpen,
    showLoader,
    drawerOpen,
    dialogContent,
    disabled,
    selectedRow,
    siteValues,
    currency,
    SiteStatus,
    hasReadBuildingPermission,
    hasSitePermission,
    setConfirmationOpen,
    setDrawerOpen,
    handleDialogCancel,
    handleSiteClick,
    handleSiteDelete,
    handleDelete,
    handleCancel,
    handleOnSubmitSuccess,
    handleAdd,
    handleEdit,
  };
};

export default SitesHandler;
