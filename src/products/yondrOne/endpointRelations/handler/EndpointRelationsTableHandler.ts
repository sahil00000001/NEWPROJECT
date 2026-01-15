import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { IData } from "../model/EndpointRelationsInterface";
import i18n from "../../../../core/i18n/i18n";
import { RootState } from "../../../../store/Store";
import { showToast } from "../../../../components/toast/Toast";
import {
  SORTING,
  PAGINATION,
  PAYLOAD,
  DEFAULTCOLUMN,
  FILTER_FIELDS,
  API_EXPORT_TO_EXCEL,
} from "../constants/EndpointRealationsConstants";
import { GridColDef } from "@mui/x-data-grid";
import {
  UpdateEndpointRelationsColumns,
  EndpointRelationsColumns,
  EndpointRelationsdata,
  GetMetricNameOptions,
  GetMetricLocationOptions,
} from "../provider/EndpointRelationsProvider";
import {
  getColumnPreferences,
  getformattedDateTime,
} from "../../../../core/utilities/Misc";
import { getLocalization } from "../../../../core/utilities/localizationUtils";

const filterNullOrEmptyNames = (data: any[]) =>
  Array.isArray(data)
    ? data.filter((item) => item && item.name !== null && item.name !== "")
    : [];

const assignSequentialIds = (data: any[]) =>
  data?.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

const EndpointRelationHandler = () => {
  const { t } = useTranslation(["endpointRelations", "common"]);
  const defaultSite = useSelector((store: any) => store.appState);

  const [items, setItems] = useState<IData[]>([]);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const [totalCount, setTotalCount] = useState<number>(0);
  const [metricNameOptions, setMetricNameOptions] = useState<any[]>([]);
  const [metricLocationOptions, setMetricLocationOptions] = useState<any[]>([]);
  const [isDropdownLoading, setIsDropdownLoading] = useState(false);

  const [formValues, setFormValues] = useState({
    metricId: null as string | null,
    metricLocationId: null as string | null,
  });

  const { control, watch, setValue } = useForm<{
    [FILTER_FIELDS.METRIC_NAME]: string | null;
    [FILTER_FIELDS.METRIC_LOCATION]: string | null;
  }>({
    defaultValues: {
      [FILTER_FIELDS.METRIC_NAME]: null,
      [FILTER_FIELDS.METRIC_LOCATION]: null,
    },
  });

  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasEndpointRelationsPermission = useMemo(() => {
    return {
      Export: permissions.endpointRelations?.export || false,
      View: permissions.endpointRelations?.read || false,
    };
  }, [permissions]);

  const [payload, setPayload] = useState<
    typeof PAYLOAD & {
      filter?: { metricName?: string; metricLocation?: string };
    }
  >({
    siteId: currentSiteId,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "",
    sortColumn: "",
    searchQuery: "",
    filter: {
      metricName: "",
      metricLocation: "",
    },
  });

  const [paginationOptions, setPaginationOptions] = useState<typeof PAGINATION>(
    {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    }
  );

  const [sortingOptions, setSortingOptions] = useState<typeof SORTING>({
    sortOrder: "",
    sortColumn: "",
  });

  const formatDate = (date: Date | string | null, showTime = true) =>
    getformattedDateTime({ date, showTime, defaultSite });

  const getLocationNameById = (id: string | number | null): string =>
    metricLocationOptions.find((opt) => opt.id === id)?.name || "";

  const getMetricNameById = (id: string | number | null): string =>
    metricNameOptions.find((opt) => opt.id === id)?.name || "";

  const fetchDropdownOptions = async () => {
    if (!currentSiteId) return;
    setIsDropdownLoading(true);
    try {
      const [metricNamesRes, locationsRes] = await Promise.all([
        GetMetricNameOptions(currentSiteId),
        GetMetricLocationOptions(currentSiteId),
      ]);

      const filteredMetricNames = filterNullOrEmptyNames(metricNamesRes?.data);
      const filteredLocations = assignSequentialIds(
        filterNullOrEmptyNames(locationsRes?.data)
      );

      setMetricNameOptions(filteredMetricNames);
      setMetricLocationOptions(filteredLocations);
    } catch (error) {
      console.error("Error fetching dropdown options:", error);
      showToast(
        t("dropdownError", {
          ns: "common",
          defaultValue: "Error fetching dropdown options",
        }),
        "error"
      );
      setMetricNameOptions([]);
      setMetricLocationOptions([]);
    } finally {
      setIsDropdownLoading(false);
    }
  };

  const metricNameValue = watch(FILTER_FIELDS.METRIC_NAME);
  const metricLocationValue = watch(FILTER_FIELDS.METRIC_LOCATION);

  useEffect(() => {
    if (metricNameValue !== undefined) {
      const name = metricNameValue ? getMetricNameById(metricNameValue) : null;
      handleDropdownChange(FILTER_FIELDS.METRIC_NAME, metricNameValue, name);
      setFormValues((prev) => ({ ...prev, metricId: metricNameValue }));
    }
  }, [metricNameValue]);

  useEffect(() => {
    if (metricLocationValue !== undefined) {
      const loc = metricLocationValue
        ? getLocationNameById(metricLocationValue)
        : null;
      handleDropdownChange(
        FILTER_FIELDS.METRIC_LOCATION,
        metricLocationValue,
        loc
      );
      setFormValues((prev) => ({
        ...prev,
        metricLocationId: metricLocationValue,
      }));
    }
  }, [metricLocationValue]);

  useEffect(() => {
    if (formValues.metricId)
      setValue(FILTER_FIELDS.METRIC_NAME, formValues.metricId);
    if (formValues.metricLocationId)
      setValue(FILTER_FIELDS.METRIC_LOCATION, formValues.metricLocationId);
  }, [formValues, setValue]);

  const handleDropdownChange = async (
    type: "metricName" | "metricLocation",
    selectedValue: string | null,
    displayValue?: string | null
  ) => {
    if (!currentSiteId) return;

    if (selectedValue === null) {
      setPayload((prev) => ({
        ...prev,
        filter: { ...prev.filter, [type]: "" },
        pageNumber: 1,
      }));

      if (type === FILTER_FIELDS.METRIC_NAME) {
        const res = await GetMetricLocationOptions(currentSiteId);
        setMetricLocationOptions(
          assignSequentialIds(filterNullOrEmptyNames(res.data))
        );
      }
      return;
    }

    let payloadValue = displayValue || selectedValue;

    if (type === FILTER_FIELDS.METRIC_NAME) {
      const res = await GetMetricLocationOptions(currentSiteId, payloadValue);
      setMetricLocationOptions(
        assignSequentialIds(filterNullOrEmptyNames(res.data))
      );
    }

    setPayload((prev) => ({
      ...prev,
      filter: { ...prev.filter, [type]: payloadValue },
      pageNumber: 1,
    }));
  };

  const dropdownConfig = useMemo(
    () => ({
      enabled: true,
      dropdowns: [
        {
          name: FILTER_FIELDS.METRIC_NAME,
          label: t("MetricName", { ns: "endpointRelations" }),
          placeholder: "Select Metric Name",
          options: metricNameOptions,
          loading: isDropdownLoading,
          control,
          clearable: true,
        },
        {
          name: FILTER_FIELDS.METRIC_LOCATION,
          label: t("MetricLocation", { ns: "endpointRelations" }),
          placeholder: "Select Metric Location",
          options: metricLocationOptions,
          loading: isDropdownLoading,
          control,
          clearable: true,
        },
      ],
    }),
    [metricNameOptions, metricLocationOptions, isDropdownLoading, control, t]
  );

  const handleColumnUpdate = (data: any) => {
    const payload = {
      type: "EndpointRelations",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateEndpointRelationsColumns(payload, {
      showLoader: false,
      showToastOn404: false,
    })
      .then(() => setSelectedColumn(data))
      .catch((err) => console.error("Error updating columns:", err));
  };

  useEffect(() => {
    if (!defaultSite?.defaultSite) return;
    EndpointRelationsColumns(defaultSite.defaultSite, {
      showToastOn404: false,
      showLoader: false,
    }).then((res: any) => {
      const columns = getColumnPreferences(
        DEFAULTCOLUMN,
        JSON.parse(res?.data)
      );
      if (!columns.isSame) handleColumnUpdate(columns.columnsEnabled);
      else setSelectedColumn(columns.columnsEnabled);
    });
  }, [t, i18n.language, defaultSite?.defaultSite, currentSiteId]);

  useEffect(() => {
    if (currentSiteId) fetchDropdownOptions();
  }, [currentSiteId]);

  useEffect(() => {
    if (currentSiteId) getEndpointRelationsData(payload);
  }, [payload, currentSiteId]);

  const getEndpointRelationsData = (payload: any) => {
    if (!currentSiteId) return;
    const dataPayload = {
      siteId: currentSiteId,
      pageNumber: payload.pageNumber,
      pageSize: payload.pageSize,
      sortOrder: payload.sortOrder || "",
      sortColumn: payload.sortColumn || "",
      searchQuery: payload.searchQuery || "",
      metricName: payload.filter?.metricName || "",
      metricLocation: payload.filter?.metricLocation || "",
      localization: getLocalization(),
    };

    EndpointRelationsdata(dataPayload)
      .then((res: any) => {
        const dataArray =
          res.data?.endpointRelations ||
          res.data?.relations ||
          res.data?.data ||
          (Array.isArray(res.data) ? res.data : []);

        const total = res.data?.totalCount || dataArray?.length || 0;

        const formattedData = dataArray.map((item: any, index: number) => ({
          ...item,
          id: item.id || index + 1,
          recordedAt: formatDate(item.recordedAt),
          ingestedAt: formatDate(item.ingestedAt),
          value:
            item.value !== null && item.value !== undefined
              ? Number(item.value)
              : null,
        }));

        setItems(formattedData);
        setTotalCount(total);
      })
      .catch((err) => {
        console.error("Error fetching endpoint relations:", err);
        showToast(t("wrong", { ns: "common" }), "error");
        setItems([]);
        setTotalCount(0);
      });
  };

  const handleTableChanges = (
    changes: any,
    event: string,
    sortType?: string
  ) => {
    if (event === "sort") {
      const sortOrder = changes?.sort || sortType || "";
      const sortColumn = changes?.field || payload.sortColumn;

      setSortingOptions({ sortOrder, sortColumn });
      setPayload((prev) => ({ ...prev, sortOrder, sortColumn }));
      return;
    }

    if (event === "pagination" && changes?.pageSize) {
      setPayload((prev) => ({
        ...prev,
        pageNumber: changes.page + 1,
        pageSize: changes.pageSize,
      }));
      setPaginationOptions((prev) => ({
        ...prev,
        currentPage: changes.page,
        pageSize: changes.pageSize,
      }));
      return;
    }

    if (event === "search") {
      const query =
        typeof changes === "string"
          ? changes.trim()
          : changes?.searchTerm?.trim() || "";
      setPayload((prev) => ({ ...prev, searchQuery: query, pageNumber: 1 }));
      setPaginationOptions((prev) => ({ ...prev, currentPage: 0 }));
    }
  };

  const columns = useMemo(
    (): GridColDef[] => [
      {
        field: "metricName",
        headerName: t("MetricName", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 300,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "metricLocation",
        headerName: t("MetricLocation", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 200,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "endpointName",
        headerName: t("EndpointName", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: false,
        disableColumnMenu: true,
        width: 400,
      },
      {
        field: "unit",
        headerName: t("Unit", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 50,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "linkedAsset",
        headerName: t("LinkedAsset", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 300,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "recordedAt",
        headerName: t("RecordedAt", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 200,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "ingestedAt",
        headerName: t("IngestedAt", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 200,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "value",
        headerName: t("Value", { ns: ["endpointRelations"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        width: 150,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => {
          const value = params.value;
          if (value === null || value === undefined) return "-";
          return typeof value === "number" ? value.toFixed(2) : value;
        },
      },
    ],
    [t]
  );

  const TableInfo = useMemo(
    () => ({
      data: items,
      totalCount,
      columns,
      pagination: true,
      paginationOptions,
      checkBox: false,
      search: true,
      filters: false,
      sort: true,
      sortOptions: sortingOptions,
      dropdown: dropdownConfig.enabled,
      dropdownConfig,
      tableType: "server",
      deleteAll: false,
      export: hasEndpointRelationsPermission.Export,
      exportName: "EndpointRelations",
      exportEndpoint: API_EXPORT_TO_EXCEL,
      exportPayload: {
        siteId: currentSiteId,
        pageNumber: payload.pageNumber,
        pageSize: payload.pageSize,
        sortOrder: payload.sortOrder || "",
        sortColumn: payload.sortColumn || "",
        searchQuery: payload.searchQuery || "",
        metricName: payload.filter?.metricName || "",
        metricLocation: payload.filter?.metricLocation || "",
        localization: getLocalization(),
      },
      disableExport: items.length,
      manageColumn: {
        selectedColumn,
        updateColumns: handleColumnUpdate,
      },
      columnVisibilityModel: selectedColumn,
      tableHeaderClassName: "endPoint-header",
    }),
    [
      items,
      totalCount,
      columns,
      paginationOptions,
      sortingOptions,
      dropdownConfig,
      hasEndpointRelationsPermission,
      payload,
      selectedColumn,
      currentSiteId,
    ]
  );

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: "home" }),
        parentPath: defaultSite?.defaultSite
          ? `/${defaultSite.defaultSite}/home`
          : "/home",
        isActive: true,
        children: [
          {
            value: t("Telemetry", { ns: "endpointRelations" }),
            path: "#",
            isActive: false,
          },
          {
            value: t("Relations", { ns: "endpointRelations" }),
            path: "/telemetry/endpoint-relations",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  const handleDetailsRedirection = (tag: string) => {
    const route = `/${defaultSite?.defaultSite}/telemetry/endpointrelations/endpoint-details?tag=${tag}`;
    window.open(route, "_blank");
  };

  return {
    breadcrumbs,
    payload,
    paginationOptions,
    sortingOptions,
    totalCount,
    selectedColumn,
    TableInfo,
    handleDetailsRedirection,
    handleTableChanges,
    getEndpointRelationsData,
    handleColumnUpdate,
    hasEndpointRelationsPermission,
  };
};

export default EndpointRelationHandler;
