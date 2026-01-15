import { useEffect, useRef, useState } from "react";
import { GetTicketsDetails } from "../providers/TicketsProvider";
// import { GetTicketsDetails } from "../providers/TicketsProvider";

const TicketSystemHandler = ({ tableInfo }: any) => {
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

    const activeColumnsCount =
      Object.values(updatedColumnStates).filter(Boolean).length;

    if (!updatedColumnStates[field] && activeColumnsCount < 1) {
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
    GetTicketsDetails(ticket.id)
      .then((res) => {
        setFlowItems(res.data);
        setIsExpanded(true);
      })
      .catch((_err) => { });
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
  };
};

export default TicketSystemHandler;
