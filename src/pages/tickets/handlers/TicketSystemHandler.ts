import { useEffect, useRef, useState } from "react";
import {
  AssignWorkflowTaskUser,
  GetWorkflowUsers,
  GetOutletList,
} from "../providers/TicketsProvider";
import { showToast } from "../../../components/toast/Toast";
import { ERROR } from "../constants/TicketsConstants";
import TicketsDetailshandlers from "./TicketsDetailshandlers";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { getformattedDateTime } from "../../../core/utilities/Misc";
// import { GetTicketsDetails } from "../providers/TicketsProvider";

const TicketSystemHandler = ({ tableInfo, siteTimeZone, ticketType = "ALLTICKETS" }: any) => {
  const { t } = useTranslation(["common", "AllTickets"]);
  const [tableHeight, setTableHeight] = useState("60vh");
  const [expandedRow, setExpandedRow] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [columnStates, setColumnStates] = useState<any>();
  const [searchColumnQuery, setSearchColumnQuery] = useState("");
  const [initialColumnStates, setInitialColumnStates] = useState<any>({});
  const [filteredColumnOptions, setFilteredColumnOptions] = useState<any>([]);
  const [FlowItems, setFlowItems] = useState([]);
  const [isExpanded, setIsExpanded] = useState(true);
  const [columnWidths, setColumnWidths] = useState<{ [key: string]: number }>(
    {}
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isColumnChanged, setIsColumnChanged] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [isAllSelected, setIsAllSelected] = useState(false);
  const [selectedTicketsData, setSelectedTicketsData] = useState<any[]>([]);
  const [isBulkAssignModalOpen, setIsBulkAssignModalOpen] = useState(false);
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const { getUsersList } = TicketsDetailshandlers(siteTimeZone);
  const [userList, setUserList] = useState<any[]>([]);
  const defaultSite = useSelector((store: any) => store.appState);
  const fetchUsers = async () => {
    //setIsLoading(true);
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
      //setIsLoading(false);
    }
  };

  const formatDate = (date: any, showTime: boolean) => {
    return getformattedDateTime({
      date: date,
      showTime: showTime,
      defaultSite: defaultSite,
    });
  };

  useEffect(() => {
    fetchUsers();
  }, [defaultSite?.defaultSite]);

  // Add handler for column resize
  const handleColumnResize = (field: string, width: number) => {
    setColumnWidths((prev) => ({
      ...prev,
      [field]: width,
    }));
  };

  const popperRef = useRef<HTMLDivElement>(null);

  const handleToggleList = (event: any) => {
    event?.stopPropagation();
    setAnchorEl(anchorEl ? null : event?.currentTarget);
  };

  useEffect(() => {
    if (searchColumnQuery?.length > 0) {
      const tempColumns = tableInfo?.columns?.filter(
        (item: any) => item?.field !== "Actions"
      );
      const filteredOption = tempColumns?.filter((option: any) =>
        option?.headerName
          ?.toLowerCase()
          ?.includes(searchColumnQuery?.toLowerCase())
      );
      setFilteredColumnOptions(filteredOption);
    } else if (tableInfo?.columnVisibilityModel) {
      setFilteredColumnOptions(
        tableInfo?.columns?.filter((item: any) => item?.field !== "Actions")
      );
    }
  }, [searchColumnQuery]);

  const tickets: any[] = tableInfo?.data;

  // Get tickets that are eligible for selection (Pending or InProgress)
  const getEligibleTickets = () => {
    return tickets.filter(
      (ticket) => ticket.status === "Pending" || ticket.status === "InProgress"
    );
  };

  // Handle individual row selection
  const handleRowSelect = (ticketId: string) => {
    setSelectedRows((prev) => {
      const newSelection = new Set(prev);
      if (newSelection.has(ticketId)) {
        newSelection.delete(ticketId);
      } else {
        newSelection.add(ticketId);
      }

      // Update isAllSelected based on whether all visible rows are selected
      const allVisible = getEligibleTickets().map((ticket) => ticket.id);
      const allSelected = allVisible.every((id) => newSelection.has(id));
      setIsAllSelected(allSelected && allVisible.length > 0);

      return newSelection;
    });
  };

  // Update selectedTicketsData whenever selectedRows changes
  useEffect(() => {
    const currentPageTickets = tickets
      .filter((ticket) => selectedRows.has(ticket.id))
      .map((ticket) => ({
        ticketId: ticket.id,
        id: ticket.id, // Keep both for compatibility
        type: ticket.type,
        ownerGroup: ticket.ownerGroup,
        taskName: ticket.taskName,
        ...ticket,
      }));

    setSelectedTicketsData((prev) => {
      const ticketsOtherPages = prev.filter(
        (prevTicket) =>
          !tickets.some((currentTicket) => currentTicket.id === prevTicket.id)
      );
      return [...ticketsOtherPages, ...currentPageTickets];
    });
  }, [selectedRows, tickets]);

  // Handle select all functionality
  const handleSelectAll = (e: any) => {
    e.stopPropagation();
    const eligibleTickets = getEligibleTickets();

    if (isAllSelected) {
      // Deselect all eligible tickets
      setSelectedRows(new Set());
      setIsAllSelected(false);
    } else {
      // Select all eligible tickets only
      const eligibleTicketIds = eligibleTickets.map((ticket) => ticket.id);
      setSelectedRows(new Set(eligibleTicketIds));
      setIsAllSelected(true);
    }
  };

  // Update isAllSelected when tickets change
  useEffect(() => {
    const eligibleTickets = getEligibleTickets();
    if (eligibleTickets.length > 0) {
      const allEligible = eligibleTickets.map((ticket) => ticket.id);
      const allSelected = allEligible.every((id) => selectedRows.has(id));
      setIsAllSelected(allSelected && allEligible.length > 0);
    } else {
      setIsAllSelected(false);
    }
  }, [tickets, selectedRows]);

  // Get selected tickets data (full objects)
  const getSelectedTickets = () => {
    return selectedTicketsData;
  };

  // Get selected tickets summary (just ticketId, type, ownerGroup, and taskName)
  const getSelectedTicketsSummary = () => {
    return selectedTicketsData.map((ticket) => ({
      ticketId: ticket.id, // Use the original ID
      type: ticket.type,
      ownerGroup: ticket.ownerGroup,
      taskName: ticket.taskName,
    }));
  };

  // Get unique owner groups from selected tickets
  const getSelectedOwnerGroups = () => {
    return [...new Set(selectedTicketsData.map((ticket) => ticket.ownerGroup))];
  };

  // Get unique task names from selected tickets
  const getSelectedTaskNames = () => {
    return [...new Set(selectedTicketsData.map((ticket) => ticket.taskName))];
  };

  // Bulk Assign Modal Handlers
  const handleOpenBulkAssignModal = () => {
    // Validate that all selected tickets have the same owner group and task name
    if (selectedTicketsData.length === 0) {
      return;
    }

    const uniqueOwnerGroups = [
      ...new Set(selectedTicketsData.map((ticket) => ticket.ownerGroup)),
    ];

    if (uniqueOwnerGroups.length > 1) {
      showToast(
        t("PleaseSelectOwnerGroup", {
          ns: ["AllTickets"],
        }),
        ERROR
      );
      return;
    }

    getUsersList(
      selectedTicketsData[0].ownerGroup,
      selectedTicketsData[0].taskName
    );
    setIsBulkAssignModalOpen(true);
  };

  const handleCloseBulkAssignModal = () => {
    setIsBulkAssignModalOpen(false);
    setSelectedAssignee(""); // Reset assignee selection
  };

  const handleAssigneeChange = (assignee: string) => {
    setSelectedAssignee(assignee);
  };

  const handleSaveBulkAssignment = () => {
    if (selectedAssignee && selectedTicketsData.length > 0) {
      const payload = {
        ticketAssignments: selectedTicketsData.map((ticket) => ({
          taskid: ticket.id,
          emailid: selectedAssignee,
          ownerGroup: ticket.ownerGroup,
        })),
      };
      AssignWorkflowTaskUser(payload)
        .then((res) => {
          if (res) {
            showToast(t("TicketsAssigned", { ns: ["AllTickets"] }), "success");

            // Close the modal and clear selections on success
            handleCloseBulkAssignModal();
            setSelectedRows(new Set());
            setIsAllSelected(false);

            // Refresh the tickets list after successful assignment
            if (tableInfo?.GetApiCall) {
              // Call the API with current pagination, filter state, and ticket type
              tableInfo.GetApiCall();
            }
          } else {
            showToast(t("FailedAssign", { ns: ["AllTickets"] }), ERROR);
          }
        })
        .catch((err) => {
          console.log(err);
          showToast(t("FailedAssign", { ns: ["AllTickets"] }), ERROR);
        });
    }
  };

  const handleClickAway = (event: MouseEvent | TouchEvent) => {
    if (!(event?.target instanceof Element)) return;
    const isAppsIconClick = event?.target?.closest(".icon-custom");
    if (isAppsIconClick) {
      return;
    }
    setSearchColumnQuery("");
    setAnchorEl(null);
  };

  useEffect(() => {
    if (tableInfo?.columnVisibilityModel) {
      const defaultVisibility: { [key: string]: boolean } = {};
      tableInfo?.columns
      ?.filter((item: any) => item?.field !== "actions")
      ?.forEach((column: any) => {
        defaultVisibility[column.field] = true;
      });

      const initialVisibility = {
        ...defaultVisibility,
        ...tableInfo?.columnVisibilityModel,
      };

      setColumnStates(initialVisibility);
      setInitialColumnStates({ ...initialVisibility });
      setIsColumnChanged(false);
      setFilteredColumnOptions(
        tableInfo?.columns?.filter((item: any) => item?.field !== "Actions")
      );
    }
  }, [tableInfo?.columnVisibilityModel]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const headerHeight =
          containerRef.current.querySelector(".table-header")?.clientHeight ||
          0;
        const newHeight = window.innerHeight - headerHeight;
        setTableHeight(`${newHeight}px`);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);
  const handleSelectedColumnToggle = (field: string) => {
    const updatedColumnStates = {
      ...columnStates,
      [field]: !columnStates?.[field],
    };
    
    // Only count columns that are actually toggleable (disableColumnMenu = true)
    const toggleableColumns =
      tableInfo?.columns?.filter(
        (column: any) => column.disableColumnMenu && column.field !== "Actions"
      ) || [];

    const activeToggleableColumnsCount = toggleableColumns.filter(
      (column: any) => updatedColumnStates[column.field]
    ).length;

    // Prevent user from disabling columns if it would result in less than 2 active toggleable columns
    if (!updatedColumnStates[field] && activeToggleableColumnsCount < 1) {
      return;
    }

    setColumnStates(updatedColumnStates);
    setIsColumnChanged(true);
  };

  const handleColumnSave = () => {
    tableInfo?.manageColumn?.updateColumns(columnStates);
    setSearchColumnQuery("");
    setIsColumnChanged(false);
    handleClickAway(new MouseEvent("click"));
  };

  const handleReset = () => {
    // Reset to initial column states instead of setting all to true
    setSearchColumnQuery("");
    setColumnStates({ ...initialColumnStates });
    setIsColumnChanged(false);
  };

  const GetFlowData = ({ ticket }: any) => {
    GetOutletList(ticket.id)
      .then((res) => {
        setFlowItems(res.data);
        setIsExpanded(true);
      })
      .catch((_err) => {});
  };
  return {
    tickets,
    columnStates,
    initialColumnStates,
    expandedRow,
    filteredColumnOptions,
    anchorEl,
    searchColumnQuery,
    popperRef,
    FlowItems,
    isExpanded,
    columnWidths,
    tableHeight,
    containerRef,
    siteTimeZone,
    formatDate,
    setTableHeight,
    handleClickAway,
    handleColumnResize,
    setExpandedRow,
    handleToggleList,
    handleSelectedColumnToggle,
    handleColumnSave,
    handleReset,
    setSearchColumnQuery,
    GetFlowData,
    isColumnChanged,
    selectedRows,
    handleRowSelect,
    handleSelectAll,
    isAllSelected,
    getSelectedTickets,
    selectedTicketsData,
    getSelectedTicketsSummary,
    getEligibleTickets,
    isBulkAssignModalOpen,
    setIsBulkAssignModalOpen,
    selectedAssignee,
    setSelectedAssignee,
    handleOpenBulkAssignModal,
    handleCloseBulkAssignModal,
    handleAssigneeChange,
    handleSaveBulkAssignment,
    getSelectedOwnerGroups,
    getSelectedTaskNames,
    userList,
    ticketType, 
  };
};

export default TicketSystemHandler;
