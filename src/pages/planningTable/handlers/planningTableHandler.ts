import { useEffect, useMemo, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import { GridRenderCellParams } from "@mui/x-data-grid/models/params/gridCellParams";
import { IData, ITableInfo } from "../models/planningTableModel";
import {
  PlannerList,
  PlanningTableTaskColumn,
  UpdatePlanningTableTaskColumn,
  getAdvanceFilter,
  SaveAdvanceFilter,
  Frequency,
  Status,
} from "../providers/planningTableProvider";
import { RootState } from "../../../store/Store";
import { useSelector } from "react-redux";
import { showToast } from "../../../components/toast/Toast";
import i18n from "../../../core/i18n/i18n";
import {
  ADVANCED_FILTER,
  VISIBLE_COLUMN,
  PAYLOAD,
  SUCCESS,
  ERROR,
  API_EXPORT_TO_EXCEL,
} from "../constants/planningTableConstants";
import { getColumnPreferences } from "../../../core/utilities/Misc";
import { TaskChip } from "../../../components/chips/TaskChip";
import { BusinessCriticalChip } from "../../../components/chips/businessCriticalChip";
import { StatutoryChip } from "../../../components/chips/StatutoryChip";
import { StatusChip } from "../../../components/chips/StatusChip";
import { PaginationOptions, SortOptions } from "../models/planningTableModel";
import React from "react";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const PlannerHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const { t } = useTranslation(["common", "planner"]);

  const [items, setItems] = useState<IData[]>([]);
  const [originalItems, setOriginalItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [frequencyOptions, setfrequencyOptions] = useState<any>([]);
  const [statusOptions, setstatusOptions] = useState<any>([]);
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<typeof ADVANCED_FILTER>(ADVANCED_FILTER);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const userPlanningTablePermission = useSelector((store: any) => store.appState)
      ?.permissions;
    const hasPlannerPermission = React.useMemo(() => {
      return {
        view: userPlanningTablePermission.planner?.read,
      };
    }, [userPlanningTablePermission]);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const [paginationOptions, setPaginationOptions] = useState<PaginationOptions>(
    {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    }
  );

  const [sorting, setSorting] = useState<SortOptions>({
    sortOrder: "asc",
    sortColumn: "assetType",
  });

  useEffect(() => {
    if (!currentSiteId) {
      return;
    }
    const fetchData = async () => {
      try {
        await fetchSavedFiltersAndData();
      } catch (error) {}
    };

    fetchData();
  }, [currentSiteId]);

  const handleColumn = useCallback(
    (data: any) => {
      const payload = {
        type: "PlanningTable",
        siteName: defaultSite?.defaultSite,
        columnJson: JSON.stringify(data),
      };
      UpdatePlanningTableTaskColumn(payload, {
        showLoader: false,
        showToastOn404: false,
      }).then((_res: any) => {
        setSelectedColumn(data);
      });
    },
    [defaultSite?.defaultSite]
  );

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      PlanningTableTaskColumn(defaultSite?.defaultSite, {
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
    }
  }, [t, i18n, defaultSite?.defaultSite, currentSiteId, handleColumn]);

  useEffect(() => {
    if (originalItems.length > 0) {
      processDataWithFiltersAndSearch();
    }
  }, [originalItems, advancedFilterValues, searchQuery]);

  useEffect(() => {
    const fetchFrequencyOptions = async () => {
      try {
        const response = await Frequency();
        if (response?.data) {
          setfrequencyOptions(response.data);
        }
      } catch (error) {
        setfrequencyOptions([]);
      }
    };

    fetchFrequencyOptions();
  }, []);

  useEffect(() => {
    const fetchStatusOptions = async () => {
      try {
        const response = await Status();
        if (response?.data) {
          setstatusOptions(response.data);
        }
      } catch (error) {
        setstatusOptions([]);
      }
    };

    fetchStatusOptions();
  }, []);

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
            value: t("Maintenance", { ns: ["planner"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("PlanningTable", { ns: ["planner"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "assetType",
        headerName: t("assetType", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
      },
      {
        field: "assetGroup",
        headerName: t("assetGroup", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
        renderCell: (params: any) => params.value || " ",
      },
      {
        field: "assetName",
        headerName: t("assetName", { ns: ["planner"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: false,
        disableColumnMenu: true,
        width: 300,
      },
      {
        field: "frequency",
        headerName: t("frequency", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 120,
      },
      {
        field: "clientAssetAlias",
        headerName: t("clientAssetAlias", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
      },
      {
        field: "vendor",
        headerName: t("vendor", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
      },
      {
        field: "businessCritical",
        headerName: t("businessCritical", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 150,
        renderCell: (params: any) =>
          React.createElement(BusinessCriticalChip, {
            value: params.row.businessCritical,
          }),
      },
      {
        field: "statutory",
        headerName: t("statutoryCompliance", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 120,
        renderCell: (params: any) =>
          React.createElement(StatutoryChip, { value: params.row.statutory }),
      },
      {
        field: "status",
        headerName: t("status", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        renderCell: (params: any) =>
          React.createElement(StatusChip, { value: params.row.status }),
      },
      {
        field: "task",
        headerName: t("task", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
        renderCell: (params: any) =>
          React.createElement(TaskChip, { value: params.row.task }),
      },
      {
        field: "forecastStartDate",
        headerName: t("forecastStart", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        renderCell: (params: GridRenderCellParams) => {
          const date =  params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
            return React.createElement(CustomTooltip,{value:date,children:date});
        },
      },
      {
        field: "forecastEndDate",
        headerName: t("forecastEnd", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        renderCell: (params: GridRenderCellParams) => {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
            return React.createElement(CustomTooltip,{value:date,children:date});

        },
      },
      {
        field: "plannedStartDate",
        headerName: t("plannedStartDate", { ns: ["planner"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        renderCell: (params: GridRenderCellParams) => {
          const date = params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
            return React.createElement(CustomTooltip, {
              value: date,
              children: date,
            });

        },
      },
      {
        field: "plannedEndDate",
        headerName: t("plannedEndDate", { ns: ["planner"] }),
        headerClassName: "super-theme--header",
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        renderCell: (params: GridRenderCellParams) => {
          const date =  params?.value
            ? new Date(params.value).toLocaleDateString()
            : "";
            return React.createElement(CustomTooltip, {
              value: date,
              children: date,
            });

        },
      },
    ],
    [t]
  );

  const addIdToData = (data: IData[]): any[] => {
    return data.map((item: IData) => ({
      ...item,
      id: item.plannerId,
      forecastEndDate: item.forecastEnd,
      forecastStartDate: item.forecastStart,
      plannedStartDate: item.plannedStartDate,
      plannedEndDate: item.plannedEndDate,
    }));
  };

  const hasActiveFilters = (filterValues: any): boolean => {
    return Object.entries(filterValues).some(([key, val]: [string, any]) => {
      if (val === null || val === undefined || val === "") return false;

      if (Array.isArray(val)) return val.length > 0;

      if (typeof val === "boolean") {
        if (key === "critical" || key === "nonCritical") {
          return val === true;
        }
        return val !== false;
      }
      if (typeof val === "object" && val !== null) {
        return val.start || val.end;
      }

      return true;
    });
  };

  const filterData = (data: IData[], filters: any): IData[] => {
    if (!data || data.length === 0) return [];  
    const hasTextMatch = (filterValue: string, itemValue?: string | null) => {
      if (!filterValue || filterValue.trim() === '') return true;
      if (!itemValue || itemValue.trim() === '') return false;
      return itemValue.toLowerCase().trim().includes(filterValue.toLowerCase().trim());
    };

    const extractIds = (array: any[]) =>
      array.map((item: any) => item.id || item.value || item);

    const isArrayFilterActive = (filterArray: any[]) =>
      Array.isArray(filterArray) && filterArray.length > 0;

    const checkDateInRange = (filterRange: any, itemDate: string) => {
  if (!itemDate || !filterRange) return true;

  const itemDateObj = new Date(itemDate);
  itemDateObj.setHours(0, 0, 0, 0);

  const getDateObj = (date: any) => {
    const dateObj = date._isAMomentObject ? date.toDate() : new Date(date);
    dateObj.setHours(0, 0, 0, 0);
    return dateObj;
  };

  if (filterRange.start && itemDateObj < getDateObj(filterRange.start)) return false;
  if (filterRange.end && itemDateObj > getDateObj(filterRange.end)) return false;
  return true;
};

    return data.filter((item) => {
      const textFilters = [
        { filter: filters.assetType, item: item.assetType },
        { filter: filters.assetGroup, item: item.assetGroup },
        { filter: filters.assetName, item: item.assetName },
        { filter: filters.clientAssetAlias, item: item.clientAssetAlias },
        { filter: filters.vendor, item: item.vendor },
      ];

      for (const { filter, item: itemValue } of textFilters) {
        if (filter && !hasTextMatch(filter, itemValue)) return false;
      }

      if (isArrayFilterActive(filters.task)) {
        const taskIds = extractIds(filters.task);
        const itemTaskId =
          item.task === "INHOUSE" ? 1 : item.task === "VENDOR" ? 2 : null;
        if (!taskIds.includes(itemTaskId)) return false;
      }

      if (isArrayFilterActive(filters.businessCritical)) {
        const businessCriticalValues = extractIds(filters.businessCritical);
        if (!businessCriticalValues.includes(item.businessCritical ? 1 : 2))
          return false;
      }

      if (isArrayFilterActive(filters.statutoryCompliance)) {
        const statutoryValues = extractIds(filters.statutoryCompliance);
        if (!statutoryValues.includes(item.statutory ? 1 : 2)) return false;
      }

      if (isArrayFilterActive(filters.frequency)) {
        const hasFrequencyMatch = filters.frequency.some((filterFreq: any) => {
          const freqValue = filterFreq.id || filterFreq.value || filterFreq;
          return (
            freqValue === item.standardFrequencyId ||
            freqValue === item.frequency
          );
        });
        if (!hasFrequencyMatch) return false;
      }

      if (isArrayFilterActive(filters.status)) {
        const statusIds = extractIds(filters.status);
        if (!statusIds.includes(item.statusId)) return false;
      }

      const dateFilters = [
        { filter: filters.forecastStartDate, item: item.forecastStart },
        { filter: filters.forecastEndDate, item: item.forecastEnd },
        { filter: filters.plannedStartDate, item: item.plannedStartDate },
        { filter: filters.plannedEndDate, item: item.plannedEndDate },
      ];

      for (const { filter, item: itemDate } of dateFilters) {
        if (filter && !checkDateInRange(filter, itemDate)) return false;
      }

      return true;
    });
  };

  const applySearch = (data: IData[], query: string): IData[] => {
    if (!query.trim()) return data;

    const searchLower = query.toLowerCase();
    return data.filter((item) => {
      return (
        item.assetName?.toLowerCase().includes(searchLower) ||
        item.assetType?.toLowerCase().includes(searchLower) ||
        item.assetGroup?.toLowerCase().includes(searchLower) ||
        item.clientAssetAlias?.toLowerCase().includes(searchLower) ||
        item.vendor?.toLowerCase().includes(searchLower) ||
        item.frequency?.toLowerCase().includes(searchLower) ||
        item.status?.toLowerCase().includes(searchLower) ||
        item.task?.toLowerCase().includes(searchLower)
      );
    });
  };

  const processDataWithFiltersAndSearch = useCallback(() => {
    if (!originalItems || originalItems.length === 0) {
      setItems([]);
      setTotalCount(0);
      return;
    }    
    let processedData = originalItems;    
    if (hasActiveFilters(advancedFilterValues)) {
      processedData = filterData(originalItems, advancedFilterValues);
    }    
    if (searchQuery.trim()) {
      processedData = applySearch(processedData, searchQuery);
    }  
    setItems(processedData);
    setTotalCount(processedData.length);
  }, [originalItems, advancedFilterValues, searchQuery]);

  const fetchPlannerList = useCallback(async () => {
    if (!currentSiteId) {
      return;
    }

    try {
      const listPayload = {
        ...PAYLOAD,
        siteId: currentSiteId,
      };

     // const res = await PlannerList(listPayload);
     const res = await PlannerList(listPayload, {
      showToastOn404: false,  // Add this
      showToastOn403: false,  // Add this
      showLoader: false       // Optional: also disable loader for permission checks
    });
      const plannerData = res?.data?.planner || [];

      if (plannerData.length > 0) {
        const dataWithId = addIdToData(plannerData);
        setOriginalItems(dataWithId);
      } else {
        setOriginalItems([]);
        setItems([]);
        setTotalCount(0);
      }
    } catch (error) {
      setOriginalItems([]);
      setItems([]);
      setTotalCount(0);
      //showToast(t("wrong", { ns: ["common"] }), ERROR);
    }
  }, [currentSiteId, t]);

  const fetchSavedFiltersAndData = useCallback(async () => {
    if (!currentSiteId) {
      return;
    }

    try {
      await fetchPlannerList();
      const filterPayload = {
        siteId: currentSiteId,
        type: "PlanningTable",
      };

      const res = await getAdvanceFilter(filterPayload);
      let filtersToApply = ADVANCED_FILTER;

      if (res?.data) {
        try {
          const parsedData = JSON.parse(res.data);
          if (hasActiveFilters(parsedData)) {
            filtersToApply = parsedData;
          }
        } catch (error) {
          console.error("Error parsing saved filters:", error);
        }
      }

      setAdvancedFilterValues(filtersToApply);
      const isFilterActive = hasActiveFilters(filtersToApply);
      setPlannerTableInfo((prev) => ({
        ...prev,
        manageAdvancedFilter: {
          ...prev.manageAdvancedFilter,
          isActive: isFilterActive,
        },
      }));
    } catch (error) {
      console.error("Error fetching saved filters:", error);
      setAdvancedFilterValues(ADVANCED_FILTER);
    }
  }, [currentSiteId, fetchPlannerList]);

  const handleFilterDrawer = (expand: boolean) => {
    setFilterDrawerOpen(expand);
  };

  const handleResetAdvancedFilter = useCallback(() => {
    const isSame =
      JSON.stringify(advancedFilterValues) === JSON.stringify(ADVANCED_FILTER);
    if (isSame) {
      setAdvancedFilterValues(ADVANCED_FILTER);
      setPlannerTableInfo((prev) => ({
        ...prev,
        manageAdvancedFilter: {
          ...prev.manageAdvancedFilter,
          isActive: false,
        },
      }));
      return;
    }
    const filterPayload = {
      siteId: currentSiteId,
      name: "PlanningTable",
      filterJson: JSON.stringify(ADVANCED_FILTER),
    };

    SaveAdvanceFilter(filterPayload)
      .then((res: any) => {
        if (res?.status === 201) {
          setAdvancedFilterValues(ADVANCED_FILTER);
          setPlannerTableInfo((prev) => ({
            ...prev,
            manageAdvancedFilter: {
              ...prev.manageAdvancedFilter,
              isActive: false,
            },
          }));
          // showToast(t("filterRemoved", { ns: ["planner"] }), SUCCESS);
        } else {
          showToast(t("wrong", { ns: ["common"] }), ERROR);
        }
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      });
  }, [advancedFilterValues, currentSiteId, t]);

  const handleApplyAdvancedFilter = useCallback(
    (data: typeof ADVANCED_FILTER) => {
      const filterPayload = {
        siteId: currentSiteId,
        name: "PlanningTable",
        filterJson: JSON.stringify(data),
      };

      SaveAdvanceFilter(filterPayload)
        .then((res: any) => {
          if (res?.status === 201) {
            setPlannerTableInfo((prev) => ({
              ...prev,
              manageAdvancedFilter: {
                ...prev.manageAdvancedFilter,
                isActive: hasActiveFilters(data),
              },
            }));
            showToast(t("filterApplied", { ns: ["planner"] }), SUCCESS);
          } else {
            showToast(t("wrong", { ns: ["common"] }), ERROR);
          }
        })
        .catch(() => {
          showToast(t("wrong", { ns: ["common"] }), ERROR);
        });

      setAdvancedFilterValues(data);
      setFilterDrawerOpen(false);
    },
    [currentSiteId, t]
  );

  const handleTableChanges = useCallback(
    (tableChanges: any, event: string) => {
      if (event === "sort") {
        const sortOrder = tableChanges?.field
          ? tableChanges?.sort || "asc"
          : sorting?.sortOrder;
        const sortColumn = tableChanges?.field || sorting?.sortColumn;

        setSorting((prev) => ({
          ...prev,
          sortOrder,
          sortColumn,
        }));
      }

      if (event === "search") {
        const searchQuery = tableChanges?.searchQuery || "";
        setSearchQuery(searchQuery);
      }

      if (event === "pagination" && tableChanges?.pageSize) {
        setPaginationOptions((prev) => ({
          ...prev,
          currentPage: tableChanges?.page || 0,
          pageSize: tableChanges?.pageSize,
        }));
      }
    },
    [sorting]
  );

  const [plannerTableInfo, setPlannerTableInfo] = useState<ITableInfo>({
    data: items,
    totalCount: 0,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    actions: false,
    search: true,
    filters: true,
    sort: true,
    sortOptions: {
      sortOrder: "asc",
      sortColumn: "assetType",
    },
    tableType: "client",
    export: true,
    exportName: "PlanningTable",
    disableExport: 0,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    exportEndpoint: API_EXPORT_TO_EXCEL,
    manageAdvancedFilter: {
      advancedFilter: true,
      isActive: false,
      handleFilterDrawer: handleFilterDrawer,
    },
  });
  useEffect(() => {
    setPlannerTableInfo((prev) => ({
      ...prev,
      data: items,
      totalCount: totalCount,
      disableExport: items.length,
      columns: columns,
      columnVisibilityModel: selectedColumn,
      manageColumn: {
        selectedColumn: selectedColumn,
        updateColumns: handleColumn,
      },
      manageAdvancedFilter: {
        ...prev.manageAdvancedFilter,
        isActive: hasActiveFilters(advancedFilterValues),
      },
    }));
  }, [
    items,
    totalCount,
    columns,
    selectedColumn,
    handleColumn,
    advancedFilterValues,
  ]);

  return {
    plannerTableInfo,
    totalCount,
    paginationOptions,
    sorting,
    columns,
    breadcrumbs,
    selectedColumn,
    filterDrawerOpen,
    setFilterDrawerOpen,
    advancedFilterValues,
    setAdvancedFilterValues,
    handleTableChanges,
    handleFilterDrawer,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    fetchPlannerList,
    frequencyOptions,
    statusOptions,
    hasPlannerPermission
  };
};

export default PlannerHandler;
