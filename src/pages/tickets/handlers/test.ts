import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  ACTIONS,
  ADVANCED_FILTER,
  API_EXPORT_TO_EXCEL,
  ERROR,
  INITIAL_USER_DATA,
  SUCCESS,
} from "../constants/TicketsConstants";
import { showToast } from "../../../components/toast/Toast";
import {
  AllTicketsList,
  getAdvanceFilter,
  GetWorkFlowTaskById,
  GetWorkflowUsers,
  SaveAdvanceFilter,
  TicketsAttributes,
  UpdateTicketsColumns,
} from "../providers/TicketsProvider";
import { useSelector } from "react-redux";
import i18n from "../../../core/i18n/i18n";
import { RootState } from "../../../store/Store";
import React from "react";
import { DateRange, TableInfo, TicketsRow } from "../model/TicketsInterface";
import dayjs from "dayjs";
import { useConfig } from "../../../config/ConfigProvider";
// import { useNavigate } from "react-router-dom";
import { getLocalization } from "../../../core/utilities/localizationUtils";

const AllTicketsHandler = (siteTimeZone?: string) => {
  const currentSiteId = useSelector(
    (store: RootState) => store?.appState?.currentSiteId
  );
  const { t } = useTranslation(["common", "AllTickets"]);
  const [searchValue, setSearchValue] = useState("");

  const [debouncedSearchValue, setDebouncedSearchValue] = useState("");
  const [items, setItems] = useState<TicketsRow[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<any>(false);
  const [userOptions, _setUserOptions] = useState([]);
  const [initialValue, setInitialValue] = useState<any>();
  const [selectedColumn, setSelectedColumn] = useState<any>({});
  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const defaultSite = useSelector((store: any) => store.appState);
  const [ItemsCount, setItemsCount] = useState(0);
  const [sortField, setSortField] = useState<string>("ticketid");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [isLoading, setIsLoading] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [ticketsTypeList, setTicketsTypeList] = useState<string>("ALLTICKETS");
  const [advancedFilterValues, setAdvancedFilterValues] =
    useState<any>(ADVANCED_FILTER);
  // const navigate = useNavigate();
  const [Payloadstate, setpayloadState] = useState<any>();
  const [TicketsOptions, setTicketsOptions] = useState<any>([]);
  const isInitialMount = React.useRef(true);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };
  const [IsActivefilter, setIsActivefilter] = useState<any>(false);
  // const menuItems = useSelector((state: any) => state.appState.menuItems);
  const [userList, setUserList] = useState<any[]>([]);
  const { config } = useConfig();

  // Refactored date handling to be clearer and not apply unnecessary date adjustments
  const formatDateRangeForAPI = (
    dateRange: DateRange | null
  ): DateRange | null => {
    if (!dateRange) return null;

    return {
      start: dateRange.start
        ? dayjs(dateRange.start).format("YYYY-MM-DD")
        : null,
      end: dateRange.end ? dayjs(dateRange.end).format("YYYY-MM-DD") : null,
    };
  };

  // Simplified filter date preparation
  const prepareFilterDates = (filterPayload: any) => {
    return {
      targetStartDate: formatDateRangeForAPI(filterPayload.targetStartDate),
      targetFinishDate: formatDateRangeForAPI(filterPayload.targetEndDate),
      createdDate: formatDateRangeForAPI(filterPayload.createdDate),
      closedDate: formatDateRangeForAPI(filterPayload.closedDate),
      actualStartDate: formatDateRangeForAPI(filterPayload.actualStartDate),
      actualClosedDate: formatDateRangeForAPI(filterPayload.actualEndDate),
    };
  };

  // Helper function to check if an object has any non-empty values
  const hasValue = (obj: any): boolean => {
    if (!obj) {
      return false;
    }

    // Helper function to check if a value is non-empty
    const isNonEmpty = (val: any): boolean => {
      if (val === null || val === undefined || val === "") return false;
      if (typeof val === "object") {
        if (Array.isArray(val)) return val.length > 0;
        if (val.start !== undefined && val.end !== undefined) {
          return val.start !== null || val.end !== null;
        }
        return Object.values(val).some((v) => isNonEmpty(v));
      }
      return true;
    };

    return Object.values(obj).some((val) => isNonEmpty(val));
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
            value: t("Ticket", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("All-Tickets", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  // useEffect(() => {
  //   if (defaultSite?.defaultSite) {
  //     TicketsColumns(defaultSite?.defaultSite, {
  //       showToastOn404: false,
  //       showLoader: false,
  //     })
  //       .then((res: any) => {
  //         let columns = getColumnPreferences(
  //           VISIBLE_COLUMN,
  //           JSON.parse(res?.data)
  //         );
  //         if (!columns.isSame) {
  //           handleColumn(columns.columnsEnabled);
  //         } else {
  //           setSelectedColumn(columns.columnsEnabled);
  //         }
  //       })
  //       .catch(() => {
  //         let columns = getColumnPreferences(VISIBLE_COLUMN, {});
  //         if (!columns.isSame) {
  //           handleColumn(columns.columnsEnabled);
  //         } else {
  //           setSelectedColumn(columns.columnsEnabled);
  //         }
  //       });
  //   }
  // }, [t, i18n, defaultSite?.defaultSite]);

  const handleColumn = (data: any) => {
    const payload = {
      type: "AllTickets",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };

    UpdateTicketsColumns(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
    setSortOrder("desc");
  };

  const columns: GridColDef[] = [
    {
      field: "ticketId",
      headerName: t("TicketID", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 1,
      filterable: false,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "type",
      headerName: t("Type", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      width: 250,
    },
    {
      field: "title",
      headerName: t("Title", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 450,
    },
    ...(import.meta.env.VITE_APP_NAME !== "ClientPortal"
      ? [
          {
            field: "businessCritical",
            headerName: t("BusinessCritical", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "statutory",
            headerName: t("statutoryCompliance", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
        ]
      : []),
    {
      field: "status",
      headerName: t("Status", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 220, // Increase from default 150 or whatever current value

      resizable: true,
    },
    {
      field: "creator",
      headerName: t("creator", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },
    ...(import.meta.env.VITE_APP_NAME !== "ClientPortal"
      ? [
          {
            field: "targetStart",
            headerName: t("targetStart", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            width: 200,
            filterable: false,
            sortable: true,
            disableColumnMenu:
              import.meta.env.VITE_APP_NAME === "YondrOne" ? true : false,
            flex: 1,
            resizable: true,
          },
          {
            field: "targetFinish",
            headerName: t("targetFinish", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            width: 200,
            filterable: false,
            sortable: true,
            disableColumnMenu:
              import.meta.env.VITE_APP_NAME === "YondrOne" ? true : false,
            flex: 1,
            resizable: true,
          },
          {
            field: "activeWorkflow",
            headerName: t("activeWorkflow", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "taskName",
            headerName: t("taskName", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 270,
          },
          {
            field: "asset",
            headerName: t("assets", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 300,
          },
          {
            field: "location",
            headerName: t("Location", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 300,
          },
          {
            field: "ppmType",
            headerName: t("PPMtype", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "sla",
            headerName: t("SLA", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 100,
          },
          {
            field: "assignee",
            headerName: t("Assignee", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "lastLogDetails",
            headerName: t("lastLogDetails", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 400,
          },
          {
            field: "frequency",
            headerName: t("frequency", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "vendor",
            headerName: t("vendor", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "riskLevel",
            headerName: t("riskLevel", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 130,
          },
          {
            field: "ownerGroup",
            headerName: t("ownerGroup", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 250,
          },
          {
            field: "defect",
            headerName: t("isDefect", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",
            flex: 1,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            width: 200,
          },
          {
            field: "warranty",
            headerName: t("isWarranty", { ns: ["AllTickets"] }),
            headerClassName: "super-theme--header",

            filterable: false,
            sortable: true,
            disableColumnMenu: true,
          },
        ]
      : []),
  ];

  const GetFilterAndData = (payload: any) => {
    if (currentSiteId === 0) return;
    const filterPayload = {
      siteId: currentSiteId,
      type: "AllTickets",
    };
    getAdvanceFilter(filterPayload).then((res: any) => {
      let updatedFilter = {};

      const parsedData = res?.data ? JSON.parse(res.data) : null;

      if (hasValue(parsedData)) {
        updatedFilter = parsedData;
      } else {
        updatedFilter = ADVANCED_FILTER;
      }

      const finalPayload = {
        ...payload,
        advancedFilterDto: { ...updatedFilter },
      };
      getTicketsList(page, rowsPerPage, finalPayload?.advancedFilterDto);

      const isActive = hasValue(updatedFilter);
      setIsActivefilter(isActive);
      setAdvancedFilterValues(finalPayload?.advancedFilterDto);
    });
  };

  const getTicketsList = (
    page: number,
    rowsPerPage: number,
    filterPayload: any,
    type?: string
  ) => {
    // if (isLoading) return;

    const formattedDates = prepareFilterDates(filterPayload);

    let payload = {
      siteName: defaultSite?.defaultSite,
      pageNumber: page + 1,
      pageSize: rowsPerPage,
      sortOrder: sortOrder,
      sortColumn: sortField,
      searchQuery: searchValue.toLowerCase(),
      type: type ? type : ticketsTypeList,
      localization: getLocalization(siteTimeZone),
      advancedFilter: {
        ticketId: filterPayload.ticketId || null,
        title: filterPayload.title || null,
        taskName: filterPayload.taskName || null,
        location: filterPayload.location || null,
        creator: filterPayload.creator || null,
        ticketType: filterPayload.ticketType
          ? Array.isArray(filterPayload.ticketType)
            ? filterPayload.ticketType.join(",")
            : filterPayload.ticketType
          : null,
        ...formattedDates,
        asset: filterPayload.asset,
        levelOfWork: filterPayload.levelOfWork || null,
        status: filterPayload.status
          ? Array.isArray(filterPayload.status)
            ? filterPayload.status.join(",")
            : filterPayload.status
          : null,
        frequency: filterPayload.frequency || null,
        assignedTo: filterPayload.assignedTo
          ? Array.isArray(filterPayload.assignedTo) &&
            filterPayload.assignedTo.length > 0
            ? filterPayload.assignedTo
                .map((user: any) => user.firstName + " " + user.lastName)
                .join(",")
            : null
          : null,
        statutory:
          filterPayload.statutory || filterPayload.nonStatutory
            ? [
                filterPayload.statutory ? "1" : null,
                filterPayload.nonStatutory ? "0" : null,
              ]
                .filter(Boolean)
                .join(",")
            : null,
        businessCritical:
          filterPayload.critical || filterPayload.nonCritical
            ? [
                filterPayload.critical ? "1" : null,
                filterPayload.nonCritical ? "0" : null,
              ]
                .filter(Boolean)
                .join(",")
            : null,
        vendor: filterPayload.vendor || null,
        ownerGroups: filterPayload.ownerGroup
          ? Array.isArray(filterPayload.ownerGroup)
            ? filterPayload.ownerGroup.join(",")
            : filterPayload.ownerGroup
          : null,
      },
    };
    setpayloadState(payload);
    AllTicketsList(payload)
      .then((res: any) => {
        if (res?.data.allTickets) {
          setItems(
            res.data.allTickets.map((item: TicketsRow, index: any) => {
              return {
                ...item,
                id: item.ticketId,
                ticketId: item.ticketId,
                createdBy: item.creator,
                createdOn: item.createdOn,
                targetStart: item.targetStart,
                targetFinish: item.targetFinish,
                lastLogDate: item.lastLogDate,
                closed: item.closed,
                status: item.status,
                currentStep: index + 1,
              };
            })
          );
          setItemsCount(res.data.totalCount);
        } else {
          setItems([]);
          setRowsPerPage(50);
          setPage(0);
          setItemsCount(0);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e?.target?.value;
    setSearchValue(value);

    // if (value !== "") setIsTyping(true);
  };

  useEffect(() => {
    if (currentSiteId) {
      GetFilterAndData(Payloadstate);
    }
  }, [currentSiteId]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const handler = setTimeout(() => {
      getTicketsList(page, rowsPerPage, advancedFilterValues);
    }, 200); // Adjust debounce delay as needed

    return () => {
      clearTimeout(handler);
    };
  }, [
    page,
    rowsPerPage,
    searchValue,
    sortField,
    sortOrder,
    debouncedSearchValue,
    defaultSite?.defaultSite,
  ]);

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      getTicketsAttributes();
      fetchUsers();
    }
  }, []);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder((prevOrder: any) => (prevOrder === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleReset = () => {
    setSearchValue("");
    setDebouncedSearchValue("");
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setDebouncedSearchValue("");
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const statusOptions = useMemo(
    () => [
      { name: t("Deferred", { ns: ["AllTickets"] }), id: "Deferred" },
      { name: t("In Progress", { ns: ["AllTickets"] }), id: "InProgress" },
      { name: t("Pending", { ns: ["AllTickets"] }), id: "Pending" },
      { name: t("Resolved", { ns: ["AllTickets"] }), id: "Resolved" },
      { name: t("Cancelled", { ns: ["AllTickets"] }), id: "Cancelled" },
      { name: t("Blocked", { ns: ["AllTickets"] }), id: "Blocked" },
      {
        name: t("Technical complete", { ns: ["AllTickets"] }),
        id: "Technicalcomplete",
      },
    ],
    [t, i18n.language]
  );

  const getTicketsAttributes = () => {
    if (isLoading) return;

    setIsLoading(true);
    TicketsAttributes()
      .then((res: any) => {
        const responseData = res?.data || {};
        if (responseData.ticketTypes && responseData.ownerGroup) {
          const OptionObject = {
            TicketType: responseData.ticketTypes || [],
            ownerGroup: responseData.ownerGroup || [],
            Status: statusOptions,
            Asset: responseData.assets || [],
            LevelOfWork: responseData.levelOfWork || [],
            Frequency: responseData.frequency || [],
          };

          setTicketsOptions(OptionObject);
        } else {
          const findDuplicates = (data: any[]) => {
            const duplicatesByName = new Map();
            const duplicatesById = new Map();

            data.forEach((item) => {
              if (duplicatesByName.has(item.name)) {
                duplicatesByName.set(item.name, [
                  ...duplicatesByName.get(item.name),
                  item,
                ]);
              } else {
                duplicatesByName.set(item.name, [item]);
              }

              if (duplicatesById.has(item.id)) {
                duplicatesById.set(item.id, [
                  ...duplicatesById.get(item.id),
                  item,
                ]);
              } else {
                duplicatesById.set(item.id, [item]);
              }
            });

            const deduplicated = Array.from(
              new Map(data.map((item) => [item.name, item])).values()
            );
            return deduplicated;
          };

          const deduplicatedData = findDuplicates(responseData);

          const assetData = deduplicatedData.filter(
            (item) => item.type === "Asset"
          );
          const levelOfWorkData = deduplicatedData.filter(
            (item) => item.type === "LevelOfWork"
          );
          const frequencyData = deduplicatedData.filter(
            (item) => item.type === "Frequency"
          );

          const OptionObject = {
            TicketType: deduplicatedData,
            Status: statusOptions,
            Asset: assetData,
            LevelOfWork: levelOfWorkData,
            Frequency: frequencyData,
            ownerGroup: [],
          };
          setTicketsOptions(OptionObject);
        }
      })
      .catch((error) => {
        console.error("Error fetching ticket attributes:", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      getTicketsAttributes();
    }
  }, [statusOptions, defaultSite?.defaultSite]);

  const handleFilterDrawer = (expand: boolean) => {
    setFilterDrawerOpen(expand);
  };

  const tableInfo: TableInfo = {
    data: items,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
      handleChangePage: handleChangePage,
      handleChangeRowsPerPage: handleChangeRowsPerPage,
      page: page,
      rowsPerPage: rowsPerPage,
    },
    checkBox: false,
    actions: true,
    actionsType: ACTIONS,
    siteTimeZone,
    search: true,
    filters: true,
    sort: true,
    SortState: { sortField, sortOrder },
    handleSort: handleSort,
    export: true,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleColumn,
    },
    searchState: {
      searchValue,
      setSearchValue,
      handleReset,
      handleChange,
      handleClearSearch,
    },
    exportName: "AllTickets",
    exportEndpoint: API_EXPORT_TO_EXCEL,
    exportPayload: Payloadstate,
    GetApiCall: getTicketsList,
    totalCount: ItemsCount,
    manageAdvancedFilter: {
      advancedFilter: true,
      isActive: IsActivefilter,
      handleFilterDrawer: handleFilterDrawer,
      advancedFilterValues: advancedFilterValues,
    },
  };

  const handleDelete = (row: any) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSite = () => {};

  const handleAdd = (expand: boolean) => {
    let initialUserFormState = INITIAL_USER_DATA;
    setInitialValue(initialUserFormState);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: any) => {
    getWorkflowTaskDetails(row?.id);
  };

  const getWorkflowTaskDetails = (id: number) => {
    GetWorkFlowTaskById(id).then((res: any) => {
      setDrawerOpen(true);
      setInitialValue(res?.data);
    });
  };

  const handleApplyAdvancedFilter = (data: any) => {
    const filterPayload = {
      siteId: currentSiteId,
      name: "AllTickets",
      filterJson: JSON.stringify(data),
    };

    const isActive = hasValue(data);

    setAdvancedFilterValues(data);
    setIsActivefilter(isActive);
    setFilterDrawerOpen(false);
    setPage(0);

    SaveAdvanceFilter(filterPayload)
      .then((_res: any) => {
        showToast(t("filterSaved", { ns: ["assetregister"] }), SUCCESS);

        getTicketsList(0, rowsPerPage, data);
      })
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      });
  };

  const handleResetAdvancedFilter = () => {
    const resetValues = {
      ticketId: null,
      title: null,
      ticketType: null,
      asset: null,
      levelOfWork: null,
      status: null,
      frequency: null,
      AssignedTo: null,
      ownerGroup: null,
      targetStartDate: {
        start: null,
        end: null,
      },
      targetEndDate: {
        start: null,
        end: null,
      },
      actualStartDate: {
        start: null,
        end: null,
      },
      actualEndDate: {
        start: null,
        end: null,
      },
      statutory: null,
      nonStatutory: null,
      critical: null,
      nonCritical: null,
      vendor: null,
    };

    const filterPayload = {
      siteId: currentSiteId,
      name: "AllTickets",
      filterJson: JSON.stringify(resetValues),
    };
    setAdvancedFilterValues(resetValues);
    setPage(0);
    SaveAdvanceFilter(filterPayload)
      .then((_res: any) => {})
      .catch(() => {
        showToast(t("wrong", { ns: ["common"] }), ERROR);
      });

    getTicketsList(0, rowsPerPage, filterPayload);
    setIsActivefilter(false);
  };

  const handleTicketDetails = (id: number) => {
    const urlTemplate = config.ticketURL;
    const ticketURL = urlTemplate.replace(
      "{defaultsite}",
      defaultSite?.defaultSite
    );
    window.open(
      `${ticketURL}/${id}?siteName=${defaultSite?.defaultSite}`,
      "_blank"
    );
  };

  const fetchUsers = async () => {
    if (isLoading) return;

    setIsLoading(true);
    const payload = {
      siteName: defaultSite?.defaultSite,
      userGroup: "All Users",
    };
    try {
      const response = await GetWorkflowUsers(payload);
      if (response?.data?.length > 0) {
        const simplifiedUsers = response.data.map((user: any) => ({
          ...user,
          id: user.email,
          name: `${user.firstName} ${user.lastName}`,
        }));
        setUserList(simplifiedUsers);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onHandleTicketType = (type: string) => {
    setTicketsTypeList(type);
    getTicketsList(page, rowsPerPage, advancedFilterValues, type);
  };

  return {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    userEmail,
    userOptions,
    filterDrawerOpen,
    advancedFilterValues,
    TicketsOptions,
    defaultSite,
    ticketsTypeList,
    siteTimeZone,
    setAdvancedFilterValues,
    setFilterDrawerOpen,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getTicketsList,
    setSortField,
    setSortOrder,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    getWorkflowTaskDetails,
    handleTicketDetails,
    onHandleTicketType,
    userList,
  };
};

export default AllTicketsHandler;
