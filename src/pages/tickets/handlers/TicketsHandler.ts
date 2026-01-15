import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GridColDef } from "@mui/x-data-grid";
import {
  ACTIONS,
  ADVANCED_FILTER,
  API_EXPORT_TO_EXCEL,
  VISIBLE_COLUMN,
  ERROR,
  INITIAL_USER_DATA,
  SUCCESS,
  TICKET_PREFERENCE_TYPE,
  ALLTICKETS,
} from "../constants/TicketsConstants";
import { showToast } from "../../../components/toast/Toast";
import {
  AllTicketsList,
  getAdvanceFilter,
  GetWorkFlowTaskById,
  GetWorkflowUsers,
  SaveAdvanceFilter,
  TicketsAttributes,
  TicketsColumns,
  UpdateTicketsColumns,
} from "../providers/TicketsProvider";
import { useSelector } from "react-redux";
import i18n from "../../../core/i18n/i18n";
import { RootState } from "../../../store/Store";
import React from "react";
import { DateRange, TableInfo, TicketsRow } from "../model/TicketsInterface";
import dayjs from "dayjs";
import {
  getColumnPreferences,
  getTimeZoneAndLocale,
} from "../../../core/utilities/Misc";
// import { useConfig } from "../../../config/ConfigProvider";

const AllTicketsHandler = (
  siteTimeZone?: string,
  ticketType: string = "ALLTICKETS"
) => {
  const currentSiteId = useSelector(
    (store: RootState) => store?.appState?.currentSiteId
  );
  const { t } = useTranslation(["common", "AllTickets"]);
  const [searchValue, setSearchValue] = useState("");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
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
  const [_Payloadstate, setpayloadState] = useState<any>();
  const [TicketsOptions, setTicketsOptions] = useState<any>([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };
  const getCurrentSiteName = () => {
    return localStorage.getItem("siteName") || defaultSite?.defaultSite;
  };
  const [payload, setPayload] = useState<any>({
    siteName: localStorage.getItem("siteName") || defaultSite?.defaultSite,
    pageNumber: page,
    pageSize: rowsPerPage,
    sortOrder: sortOrder,
    sortColumn: sortField,
    searchQuery: searchValue.toLowerCase(),
    type: ticketType,
  });
  const [IsActivefilter, setIsActivefilter] = useState<any>(false);
  const [userList, setUserList] = useState<any[]>([]);
 // const { config } = useConfig();

  const getPreferenceType = () => {
    const prefType =
      ticketType === "HISTORICALTICKETS"
        ? TICKET_PREFERENCE_TYPE.HISTORICALTICKETS
        : TICKET_PREFERENCE_TYPE.ALLTICKETS;
    return prefType;
  };

  useEffect(() => {
    if (currentSiteId !== 0 && isInitialLoad) {
      const updatedPayload = {
        ...payload,
        type: ticketType,
        pageNumber: 0,
        siteName: defaultSite?.defaultSite,
      };
      setPayload(updatedPayload);
      setPage(0);

      GetFilterAndData(updatedPayload);
      setIsInitialLoad(false);
    }
  }, [currentSiteId, isInitialLoad]);

  useEffect(() => {
    setSearchValue("");
    if (currentSiteId !== 0 && !isInitialLoad) {
      const updatedPayload = {
        ...payload,
        type: ticketType,
        pageNumber: 0,
        searchQuery: "",
      };
      setPayload(updatedPayload);
      setPage(0);

      GetFilterAndData(updatedPayload);
    }
  }, [ticketType]);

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

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      loadColumnPreferences();
    }
  }, [defaultSite?.defaultSite, ticketType]);

  const loadColumnPreferences = () => {
    const preferenceType = getPreferenceType();

    TicketsColumns(defaultSite?.defaultSite, preferenceType, {
      showToastOn404: false,
      showLoader: false,
    })
      .then((res: any) => {
        let columns = getColumnPreferences(
          VISIBLE_COLUMN,
          JSON.parse(res?.data || "{}")
        );

        if (!columns.isSame) {
          handleColumn(columns.columnsEnabled);
        } else {
          setSelectedColumn(columns.columnsEnabled);
        }
      })
      .catch(() => {
        let columns = getColumnPreferences(VISIBLE_COLUMN, {});
        if (!columns.isSame) {
          handleColumn(columns.columnsEnabled);
        } else {
          setSelectedColumn(columns.columnsEnabled);
        }
      });
  };

  const handleColumn = (data: any) => {
    const payload = {
      type: getPreferenceType(),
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

  const GetFilterAndData = (currentPayload: any) => {
    if (currentSiteId === 0) {
      return;
    }

    const preferenceType = getPreferenceType();
    const filterPayload = {
      siteId: currentSiteId,
      type: preferenceType,
    };

    getAdvanceFilter(filterPayload)
      .then((res: any) => {
        let updatedFilter = {};

        const parsedData = res?.data ? JSON.parse(res.data) : null;

        if (hasValue(parsedData)) {
          updatedFilter = parsedData;
        } else {
          updatedFilter = ADVANCED_FILTER;
        }

        const isActive = hasValue(updatedFilter);
        setIsActivefilter(isActive);
        setAdvancedFilterValues(updatedFilter);

        // Call getTicketsList with current payload and fetched filter
        if (currentPayload) {
          getTicketsList(currentPayload, updatedFilter);
        }
      })
      .catch((error) => {
        console.error("Error fetching filter data:", error);
        // If filter fetch fails, still try to load tickets with default filter
        const defaultFilter = ADVANCED_FILTER;
        setIsActivefilter(false);
        setAdvancedFilterValues(defaultFilter);

        if (currentPayload) {
          getTicketsList(currentPayload, defaultFilter);
        }
      });
  };

  const latestRequestRef = useRef<number>(0);

  const getTicketsList = (payload: any, filterPayload: any) => {
    // if (isLoading) return;

    const formattedDates = prepareFilterDates(filterPayload);

    let custom_payload = {
      siteName: payload?.siteName,
      pageNumber: payload?.pageNumber + 1,
      pageSize: payload?.pageSize,
      sortOrder: payload?.sortOrder,
      sortColumn: payload?.sortColumn,
      searchQuery: payload?.searchQuery || "",
      type: payload?.type || ticketType,
      localization: getTimeZoneAndLocale(defaultSite),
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
    setIsLoading(true);

    // Increment request counter to track latest request
    const currentRequestId = ++latestRequestRef.current;

    AllTicketsList(custom_payload)
      .then((res: any) => {
        // Only process if this is the latest request
        if (currentRequestId !== latestRequestRef.current) {
          return;
        }

        // Check for various scenarios where we should clear the data
        if (
          !res ||
          !res.data ||
          !res.data.allTickets ||
          res.data.allTickets.length === 0
        ) {
          setItems([]);
          setItemsCount(0);
          setRowsPerPage(50);
          setPage(0);
          return;
        }

        // Process successful response with data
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
        setItemsCount(res.data.totalCount || 0);
      })
      .catch((error) => {
        // Only process if this is the latest request
        if (currentRequestId !== latestRequestRef.current) {
          return;
        }

        console.error("Error fetching tickets:", error);

        // Clear data on any error (including 404)
        setItems([]);
        setItemsCount(0);
        setPage(0);

        // Optional: Check if it's specifically a 404 and show appropriate message
        if (error.response?.status === 404) {
          console.log("404 - No tickets found");
          // showToast(t("noTicketsFound", { ns: ["AllTickets"] }), ERROR);
        }
      })
      .finally(() => {
        // Only process if this is the latest request
        if (currentRequestId === latestRequestRef.current) {
          setIsLoading(false);
        }
      });
  };

  // Also update the handleChange function to clear results immediately on search
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e?.target?.value;
    setSearchValue(value);
    setPage(0);

    // Clear current results immediately when search changes
    if (value.trim() === "") {
      // If search is cleared, don't clear results, just search normally
    } else {
      // For new search, optionally clear results immediately for better UX
      // setItems([]);
      // setItemsCount(0);
    }

    const updatedPayload = {
      ...payload,
      searchQuery: value.toLowerCase(),
      pageNumber: 0,
    };
    setPayload(updatedPayload);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      getTicketsList(updatedPayload, advancedFilterValues);
    }, 300); // Increased debounce time
  };
  const fetchUsers = async () => {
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
    }
  };

  useEffect(() => {
    if (defaultSite?.defaultSite) {
      getTicketsAttributes();
      fetchUsers();
    }
  }, [defaultSite?.defaultSite]);

  const handleSort = (field: string) => {
    const newSortOrder =
      sortField === field ? (sortOrder === "asc" ? "desc" : "asc") : "asc";
    setSortField(field);
    setSortOrder(newSortOrder);
    setPage(0);
    const updatedPayload = {
      ...payload,
      sortColumn: field,
      sortOrder: newSortOrder,
      pageNumber: 0,
    };
    setPayload(updatedPayload);
    getTicketsList(updatedPayload, advancedFilterValues);
  };

  const handleReset = () => {
    setSearchValue("");
    setPage(0);
    const updatedPayload = {
      ...payload,
      searchQuery: "",
      pageNumber: 0,
    };
    setPayload(updatedPayload);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    getTicketsList(updatedPayload, advancedFilterValues);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setPage(0);
    const updatedPayload = {
      ...payload,
      searchQuery: "",
      pageNumber: 0,
    };

    setPayload(updatedPayload);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    getTicketsList(updatedPayload, advancedFilterValues);
  };

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
    const updatedPayload = {
      ...payload,
      pageNumber: newPage,
    };
    setPayload(updatedPayload);
    getTicketsList(updatedPayload, advancedFilterValues);
  };
  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPage(newRowsPerPage);
    setPage(0);
    const updatedPayload = {
      ...payload,
      pageNumber: 0,
      pageSize: newRowsPerPage,
    };
    setPayload(updatedPayload);
    getTicketsList(updatedPayload, advancedFilterValues);
  };

  const statusOptions = useMemo(() => {
    const allStatuses = [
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
    ];

    if (ticketType === "HISTORICALTICKETS") {
      return allStatuses.filter(
        (status) => !["Pending", "InProgress"].includes(status.id)
      );
    }

    return allStatuses;
  }, [t, i18n.language, ticketType]);

  const getTicketsAttributes = (ticketType?: string) => {
    if (isLoading) return;

    setIsLoading(true);
    TicketsAttributes(ticketType ?? ALLTICKETS)
      .then((res: any) => {
        const responseData = res?.data || {};
        if (responseData.ticketType && responseData.ownerGroup) {
          const OptionObject = {
            TicketType: responseData.ticketType || [],
            ownerGroup: responseData.ownerGroup || [],
            Status: responseData.status || [],
            Asset: responseData.assets || [],
            LevelOfWork: responseData.levelOfWork || [],
            Frequency: responseData.frequency || [],
          };

          OptionObject.Status = OptionObject.Status.map(({ name }: any) => ({
            id: name,
            name: name,
          }));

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
      getTicketsAttributes(ticketType);
    }
  }, [defaultSite?.defaultSite, ticketType]);

  const handleFilterDrawer = (expand: boolean) => {
    setFilterDrawerOpen(expand);
  };

  // Create a comprehensive export payload that includes all current filters and settings
  const createExportPayload = () => {
    const formattedDates = prepareFilterDates(advancedFilterValues);

    return {
      siteName: payload?.siteName,
      pageNumber: 1, // Always start from first page for export
      pageSize: ItemsCount > 0 ? ItemsCount : 10000, // Export all records
      sortOrder: payload?.sortOrder,
      sortColumn: payload?.sortColumn,
      searchQuery: payload?.searchQuery || "",
      type: payload?.type || ticketType,
      localization: getTimeZoneAndLocale(defaultSite),
      advancedFilter: {
        ticketId: advancedFilterValues.ticketId || null,
        title: advancedFilterValues.title || null,
        taskName: advancedFilterValues.taskName || null,
        location: advancedFilterValues.location || null,
        creator: advancedFilterValues.creator || null,
        ticketType: advancedFilterValues.ticketType
          ? Array.isArray(advancedFilterValues.ticketType)
            ? advancedFilterValues.ticketType.join(",")
            : advancedFilterValues.ticketType
          : null,
        ...formattedDates,
        asset: advancedFilterValues.asset,
        levelOfWork: advancedFilterValues.levelOfWork || null,
        status: advancedFilterValues.status
          ? Array.isArray(advancedFilterValues.status)
            ? advancedFilterValues.status.join(",")
            : advancedFilterValues.status
          : null,
        frequency: advancedFilterValues.frequency || null,
        assignedTo: advancedFilterValues.assignedTo
          ? Array.isArray(advancedFilterValues.assignedTo) &&
            advancedFilterValues.assignedTo.length > 0
            ? advancedFilterValues.assignedTo
                .map((user: any) => user.firstName + " " + user.lastName)
                .join(",")
            : null
          : null,
        statutory:
          advancedFilterValues.statutory || advancedFilterValues.nonStatutory
            ? [
                advancedFilterValues.statutory ? "1" : null,
                advancedFilterValues.nonStatutory ? "0" : null,
              ]
                .filter(Boolean)
                .join(",")
            : null,
        businessCritical:
          advancedFilterValues.critical || advancedFilterValues.nonCritical
            ? [
                advancedFilterValues.critical ? "1" : null,
                advancedFilterValues.nonCritical ? "0" : null,
              ]
                .filter(Boolean)
                .join(",")
            : null,
        vendor: advancedFilterValues.vendor || null,
        ownerGroups: advancedFilterValues.ownerGroup
          ? Array.isArray(advancedFilterValues.ownerGroup)
            ? advancedFilterValues.ownerGroup.join(",")
            : advancedFilterValues.ownerGroup
          : null,
      },
    };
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
    exportPayload: createExportPayload(),
    GetApiCall: () => getTicketsList(payload, advancedFilterValues),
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

  const handleApplyAdvancedFilter = (updatedData: any) => {
    const filterPayload = {
      siteId: currentSiteId,
      name: getPreferenceType(),
      filterJson: JSON.stringify(updatedData),
    };

    const isActive = hasValue(updatedData);

    setAdvancedFilterValues(updatedData);
    setIsActivefilter(isActive);
    setFilterDrawerOpen(false);
    setPage(0);

    // Update payload to reset page to 0 when applying new filter
    const updatedPayload = {
      ...payload,
      pageNumber: 0,
      type: ticketType,
    };
    setPayload(updatedPayload);

    SaveAdvanceFilter(filterPayload)
      .then((_res: any) => {
        showToast(t("filterSaved", { ns: ["assetregister"] }), SUCCESS);
        getTicketsList(updatedPayload, updatedData);
      })
      .catch((error) => {
        console.error("Error saving filter:", error);
        showToast(t("wrong", { ns: ["common"] }), ERROR);
        // Even if saving fails, still apply the filter locally
        getTicketsList(updatedPayload, updatedData);
      });
  };

  const handleResetAdvancedFilter = () => {
    const resetValues = {
      ticketId: null,
      title: null,
      taskName: null,
      location: null,
      creator: null,
      ticketType: null,
      asset: null,
      levelOfWork: null,
      status: null,
      frequency: null,
      assignedTo: null,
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
      createdDate: {
        start: null,
        end: null,
      },
      closedDate: {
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
      name: getPreferenceType(),
      filterJson: JSON.stringify(resetValues),
    };

    setAdvancedFilterValues(resetValues);
    setPage(0);
    setIsActivefilter(false);

    // Update payload to reset page to 0 when resetting filter
    const updatedPayload = {
      ...payload,
      pageNumber: 0,
      type: ticketType,
    };
    setPayload(updatedPayload);

    SaveAdvanceFilter(filterPayload)
      .then((_res: any) => {
        // Reset successful - load tickets with reset filter
        getTicketsList(updatedPayload, resetValues);
      })
      .catch((error) => {
        console.error("Error saving reset filter:", error);
        showToast(t("wrong", { ns: ["common"] }), ERROR);
        // Even if saving fails, still apply the reset filter locally
        getTicketsList(updatedPayload, resetValues);
      });
  };

  const handleTicketDetails = (id: number) => {
    const ticketURL =`/${getCurrentSiteName()}/tickets/ticketDetails/${id}?siteName=${getCurrentSiteName()}`;
    window.open(ticketURL, "_blank");
  };

  const onHandleTicketType = (type: string) => {
    setTicketsTypeList(type);
    setPage(0);
    const updatedPayload = {
      ...payload,
      pageNumber: 0,
      type: type,
    };
    setPayload(updatedPayload);
    getTicketsList(updatedPayload, advancedFilterValues);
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
    ticketType,
  };
};

export default AllTicketsHandler;
