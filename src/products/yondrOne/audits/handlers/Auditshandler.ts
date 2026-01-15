import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import React from "react";
import {
  IAuditLogData,
  IAuditLogListPayload,
  IAuditLogsTableInfo,
  IAuditLogsApiResponse,
  IDropdownOption,
  IPaginationState,
  ISortingState,
} from "../model/AuditsInterface";
import {
  GetAuditLogsList,
  GetAuditLogsColumns,
  UpdateAuditLogsColumns,
  GetAuditTypes,
} from "../providers/AuditsProvider";
import { DEFAULT_AUDIT_TYPE, API_AUDIT_LOGS_EXPORT } from "../constants/AuditConstants";
import { RootState } from "../../../../store/Store";
import { showToast } from "../../../../components/toast/Toast";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const DEFAULT_PAGE_SIZE = 50;
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

const DEFAULT_PAGINATION: IPaginationState = {
  size: PAGE_SIZE_OPTIONS,
  currentPage: 0,
  pageSize: DEFAULT_PAGE_SIZE,
};

const DEFAULT_SORTING: ISortingState = {
  sortOrder: "desc",
  sortColumn: "modifiedOn",
};

const AuditLogsHandler = () => {
  const { t } = useTranslation(["common", "auditLogs"]);
  const { getFormattedDateTime } = useDateTimeUtil();

  const { currentSiteId, defaultSite, permissions } = useSelector(
    (state: RootState) => state.appState
  );

  const { control, setValue } = useForm({
    defaultValues: { auditType: DEFAULT_AUDIT_TYPE },
  });

  const watchedAuditType = useWatch({
    control,
    name: "auditType",
    defaultValue: DEFAULT_AUDIT_TYPE,
  });

  const [auditTypeOptions, setAuditTypeOptions] = useState<IDropdownOption[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [items, setItems] = useState<IAuditLogData[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [dataKeys, setDataKeys] = useState<string[]>([]);
  const [selectedColumn, setSelectedColumn] = useState<Record<string, boolean>>({});
  const [pagination, setPagination] = useState<IPaginationState>(DEFAULT_PAGINATION);
  const [sorting, setSorting] = useState<ISortingState>(DEFAULT_SORTING);
  const [, setSearchQuery] = useState("");
  const searchQueryRef = useRef("");
  const lastFetchKey = useRef("");
  const isFetching = useRef(false);
  const prevAuditType = useRef<string | null>(null);

  const selectedAuditType = useMemo(
    () => (typeof watchedAuditType === "string" ? watchedAuditType : DEFAULT_AUDIT_TYPE),
    [watchedAuditType]
  );

  const hasAuditLogsPermission = useMemo(
    () => ({ 
      View: permissions?.auditLogs?.read ?? false,
      Export: permissions?.auditLogs?.export ?? false,
    }),
    [permissions]
  );

  const breadcrumbLabel = useMemo(() => {
    const selected = auditTypeOptions.find((opt) => opt.id === selectedAuditType);
    return selected?.name || t("auditLogs", { ns: ["auditLogs"] });
  }, [selectedAuditType, auditTypeOptions, t]);

  const buildPayload = useCallback(
    (overrides: Partial<IAuditLogListPayload> = {}): IAuditLogListPayload => ({
      siteId: currentSiteId,
      auditType: selectedAuditType,
      pageNumber: pagination.currentPage + 1,
      pageSize: pagination.pageSize,
      sortOrder: sorting.sortOrder,
      sortColumn: sorting.sortColumn,
      searchQuery: searchQueryRef.current,
      ...overrides,
    }),
    [currentSiteId, selectedAuditType, pagination, sorting]
  );

  const isValidDateString = useCallback((value: string | number | Date): boolean => {
    if (!value) return false;
    
    if (value instanceof Date) {
      return !isNaN(value.getTime());
    }
    
    const stringValue = String(value).trim();
    
    if (/^\d+$/.test(stringValue)) {
      return false;
    }
    const dateObject: Date = new Date(stringValue);
    const isValidDate: boolean = dateObject instanceof Date && !isNaN(dateObject.getTime());
    return isValidDate;
  }, []);

  const shouldShowTimeForField = useCallback((fieldKey: string): boolean => {
    const normalizedFieldName = fieldKey.toLowerCase().replace(/\s+/g, "");   
    const DATE_ONLY_FIELDS = [
      "warrantystartdate",
      "warrantyenddate", 
      "installdate",
      "installationdate",
      "deactivationdate",
    ];
    
    const isDateOnlyField = DATE_ONLY_FIELDS.some(field => 
      normalizedFieldName.includes(field)
    );
    return !isDateOnlyField;
  }, []);

  const formatDateField = useCallback((value: string | number | Date , fieldKey?: string): string => {
    if (!value) return "";
    
    try {
      if (!isValidDateString(value)) {
        return String(value);
      }
      
      const parsedDate = new Date(String(value).trim());
      const fieldName = fieldKey ?? "";
      const shouldDisplayTime = shouldShowTimeForField(fieldName);
      
      if (!shouldDisplayTime) {
        return getFormattedDateTime({
          date: value,
          showTime: false,
        }) as string;
      }
      const hasNonZeroTime = 
        parsedDate.getUTCHours() !== 0 ||
        parsedDate.getUTCMinutes() !== 0 ||
        parsedDate.getUTCSeconds() !== 0;
      
      const formatOptions = hasNonZeroTime 
        ? { hour12: false, second: "2-digit" as const }
        : {};
      
      return getFormattedDateTime({
        date: value,
        showTime: hasNonZeroTime,
        options: formatOptions,
      }) as string;
      
    } catch (error) {
      console.error("Error formatting date field:", error);
      return String(value);
    }
  }, [getFormattedDateTime, isValidDateString, shouldShowTimeForField]);

  const columns: GridColDef[] = useMemo(() => {
    return dataKeys.map((key) => {
      const lowerKey = key.toLowerCase();     
      const specificDateFields = ["modifiedon", "createdon"];
      const hasDateKeyword = lowerKey.includes("date");
      const isDateField = specificDateFields.includes(lowerKey) || hasDateKeyword;
      const isNameField = lowerKey.includes("name") || lowerKey.includes("email");
      const isFlexField = lowerKey === "comments" || lowerKey === "oldvalue" || lowerKey === "newvalue";
      const isOldNewValueField = lowerKey === "oldvalue" || lowerKey === "newvalue";

      const column: GridColDef = {
        field: key,
        headerName: t(key, { ns: ["auditLogs"], defaultValue: key }),
        headerClassName: "super-theme--header",
        sortable: !isFlexField,
        width: isNameField ? 200 : isDateField ? 200 : 150,
        filterable: false,
        disableColumnMenu: true,
        ...(isFlexField && { flex: 1 }),
      };

      if (isDateField && !isNameField) {
        column.renderCell = (params: GridRenderCellParams) => {
          const formatted = formatDateField(params?.value, key);
          return React.createElement(CustomTooltip, { 
            value: formatted, 
            children: formatted 
          });
        };
      }

      if (isOldNewValueField) {
        column.renderCell = (params: GridRenderCellParams) => {
          const fieldName = params.row?.fieldName || params.row?.FieldName || "";
          const fieldNameLower = fieldName.toLowerCase();
          
          const isDateRelatedField = 
            fieldNameLower.includes("date") || 
            fieldNameLower === "modifiedon" || 
            fieldNameLower === "createdon";
          
          if (isDateRelatedField) {
            const formatted = formatDateField(params?.value, fieldName);
            return React.createElement(CustomTooltip, { 
              value: formatted, 
              children: formatted 
            });
          }
          
          const displayValue = String(params?.value ?? "");
          return React.createElement(CustomTooltip, { 
            value: displayValue, 
            children: displayValue 
          });
        };
      }

      return column;
    });
  }, [dataKeys, t, formatDateField]);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite ? `/${defaultSite}/home` : "/home",
        isActive: true,
        children: [
          { value: t("administration", { ns: ["auditLogs"] }), path: "#", isActive: false },
          { value: t("audits", { ns: ["auditLogs"] }), path: "#", isActive: false },
        ],
      },
    ],
    [t, defaultSite]
  );

  const fetchAuditLogs = useCallback(
    (payload: IAuditLogListPayload, forceRefresh = false) => {
      const fetchKey = JSON.stringify(payload);

      if (!forceRefresh && isFetching.current) return;
      if (!forceRefresh && lastFetchKey.current === fetchKey) return;

      isFetching.current = true;
      lastFetchKey.current = fetchKey;

      GetAuditLogsList(payload)
        .then((res: any) => {
          const response: IAuditLogsApiResponse = res?.data;
          const logs = response?.auditLogs || [];

          setTotalCount(response?.totalCount || 0);
          if (logs.length > 0) {
            setDataKeys(Object.keys(logs[0]));
          }
          setItems(logs.map((log: any, idx: number) => ({ ...log, id: idx })));
        })
        .catch((err: any) => {
          console.error("Error fetching audit logs:", err?.message || err);
          showToast(t("wrong", { ns: ["common"] }), "error");
          setItems([]);
          setTotalCount(0);
        })
        .finally(() => {
          isFetching.current = false;
        });
    },
    [t]
  );

  const fetchColumns = useCallback((auditType: string, siteName: string) => {
    GetAuditLogsColumns(auditType, siteName, {
      showToastOn404: false,
      showLoader: false,
    })
      .then((res: any) => {
        setSelectedColumn(res?.data ? JSON.parse(res.data) : {});
      })
      .catch(() => setSelectedColumn({}));
  }, []);

  useEffect(() => {
    if (!currentSiteId || currentSiteId === 0 || !defaultSite) return;

    GetAuditTypes({ showLoader: false })
      .then((res: any) => {
        const types = res?.data?.auditTypes || [];
        const options: IDropdownOption[] = types.map((type: any) => ({
          id: type.type,
          name: type.displayName,
        }));
        setAuditTypeOptions(options);

        setValue("auditType", DEFAULT_AUDIT_TYPE);
        setIsInitialized(true);
      })
      .catch((err: any) => {
        console.error("Error fetching audit types:", err);
        setAuditTypeOptions([]);
        setIsInitialized(true);
      });
  }, [currentSiteId, defaultSite, setValue]);

  useEffect(() => {
    if (!isInitialized) return;
    if (!currentSiteId || currentSiteId === 0 || !defaultSite) return;
    if (!selectedAuditType) return;

    if (prevAuditType.current === selectedAuditType) return;

    prevAuditType.current = selectedAuditType;

    setPagination(DEFAULT_PAGINATION);
    setSorting(DEFAULT_SORTING);
    lastFetchKey.current = "";

    const payload = buildPayload({
      pageNumber: 1,
      pageSize: DEFAULT_PAGE_SIZE,
      sortOrder: DEFAULT_SORTING.sortOrder,
      sortColumn: DEFAULT_SORTING.sortColumn,
    });

    fetchAuditLogs(payload, true);
    fetchColumns(selectedAuditType, defaultSite);
  }, [isInitialized, currentSiteId, defaultSite, selectedAuditType, fetchAuditLogs, fetchColumns, buildPayload]);

  const handleColumn = useCallback(
    (data: Record<string, boolean>) => {
      const payload = {
        type: `${selectedAuditType}Logs`,
        siteName: defaultSite,
        columnJson: JSON.stringify(data),
      };

      UpdateAuditLogsColumns(payload, { showLoader: false, showToastOn404: false }).then(() =>
        setSelectedColumn(data)
      );
    },
    [selectedAuditType, defaultSite]
  );

  const handleTableChanges = useCallback(
    (changes: any, event: string, sortType?: string) => {
      if (!currentSiteId || !selectedAuditType) return;

      let payloadOverrides: Partial<IAuditLogListPayload> = {};

      switch (event) {
        case "search": {
          const newQuery = typeof changes === "string" ? changes.trim() : "";
          setSearchQuery(newQuery);
          searchQueryRef.current = newQuery;
          setPagination((prev) => ({ ...prev, currentPage: 0 }));
          lastFetchKey.current = "";
          payloadOverrides = { pageNumber: 1, searchQuery: newQuery };
          break;
        }

        case "sort": {
          const newOrder = changes?.sort || sortType || "desc";
          const newColumn = changes?.field || sorting.sortColumn;
          if (newOrder === sorting.sortOrder && newColumn === sorting.sortColumn) return;
          setSorting({ sortOrder: newOrder, sortColumn: newColumn });
          lastFetchKey.current = "";
          payloadOverrides = { sortOrder: newOrder, sortColumn: newColumn };
          break;
        }

        case "pagination": {
          if (changes?.pageSize === undefined) return;
          const newPage = changes?.page ?? 0;
          const newSize = changes?.pageSize ?? pagination.pageSize;
          if (newPage === pagination.currentPage && newSize === pagination.pageSize) return;
          setPagination((prev) => ({ ...prev, currentPage: newPage, pageSize: newSize }));
          lastFetchKey.current = "";
          payloadOverrides = { pageNumber: newPage + 1, pageSize: newSize };
          break;
        }
        default:
          return;
      }
      fetchAuditLogs(buildPayload(payloadOverrides), true);
    },
    [currentSiteId, selectedAuditType, pagination, sorting, fetchAuditLogs, buildPayload]
  );

  const dropdownConfig = useMemo(
    () => ({
      enabled: true,
      dropdowns: [
        {
          name: "auditType",
          label: t("auditType", { ns: ["auditLogs"] }),
          placeholder: t("selectAuditType", { ns: ["auditLogs"] }),
          options: auditTypeOptions,
          control,
          loading: !isInitialized,
          clearable: false,
        },
      ],
    }),
    [t, control, auditTypeOptions, isInitialized]
  );

  const auditLogsTableInfo: IAuditLogsTableInfo = useMemo(
    () => ({
      data: items,
      totalCount,
      columns,
      pagination: true,
      paginationOptions: pagination,
      checkBox: false,
      actions: false,
      search: true,
      sort: true,
      sortOptions: sorting,
      tableType: "server",
      deleteAll: false,
      manageColumn: { selectedColumn, updateColumns: handleColumn },
      columnVisibilityModel: selectedColumn,
      dropdownConfig,
      tableHeaderClassName: "audit-logs-header",
      export: true,
      disableExport: totalCount,
      exportEndpoint: API_AUDIT_LOGS_EXPORT,
      exportName: "AuditLogs",
      exportPayload: {
        siteId: currentSiteId,
        auditType: selectedAuditType,
        pageNumber: 1,
        pageSize: 0,
        sortOrder: sorting.sortOrder,
        sortColumn: sorting.sortColumn,
        searchQuery: searchQueryRef.current,
      },
    }),
    [items,totalCount,columns,pagination,sorting,selectedColumn,handleColumn,dropdownConfig,currentSiteId,selectedAuditType,]
  );

  return {
    auditLogsTableInfo,
    breadcrumbs,
    breadcrumbLabel,
    totalCount,
    paginationOptions: pagination,
    sorting,
    selectedColumn,
    hasAuditLogsPermission,
    selectedAuditType,
    handleTableChanges,
  };
};

export default AuditLogsHandler;