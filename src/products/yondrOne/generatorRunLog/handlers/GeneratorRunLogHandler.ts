import { useEffect, useMemo, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  IGeneratorRunLogData,
  ITableInfo,
} from "../modals/GeneratorRunLogInterface";
import {
  API_EXPORT_TO_EXCEL,
  INITIAL_GENERATOR_RUN_LOG_DATA,
  ADVANCED_FILTER_GENERATOR_RUN_LOG,
} from "../constants/GeneratorRunLogConstants";
import {
  GeneratorRunLogList,
  DeleteGeneratorRunLog,
  GeneratorRunLogColumns,
  UpdateGeneratorRunLogColumns,
  GetGeneratorRunLogDropdowns,
  GetAdvanceFilterGeneratorRunLog,
  SaveAdvanceFilterGeneratorRunLog,
  GetGeneratorRunLogUsers,
  GetGeneratorRunLogAssets,
} from "../providers/GeneratorRunLogProvider";
import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import i18n from "../../../../core/i18n/i18n";
import React from "react";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil";

const GeneratorRunLogHandler = ({}: any) => {
  const defaultSite = useSelector((store: RootState) => store.appState);
  const permissions = useSelector((state: RootState) => state.appState.permissions);
  const { getFormattedDateTime } = useDateTimeUtil();
  const temperature = defaultSite?.temperature || "C";
  const unit = defaultSite?.unit || "L";

  const hasGeneratorRunLogPermission = React.useMemo(() => {
    return {
      Create: permissions?.generatorRunLog?.create ?? false,
      Delete: permissions?.generatorRunLog?.delete ?? false,
      Edit: permissions?.generatorRunLog?.edit ?? false,
      Export: permissions?.generatorRunLog?.export ?? false,
      View: permissions?.generatorRunLog?.read ?? false,
    };
  }, [permissions]);

  const hasShownToast = useRef(false);
  useEffect(() => {
    if (!hasGeneratorRunLogPermission.View && !hasShownToast.current) {
      hasShownToast.current = true;
      showToast(
        t("unauthorizedAccess", {ns: ["common"],}),"error");
    }
  }, [hasGeneratorRunLogPermission.View]);

  const { t } = useTranslation(["common", "generatorRunLog"]);
  const [items, setItems] = useState<IGeneratorRunLogData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const [selectedColumn, setSelectedColumn] = useState<any>({});

  // Advanced Filter States
  const [advancedFilterOpen, setAdvancedFilterOpen] = useState(false);
  const [advancedFilterValues, setAdvancedFilterValues] = useState<any>(
    ADVANCED_FILTER_GENERATOR_RUN_LOG
  );
  const [generatorOptions, setGeneratorOptions] = useState<any>({
    generators: [],
    recordedByUsers: [],
  });

  const [advancedFilterOptions, setAdvancedFilterOptions] = useState<any>({
    generators: [],
    recordedByUsers: [],
  });

  const [payload, setPayload] = useState<any>({
    siteId: defaultSite?.defaultSiteID,
    pageNumber: 1,
    pageSize: 50,
    sortOrder: "desc",
    sortColumn: "readingDateTime",
    searchQuery: "",
  });
  const transformAdvancedFiltersToPayload = (filters: any) => {
    const transformed: any = {
      AssetIds: null,
      ReasonForRun: null,
      RecordedBy: null,
      ReadingDate: null,
      RunStartDate: null,
      RunEndDate: null,
    };

    if (filters.generatorId?.length > 0) {
      const assetIds = filters.generatorId
        .map((item: any) => (typeof item === "object" ? item.id : item))
        .join(",");
      transformed.AssetIds = assetIds;
    }

    if (filters.reasonForRun) {
      transformed.ReasonForRun = filters.reasonForRun;
    }

    if (filters.recordedBy?.length > 0) {
      const recordedBy = filters.recordedBy
        .map((item: any) => {
          if (typeof item === "object" && item.name) {
            return item.name;
          }
          if (typeof item === "number" || !isNaN(item)) {
            const user = advancedFilterOptions.recordedByUsers.find(
              (u: any) => u.id === Number(item)
            );
            return user ? user.name : null;
          }
          return item;
        })
        .filter((val: any) => val !== null && val !== undefined && val !== "")
        .join(",");

      if (recordedBy) {
        transformed.RecordedBy = recordedBy;
      }
    }

  const formatDate = (date: any) => {
    if (!date) return null;

    try {
      const dateObj = date instanceof Date ? date : new Date(date);

      if (isNaN(dateObj.getTime())) return null;

      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, "0");
      const day = String(dateObj.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    } catch (error) {
      return null;
    }
  };

  const readingStart = formatDate(filters.readingDateTime?.start);
  const readingEnd = formatDate(filters.readingDateTime?.end);

  if (readingStart || readingEnd) {
    transformed.ReadingDate = {};
    if (readingStart) transformed.ReadingDate.Start = readingStart;
    if (readingEnd) transformed.ReadingDate.End = readingEnd;
  }

  const runStartStart = formatDate(filters.runStartDateTime?.start);
  const runStartEnd = formatDate(filters.runStartDateTime?.end);

  if (runStartStart || runStartEnd) {
    transformed.RunStartDate = {};
    if (runStartStart) transformed.RunStartDate.Start = runStartStart;
    if (runStartEnd) transformed.RunStartDate.End = runStartEnd;
  }

  const runEndStart = formatDate(filters.runEndDateTime?.start);
  const runEndEnd = formatDate(filters.runEndDateTime?.end);

  if (runEndStart || runEndEnd) {
    transformed.RunEndDate = {};
    if (runEndStart) transformed.RunEndDate.Start = runEndStart;
    if (runEndEnd) transformed.RunEndDate.End = runEndEnd;
  }


  return transformed;
};


const exportPayload = useMemo(() => {
  const transformedFilters = transformAdvancedFiltersToPayload(advancedFilterValues);
  
  return {
    siteId: defaultSite?.defaultSiteID || 0,
    pageNumber: 1,
    pageSize: 0,
    sortOrder: payload.sortOrder,
    sortColumn: payload.sortColumn,
    searchQuery: payload.searchQuery,
    advancedFilterDto: transformedFilters,
  };
}, [
  defaultSite?.defaultSiteID, 
  payload.sortOrder, 
  payload.sortColumn, 
  payload.searchQuery,
  advancedFilterValues
]);

  const [paginationOptions, setPaginationOptions] = useState<any>({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 50,
  });

  const [sorting, setSorting] = useState<any>({});

  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const handleColumn = (data: any) => {
    const payload = {
      type: "GeneratorRunLog",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };

    UpdateGeneratorRunLogColumns(payload, {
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
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("assets", { ns: ["generatorRunLog"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("generatorRunLog", { ns: ["generatorRunLog"] }),
            path: "/assets/generatorRunLog",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  const formatDateTime = (date: string | Date | null | undefined) => {
    if (!date) return "";
    return String(getFormattedDateTime({ date, showTime: true }))!;
  };

  const columns: GridColDef[] = [
    {
      field: "generatorName",
      headerName: t("generatorName", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      width: 200,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "reasonForRun",
      headerName: t("reasonForRun", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 180,
    },
    {
      field: "runStartDateTime",
      headerName: t("runStartDateTime", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 180,
      renderCell: (params: any) => formatDateTime(params.value),
    },
    {
      field: "runEndDateTime",
      headerName: t("runEndDateTime", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 180,
      renderCell: (params: any) => formatDateTime(params.value),
    },
    {
      field: "exhaustTemperature",
      headerName: `${t("exhaustTemperature", {
        ns: ["generatorRunLog"],
      })} (${temperature})`,
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 190,
    },
    {
      field: "load",
      headerName: t("loadkw", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 100,
    },
    {
      field: "boostPressure",
      headerName: t("boostPressure", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "fuelLevelStart",
      headerName: `${t("fuelLevelAtStart", {
        ns: ["generatorRunLog"],
      })} (${unit})`,
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 190,
    },
    {
      field: "fuelLevelEnd",
      headerName: `${t("fuelLevelAtEnd", {
        ns: ["generatorRunLog"],
      })} (${unit})`,
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 190,
    },
    {
      field: "recordedBy",
      headerName: t("recordedBy", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "readingDateTime",
      headerName: t("readingDateTime", { ns: ["generatorRunLog"] }),
      headerClassName: "super-theme--header",
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 180,
      renderCell: (params: any) => formatDateTime(params.value),
    },
  ];

  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };

  console.log("hasGeneratorRunLogPermission", hasGeneratorRunLogPermission);

  useEffect(() => {
    if (!hasGeneratorRunLogPermission.View) return;

    if (defaultSite?.defaultSiteID) {
      GetGeneratorRunLogDropdowns(defaultSite?.defaultSiteID)
        .then((res: any) => {
          if (res?.data) {
            setGeneratorOptions({
              generators:
                res.data?.generatorName?.map((item: any) => ({
                  id: item.id,
                  name: item.name,
                })) || [],
              recordedByUsers:
                res.data?.users?.map((item: any) => ({
                  id: item.id,
                  name: item.name,
                })) || [],
            });
          }
        })
        .catch(() => {
        });
    }
  }, [defaultSite?.defaultSiteID, hasGeneratorRunLogPermission.View]);

  useEffect(() => {
    if (!hasGeneratorRunLogPermission.View) return;
  if (defaultSite?.defaultSiteID) {
    Promise.all([
      GetGeneratorRunLogAssets(defaultSite?.defaultSiteID),
      GetGeneratorRunLogUsers(defaultSite?.defaultSiteID),
    ])
      .then(([assetsRes, usersRes]) => {
        setAdvancedFilterOptions({
         generators:
            assetsRes?.data?.generatorName?.map((item: any) => ({
               id: item.id,
              name: item.name,
            })) || [],
          recordedByUsers:
            usersRes?.data?.users?.map((item: any) => ({
              id: item.id,
              name: item.name,
            })) || [],
        });
      })
      .catch(() => {
        });
    }
  }, [defaultSite?.defaultSiteID, hasGeneratorRunLogPermission.View]);

useEffect(() => {
  if (!hasGeneratorRunLogPermission.View) return;
  if (defaultSite?.defaultSiteID !== 0) {
    fetchSavedFiltersAndData();
    GeneratorRunLogColumns(defaultSite?.defaultSite, {
      showToastOn404: false,
      showLoader: true,
    }).then((res: any) => {
      if (res?.data) {
        setSelectedColumn(JSON.parse(res?.data));
      }
    });
  }
}, [defaultSite?.defaultSiteID, hasGeneratorRunLogPermission.View]);

const fetchSavedFiltersAndData = () => {
  if (!defaultSite?.defaultSiteID) return;

  const filterPayload = {
    siteId: defaultSite?.defaultSiteID,
    type: "GeneratorRunLog",
  };


  GetAdvanceFilterGeneratorRunLog(filterPayload, {
    showLoader: false,
    showToastOn404: false,
  })
    .then((res: any) => {

      let filtersToApply = ADVANCED_FILTER_GENERATOR_RUN_LOG;

      if (res?.data) {
        try {
          const parsedData = JSON.parse(res.data);
          filtersToApply = parsedData;
        } catch (error) {
          console.log("Failed to fetch filters");
        }
      } else {
      }
      setAdvancedFilterValues(filtersToApply);

      const freshPayload = {
        siteId: defaultSite?.defaultSiteID,
        pageNumber: 1,
        pageSize: 50,
        sortOrder: "desc",
        sortColumn: "readingDateTime",
        searchQuery: "",
      };
      
      setPayload(freshPayload);
      getGeneratorRunLogList(freshPayload, filtersToApply);
    })
    .catch(() => {
      const freshPayload = {
        siteId: defaultSite?.defaultSiteID,
        pageNumber: 1,
        pageSize: 50,
        sortOrder: "desc",
        sortColumn: "readingDateTime",
        searchQuery: "",
      };
      setPayload(freshPayload);
      getGeneratorRunLogList(freshPayload, ADVANCED_FILTER_GENERATOR_RUN_LOG);
    });
};



  const getGeneratorRunLogList = (payload: any, filters?: any) => {
    if (!defaultSite?.defaultSiteID) return;
    if (!hasGeneratorRunLogPermission.View) return;

    const transformedFilters = filters
  ? transformAdvancedFiltersToPayload(filters)
  : {
      AssetIds: null,
      ReasonForRun: null,
      RecordedBy: null,
      ReadingDate: null,
      RunStartDate: null, 
      RunEndDate: null, 
    };

    const finalPayload = {
      siteId: defaultSite?.defaultSiteID,
      pageNumber: payload.pageNumber,
      pageSize: payload.pageSize,
      sortOrder: payload.sortOrder,
      sortColumn: payload.sortColumn,
      searchQuery: payload.searchQuery,
      advancedFilterDto: transformedFilters,
    };


    GeneratorRunLogList(finalPayload)
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount || 0);
        if (res?.data?.generatorLog && res?.data?.generatorLog.length > 0) {
          setItems(res.data.generatorLog);
        } else {
          setItems([]);
          setTotalCount(0);
        }
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const handleTableChanges = (
    tableChanges: any,
    event: string,
    sortType?: string
  ) => {
    if (event === "sort") {
      let sortOrder, sortColumn;

      if (tableChanges?.field) {
        sortOrder = tableChanges?.sort || "asc";
        sortColumn = tableChanges?.field;
      } else if (Array.isArray(tableChanges) && tableChanges.length > 0) {
        sortOrder = tableChanges[0]?.sort || sortType || "asc";
        sortColumn = tableChanges[0]?.field;
      } else {
        sortOrder = sortType || payload.sortOrder;
        sortColumn = payload.sortColumn;
      }

      setSorting({
        sortOrder,
        sortColumn,
      });

      const updatedPayload = {
        ...payload,
        sortOrder,
        sortColumn,
      };

      setPayload(updatedPayload);
      getGeneratorRunLogList(updatedPayload, advancedFilterValues);
      return;
    }

    if (event === "pagination" && tableChanges?.pageSize) {
      const updatedPaginationPayload = {
        ...payload,
        pageNumber: tableChanges?.page + 1,
        pageSize: tableChanges?.pageSize,
      };
      setPayload(updatedPaginationPayload);
      setPaginationOptions((prev: any) => ({
        ...prev,
        currentPage: tableChanges?.page,
        pageSize: tableChanges?.pageSize,
      }));
      getGeneratorRunLogList(updatedPaginationPayload, advancedFilterValues);
      return;
    }

    if (event === "search") {
      const searchQuery =
        typeof tableChanges === "string" || tableChanges === ""
          ? tableChanges.trim()
          : payload?.searchQuery?.trim();

      const updatedSearchPayload = {
        ...payload,
        searchQuery: searchQuery,
        pageNumber: 1,
      };

      setPayload(updatedSearchPayload);
      getGeneratorRunLogList(updatedSearchPayload, advancedFilterValues);
      return;
    }
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteLog = () => {
    DeleteGeneratorRunLog(selectedRow?.id)
      .then((res: any) => {
        if (res?.status === 204) {
          setDeleteDialogOpen(false);
          getGeneratorRunLogList(payload, advancedFilterValues);
          showToast(
            t("generatorRunLogDeleted", { ns: ["generatorRunLog"] }),
            "success"
          );
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), "error");
      });
  };

  const handleAdd = (expand: boolean) => {
    let initialFormState = {
      ...INITIAL_GENERATOR_RUN_LOG_DATA,
      siteId: defaultSite?.defaultSiteID,
    };
    setInitialValue(initialFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    setInitialValue({
      id: row?.id,
      generatorId: null,
      generatorName: row?.generatorName,
      reasonForRun: null,
      reasonForRunName: row?.reasonForRun,
      reasonForRunOther: "",
      runStartDateTime: new Date(row?.runStartDateTime + "Z"),
      runEndDateTime: new Date(row?.runEndDateTime + "Z"),
      exhaustTemperature: row?.exhaustTemperature,
      load: row?.load,
      boostPressure: row?.boostPressure,
      fuelLevelAtStart: row?.fuelLevelStart,
      fuelLevelAtEnd: row?.fuelLevelEnd,
      recordedBy: null,
      recordedByName: row?.recordedBy,
      readingDateTime: new Date(row?.readingDateTime + "Z"),
      siteId: defaultSite?.defaultSiteID,
    });
    setDrawerOpen(true);
  };

  const handleOpenAdvancedFilter = () => {
    setAdvancedFilterOpen(true);
  };

  const handleCloseAdvancedFilter = () => {
    setAdvancedFilterOpen(false);
  };

  const handleApplyAdvancedFilter = (filterData: any) => {
    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      name: "GeneratorRunLog",
      filterJson: JSON.stringify(filterData),
    };

    SaveAdvanceFilterGeneratorRunLog(filterPayload).then((res: any) => {
      if (res?.status === 201 || res?.status === 200) {
        setAdvancedFilterValues(filterData);
        getGeneratorRunLogList(payload, filterData);
        showToast(t("filterSaved", { ns: ["generatorRunLog"] }), "success");
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });

    setAdvancedFilterOpen(false);
  };

  const handleResetAdvancedFilter = () => {
    const isSame =
      JSON.stringify(advancedFilterValues) ===
      JSON.stringify(ADVANCED_FILTER_GENERATOR_RUN_LOG);
    if (isSame) return;

    const filterPayload = {
      siteId: defaultSite?.defaultSiteID,
      name: "GeneratorRunLog",
      filterJson: JSON.stringify(ADVANCED_FILTER_GENERATOR_RUN_LOG),
    };

    SaveAdvanceFilterGeneratorRunLog(filterPayload).then((res: any) => {
      if (res?.status === 201 || res?.status === 200) {
        setAdvancedFilterValues(ADVANCED_FILTER_GENERATOR_RUN_LOG);
        getGeneratorRunLogList(payload, ADVANCED_FILTER_GENERATOR_RUN_LOG);
      } else {
        showToast(t("wrong", { ns: ["common"] }), "error");
      }
    });
  };

  const isAdvancedFilterActive = useMemo(() => {
    return Object.values(advancedFilterValues).some((val: any) => {
      if (Array.isArray(val)) return val.length > 0;
      if (val && typeof val === "object") {
        return Object.values(val).some((v) => v !== null);
      }
      return val !== null && val !== "";
    });
  }, [advancedFilterValues]);

  const runLogTableInfo: ITableInfo = {
    data: items,
    totalCount: totalCount,
    columns: columns,
    pagination: true,
    paginationOptions: paginationOptions,
    checkBox: false,
    actions: true,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    sortOptions: sorting,
    tableType: "server",
    export: hasGeneratorRunLogPermission.Export,
    deleteAll: false,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    manageAdvancedFilter: {
      advancedFilter: true,
      handleOpen: handleOpenAdvancedFilter,
      handleFilterDrawer: handleOpenAdvancedFilter,
      isActive: isAdvancedFilterActive,
    },
    columnVisibilityModel: selectedColumn,
    exportName: "GeneratorRunLog",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: exportPayload,
    searchQuery: "",
  };

  return {
    runLogTableInfo,
    payload,
    paginationOptions,
    sorting,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    totalCount,
    hasGeneratorRunLogPermission,
    selectedColumn,
    advancedFilterOpen,
    advancedFilterValues,
    generatorOptions,
    advancedFilterOptions,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteLog,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getGeneratorRunLogList,
    temperature,
    unit,
    handleTableChanges,
    handleOpenAdvancedFilter,
    handleCloseAdvancedFilter,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  };
};

export default GeneratorRunLogHandler;