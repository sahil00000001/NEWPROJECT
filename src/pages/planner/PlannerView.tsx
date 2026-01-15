import { useEffect, useMemo, useRef, useState } from "react";
import ReactDOMServer from "react-dom/server";
import { gantt } from "@dhx/gantt";
import {
  Button,
  Tooltip,
  Typography,
  Badge,
  styled,
  Drawer,
  MenuItem,
  Menu,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import "@dhx/gantt/codebase/dhtmlxgantt.css";
import FilterDrawer from "../../components/FilterDrawer";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import "./PlannerStyles.scss";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import PlannerHandler from "./handlers/PlannerHandler";
import ExpandCollapseButton from "./components/ExpandCollapseButton";
import {
  getTaskDateLimits,
  hasAppliedFilters,
  isTaskDateValid,
} from "./utils/TaskValidationHelper";
import TaskDrawer from "./components/TaskDrawer";
import { toast } from "react-toastify";
import { useBlockNavigation } from "./hooks/useBlockNavigation";
import InfoIcon from "@mui/icons-material/Info";
import LaunchRoundedIcon from "@mui/icons-material/OpenInNew";
import PlannerInfoDrawer from "./components/AdditionalInfoDrawer";
import CleaningServicesOutlinedIcon from "@mui/icons-material/CleaningServicesOutlined";
import EventNoteIcon from "@mui/icons-material/EventNote";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import UpdateIcon from "@mui/icons-material/Update";
import PlannerHistoryDrawer from "./components/PlannerHistoryDrawer";
import { showToast } from "../../components/toast/Toast";
import { SUCCESS } from "../../core/constants/AppConstants";
import AdvancedFilterDrawer from "./components/AdvancedFilterDrawer";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";
import { palette } from "../../theme/palette";
import { useSelector } from "react-redux";
import i18next from "i18next";
import { ManageColumns } from "../CustomDataGrid/components/ManageColumns";
import CustomExportDialog from "./components/CustomExportDialog";
import {
  COLUMNS,
  IN_HOUSE,
  LEAVE_PLANNER,
  VENDOR,
} from "./constants/PlannerConstants";
import useUrlConfig from "../../core/utilities/urlConfig";
import AssetsSidebar from "../../products/yondrOne/assetGroups/components/AssetsSidebar";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import TaskManagementCard from "./components/overlapedTasksList";
import { createRoot } from "react-dom/client";
import MenuManager from "./components/columnFilterMenu";
import { ExportFile } from "../../components/export/handler/ExportHandler";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import { useNavigate } from "react-router-dom";

type ViewType = "day" | "week" | "month";

const PlannerView: React.FC = () => {
  const freezeDatesRef = useRef<any[]>([]);
  const doubleClick = useRef<boolean>(false);

  const [highlightedRow, setHighlightedRow] = useState({ prev: "", curr: "" });

  const [currentView, _setCurrentView] = useState<ViewType>("month");
  const [recallData, _setRecallData] = useState<boolean>(false);
  const [openAssetsSidebar, setOpenAssetsSidebar] = useState(false);
  const [columnPreferences, setColumnPreferences] = useState<any>({});
  const [columnFilters, setColumnFilters] = useState<any>({});
  const [customDateDialogOpen, setCustomDateDialogOpen] = useState(false);

  const { t } = useTranslation(["planner", "common"]);
  const { redirectToAssetDetails } = useUrlConfig();
  const ganttContainer = useRef<HTMLDivElement>(null);
  const defaultSite = useSelector((store: any) => store.appState);
  const siteName = useMemo(() => {
    if (defaultSite?.defaultSite) {
      return defaultSite?.defaultSite;
    }
  }, [defaultSite?.defaultSite]);

  // State for the task Drawer
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [showAdditionalInfo, setShowAdditionalInfo] = useState<boolean>(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [filteredGanttData, setFilteredGanttData] = useState<any>(null);
  const assetTypeId = useRef(0);
  const assetGroupName = useRef("");
  const taskDraggingInfo = useRef<{
    isDragging: boolean;
    taskId: string | number | null;
    forecastStartDate: Date | null;
    forecastEndDate: Date | null;
  }>({
    isDragging: false,
    taskId: null,
    forecastStartDate: null,
    forecastEndDate: null,
  });

  const {
    breadcrumbs,
    bgColor,
    ganttData,
    statusList,
    freezeDates,
    siteLocale,
    showButtonModal,
    buttonProps,
    exportConfig,
    activeFilters,
    expandedTasks,
    isExpanded,
    modifiedTasks,
    showHistoryDrawer,
    setShowHistoryDrawer,
    onUpdateAllHistoryDrawerTask,
    userPlannerPermission,
    datesOffset,
    setModifiedTasks,
    setIsExpanded,
    formatDate,
    filterGanttData,
    filterGanttDataForColumnFilters,
    handleFilter,
    handleTicketIdClick,
    updateTaskDates,
    onClean,
    onPlanAhead,
    onGenerate,
    transformToHistoryFormat,
    isFreezeDate,
    findOverlappingTasksList,
    hasPlannerPermission,
  } = PlannerHandler({ recallData });
  const Navigate = useNavigate();
  if (!hasPlannerPermission.view) {
    Navigate("/unauthorized");
  }
  // Use the custom hook for navigation blocking
  const { showModal, confirmNavigation, cancelNavigation } = useBlockNavigation(
    modifiedTasks.length > 0
  );

  const colors = palette();

  useEffect(() => {
    if (freezeDates && freezeDates.length > 0) {
      freezeDatesRef.current = freezeDates;
      gantt.render();
    }
  }, [freezeDates]);

  const CustomDrawer = styled(Drawer)(() => ({
    width: "40%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "40%",
      backgroundColor: "#fafafa",
      borderRadius: "8px",
      height: "calc(100vh - 92px)",
      maxHeight: "calc(100vh - 92px)",
      marginTop: "64px",
      marginBottom: "28px",
    },
  }));

  const CustomAssetsSidebarDrawer = styled(Drawer)(() => ({
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "25%",
      minWidth: "450px",
      height: "calc(100vh - 95px) !important",
      maxHeight: "calc(100vh - 95px) !important",
      top: "65px !important",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));

  // Check if any filters are applied for button state
  const isFilterApplied = useMemo(() => {
    return hasAppliedFilters(activeFilters);
  }, [activeFilters]);

  // Configure timeline scale for different views
  const configureTimelineScale = (view: ViewType) => {
    switch (view) {
      case "day":
        gantt.config.scales = [
          { unit: "day", step: 1, format: "%d/%m" },
          { unit: "hour", step: 1, format: "%g:%i %A" },
        ];
        gantt.config.min_column_width = 70;
        gantt.config.scale_height = 50;
        break;

      case "week":
        gantt.config.scales = [
          { unit: "week", step: 1, format: "%d %M - %d %M" },
          { unit: "day", step: 1, format: "%d/%m" },
        ];
        gantt.config.min_column_width = 100;
        gantt.config.scale_height = 50;
        break;

      case "month":
        gantt.config.scales = [
          {
            unit: "month",
            step: 1,
            format: "%M %Y",
          },
          {
            unit: "day",
            step: 1,
            format: "%d",
          },
          {
            unit: "day",
            step: 1,
            format: function (date: Date) {
              const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
              return days[date.getDay()];
            },
          },
        ];
        gantt.config.min_column_width = 25;
        gantt.config.scale_height = 75;
        break;
    }
  };

  const taskTooltip = (task: any) => {
    if (!task) {
      return;
    }
    let ticketId = task?.ticketId ?? "";
    let taskType = task?.text === VENDOR.toUpperCase() ? VENDOR : IN_HOUSE;
    let taskTitle = ticketId
      ? "- " + taskType + " task for " + task?.assetName
      : taskType + " task for " + task?.assetName;
    let status = task?.status;
    let isEnabled = task?.status === "Generated";
    let startDate = formatDate(task?.start_date);
    let endDate = formatDate(task?.end_date);
    let timeElapsed = null;
    let currentDate = new Date();
    if (task?.status === "Generated" && task?.start_date && task?.end_date) {
      timeElapsed =
        ((currentDate.getTime() - task?.start_date?.getTime()) * 100) /
        (task?.end_date?.getTime() - task?.start_date?.getTime());
      timeElapsed =
        timeElapsed < 0
          ? "0"
          : timeElapsed > 100
          ? "100"
          : timeElapsed.toFixed(2);
    }

    return `
    <div class="tooltip-arrow-container"><div class="tooltip-arrow"></div></div>
    <div class="task-card">
        
        <div class="task-header">
            <span class="task-id-${isEnabled}" style="cursor:pointer;">${ticketId}</span>
            <span class="task-title">${taskTitle}</span>
        </div>
        
        <div class="info-row">
        <span class="info-label">Start Date:</span>
        <span class="info-value">${startDate}</span>
        </div>
        <div class="info-row">
        <span class="info-label">End Date:</span>
        <span class="info-value">${endDate}</span>
        </div>
        
        <div class="status-row">
            <span class="status-label">Status:</span>
            <span class="status-badge status_${status?.toLowerCase()}">${status}</span>
        </div>
        <div class="info-row-${isEnabled}">
            <span class="info-label">Time Elapsed (%):</span>
            <span class="info-value">${timeElapsed}</span>
        </div>
    </div>
    `;
  };

  const headerTooltip = (name: any) => {
    if (!name) {
      return;
    }
    return `
  <div class="tooltip-arrow-container"><div class="tooltip-arrow"></div></div>
  <div class="task-card">
  <div class="task-header>
      <div class="info-row">
      <span class="info-value">${name}</span>
      </div>
      </div>
  </div>
  `;
  };

  const overlappedTasksTooltip = (tasks: any) => {
    if (!tasks) {
      return;
    }
    return `
      ${ReactDOMServer.renderToStaticMarkup(<TaskManagementCard {...tasks} />)}
    `;
  };

  //highlight row when user click on a task
  if (highlightedRow?.curr) {
    if (highlightedRow?.prev) {
      const taskParent = gantt.getTask(highlightedRow.prev)?.parent;
      if (taskParent) {
        const taskRow = document.querySelector(
          `.gantt_task_row[data-task-id=${taskParent}]`
        );
        if (taskRow) taskRow.classList.remove("gantt_selected");
        const gridTaskRow = document.querySelector(
          `.gantt_row[data-task-id=${taskParent}]`
        );
        if (gridTaskRow) gridTaskRow.classList.remove("gantt_selected");
      }
    }
    const taskParent = gantt.getTask(highlightedRow.curr)?.parent;
    if (!taskParent) {
      setHighlightedRow({ prev: "", curr: "" });
    } else {
      const taskRow = document.querySelector(
        `.gantt_task_row[data-task-id=${taskParent}]`
      );
      if (taskRow) taskRow.classList.add("gantt_selected");
      const gridTaskRow = document.querySelector(
        `.gantt_row[data-task-id=${taskParent}]`
      );
      if (gridTaskRow) gridTaskRow.classList.add("gantt_selected");
    }
  }

  const updateOverlappingTasksForSiblings = (task: any) => {
    let siblingtasks: any[] = [];
    gantt.getSiblings(task.id).forEach((sibTask) => {
      siblingtasks.push(gantt.getTask(sibTask));
    });
    siblingtasks.sort((a, b) => b.standardFrequencyId - a.standardFrequencyId)
      .length;
    siblingtasks.forEach((task) => {
      task.overlappedTasks = findOverlappingTasksList(task, siblingtasks);
      gantt.updateTask(task.id);
    });
  };

  // Add template for highlighting the current date, 45-day period, and freeze dates
  gantt.templates.timeline_cell_class = function (item, date) {
    const currentDate = new Date();

    // Remove time component for accurate date comparison
    const cellDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    const today = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate()
    );

    // Calculate end date (today + 44 days = 45 day period)
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 44);

    // Check if this date falls within any freeze period
    const isFreezePeriod = isFreezeDate(date) ?? false;

    // Prepare classes based on conditions
    let classes = "";

    // Add freeze period class if applicable
    if (isFreezePeriod) {
      classes += "freeze-date-highlight ";
    }

    if (date.getDay() == 0 || date.getDay() == 6) {
      classes += "weekend ";
    }

    // Check if the date is today
    if (cellDate.getTime() === today.getTime()) {
      classes += "current-date-highlight fortyfive-day-highlight ";
    }

    // Check if the date is the 45th day
    if (cellDate.getTime() === endDate.getTime()) {
      classes += "fortyfive-day-highlight fortyfifth-day-highlight ";
    }

    // Check if the date falls within the 45-day period (today + 44 days)
    if (cellDate > today && cellDate <= endDate) {
      classes += "fortyfive-day-highlight ";
    }

    if (
      taskDraggingInfo.current.isDragging &&
      item.id === taskDraggingInfo.current.taskId &&
      taskDraggingInfo.current.forecastStartDate &&
      taskDraggingInfo.current.forecastEndDate
    ) {
      const startTime = taskDraggingInfo.current.forecastStartDate.setHours(0, 0, 0, 0);
      const endTime = taskDraggingInfo.current.forecastEndDate.setHours(0, 0, 0, 0);
      if (cellDate.getTime() === endTime)
        classes += "gantt_forecastDates_highlight_end ";
      else if (cellDate.getTime() === startTime)
        classes += "gantt_forecastDates_highlight_start ";
      if (cellDate.getTime() >= startTime && cellDate.getTime() <= endTime)
        classes += "gantt_forecastDates_highlight ";
    }

    return classes.trim();
  };

  // Add template for displaying freeze date characters in timeline cells
  gantt.templates.timeline_cell_content = function (task, date) {
    const freezePeriodInfo = isFreezeDate(date);

    if (freezePeriodInfo) {
      let freezeName = freezePeriodInfo.reason || "FREEZE";
      freezeName += " ";
      const sequenceLength = freezeName.length;

      // Get the current task's position in the grid
      const currentTaskIndex = gantt.getGlobalTaskIndex(task.id);

      // Calculate which character we should display
      const charIndex = currentTaskIndex % sequenceLength;

      // For regular tasks, display the character from the sequence
      const char = freezeName.charAt(charIndex);
      return `<div class="freeze-date-char">${char}</div>`;
    }

    return ""; // Return empty string for non-freeze cells
  };

  const scrollToCurrentDate = () => {
    const today = new Date();

    // Ensure the current date is visible in the view
    gantt.showDate(today);
  };

  // Helper function to apply proper time components
  const applyTimeComponentsToTask = (task: any): boolean => {
    let modified = false;

    if (task.start_date) {
      const newStart = new Date(task.start_date);
      newStart.setHours(0, 0, 0, 0);
      if (newStart.getTime() !== task.start_date.getTime()) {
        task.start_date = newStart;
        modified = true;
      }
    }

    if (task.end_date) {
      const newEnd = new Date(task.end_date);
      newEnd.setHours(23, 59, 59, 999);
      if (newEnd.getTime() !== task.end_date.getTime()) {
        task.end_date = newEnd;
        modified = true;
      }
    }

    return modified;
  };

  // Helper function to check if two dates are the same (ignoring time)
  const isSameDate = (date1: Date, date2: Date): boolean => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    d1.setHours(0, 0, 0, 0);
    d2.setHours(0, 0, 0, 0);
    return d1.getTime() === d2.getTime();
  };

  // Helper function to check if task is at its original position
  const isTaskAtOriginalPosition = (task: any): boolean => {
    if (!task.preservedOriginalPosition) return true;

    return (
      isSameDate(task.start_date, task.preservedOriginalPosition.start_date) &&
      isSameDate(task.end_date, task.preservedOriginalPosition.end_date) &&
      (task.comment || "") === (task.preservedOriginalPosition.comment || "") &&
      task.status === task.preservedOriginalPosition.status &&
      task.statusId === task.preservedOriginalPosition.statusId
    );
  };

  // Helper function to add/remove task from modified tasks state
  const updateModifiedTasksState = (task: any) => {
    const isAtOriginal = isTaskAtOriginalPosition(task);

    setModifiedTasks((prevModified) => {
      const existingIndex = prevModified.findIndex((t) => t.id === task.id);

      if (isAtOriginal) {
        // Task is back to original position - remove from modified list
        if (existingIndex >= 0) {
          return prevModified.filter((t) => t.id !== task.id);
        }
        return prevModified;
      } else {
        // Task is different from original - add/update in modified list
        const taskInfo = {
          id: task.id,
          plannerId: task.plannerId,
          assetName: task.assetName || task.assetGroup || "",
          frequency: task.frequency,
          currentStartDate: new Date(task.start_date),
          currentEndDate: new Date(task.end_date),
          originalStartDate: new Date(
            task.preservedOriginalPosition.start_date
          ),
          originalEndDate: new Date(task.preservedOriginalPosition.end_date),
          originalData: task.preservedOriginalPosition,
          statusId: task?.statusId,
          status: task?.status,
          comment: task.comment || "",
          modifiedAt: new Date(),
          assetType: task?.assetType,
          isSynced: task?.overlappedTasks?.isSynced ?? true,
        };
        let newModified = [];
        if (existingIndex >= 0) {
          // Update existing entry
          newModified = [...prevModified];
          newModified[existingIndex] = taskInfo;
        } else {
          // Add new entry
          newModified = [...prevModified, taskInfo];
        }

        for (let i = 0; i < newModified.length; i++) {
          const task = newModified[i];
          newModified[i] = {
            ...task,
            isSynced: gantt.getTask(task.id)?.overlappedTasks?.isSynced ?? true,
          };
        }

        return newModified;
      }
    });
  };
  // Helper function to revert task to preserved original position
  const revertToOriginalPosition = (taskId: string | number) => {
    const task = gantt.getTask(taskId);

    if (task?.preservedOriginalPosition) {
      // Restore the preserved original position
      task.start_date = new Date(task.preservedOriginalPosition.start_date);
      task.end_date = new Date(task.preservedOriginalPosition.end_date);
      task.comment = task.preservedOriginalPosition.comment || "";
      task.status = task.preservedOriginalPosition.status;
      task.statusId = task.preservedOriginalPosition.statusId;

      // Clear the last position
      delete task.lastPosition;

      let siblingtasks: any[] = [];
      gantt.getSiblings(task.id).forEach((sibTask) => {
        siblingtasks.push(gantt.getTask(sibTask));
      });

      // Apply proper time components
      applyTimeComponentsToTask(task);
      updateOverlappingTasksForSiblings(task);

      // Update the gantt display
      gantt.updateTask(taskId);
      gantt.render();

      // Update modified tasks state (this will remove it from the list)
      updateModifiedTasksState(task);

      return true;
    } else {
      return false;
    }
  };

  // Function to check if dragging task overlaps with same frequency siblings
  const checkFrequencyOverlap = (
    taskId: string | number,
    startDate: Date,
    endDate: Date
  ): boolean => {
    const task: any = gantt.getTask(taskId);

    // Skip parent/project tasks
    if (!task || task.parent === 0 || task.type === "project") {
      return false;
    }

    const currentFrequency = task.frequency;
    if (!currentFrequency) return false;

    // Get sibling tasks
    const siblings = gantt.getChildren(task.parent) || [];

    for (const siblingId of siblings) {
      if (siblingId === taskId) continue; // Skip self

      const siblingTask = gantt.getTask(siblingId);
      if (!siblingTask || siblingTask.type === "project") continue;

      // Check only tasks with SAME frequency
      if (siblingTask.frequency === currentFrequency) {
        if (siblingTask.start_date && siblingTask.end_date) {
          // Check date overlap: (StartA <= EndB) AND (EndA >= StartB)
          if (
            startDate <= siblingTask.end_date &&
            endDate >= siblingTask.start_date
          ) {
            return true; // Overlap detected!
          }
        }
      }
    }

    return false;
  };

  // Helper function to store last position
  const updateLastPosition = (task: any) => {
    task.lastPosition = {
      start_date: new Date(task.start_date),
      end_date: new Date(task.end_date),
    };
  };

  // Helper function to revert to last position
  const revertToLastPosition = (taskId: string | number) => {
    const task = gantt.getTask(taskId);

    if (task?.lastPosition) {
      task.start_date = new Date(task.lastPosition.start_date);
      task.end_date = new Date(task.lastPosition.end_date);
      applyTimeComponentsToTask(task);
      updateOverlappingTasksForSiblings(task);
      gantt.updateTask(taskId);
      gantt.render();
      return true;
    } else if (task?.preservedOriginalPosition) {
      // Fallback to preserved original position if no lastPosition exists
      task.start_date = new Date(task.preservedOriginalPosition.start_date);
      task.end_date = new Date(task.preservedOriginalPosition.end_date);
      applyTimeComponentsToTask(task);
      updateOverlappingTasksForSiblings(task);
      gantt.updateTask(taskId);
      gantt.render();
      return true;
    }
    return false;
  };

  // Add useEffect to apply filtering when data or filters change
  useEffect(() => {
    if (ganttData) {
      expandedTasks.current = new Set<string | number>();
      setIsExpanded(false);
      let filtered = filterGanttData(ganttData, activeFilters);
      filtered = filterGanttDataForColumnFilters(filtered, columnFilters);
      setFilteredGanttData(filtered);
    }
  }, [ganttData, activeFilters, filterGanttData, columnFilters]);

  const columns = useMemo(() => {
    const cols = [
      {
        name: "text",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "assetType",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"assetType"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["assetType"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        min_width: 37,
        width: 150,
        resize: true,
        tree: true,
        hide: !(columnPreferences["text"] ?? true),
        template: function (task: any) {
          if (
            task.parent === 0 ||
            (task.text !== "VENDOR" && task.text !== "INHOUSE")
          ) {
            return `<b class="text-ellipsis">${task.text}</b>`;
          }

          const chipClass =
            task.text === "VENDOR" ? "vendor-chip" : "inhouse-chip";

          return `<div class="gantt_tree_content" style="display: flex; justify-content: center; align-items: center;">
        <span class="chip ${chipClass} text-ellipsis" >${
            task?.text?.toLowerCase() === VENDOR?.toLowerCase()
              ? VENDOR
              : IN_HOUSE
          }</span>
        </div>`;
        },
      },
      {
        name: "assetName",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "asset",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"assetName"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["assetName"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        align: "left",
        min_width: 37,
        width: 100,
        resize: true,
        hide: !(columnPreferences["assetName"] ?? true),
        template: function (task: any) {
          const name = task?.assetName
            ? task?.assetName
            : task?.assetGroup
            ? task?.assetGroup
            : "";
          const isAsset = task?.assetId ? "asset-chip" : "assetGroup-chip";
          return `<div class="assetName">
                    <span class="assetName-chip text-ellipsis ${isAsset}"> ${name} </span>
                    <span class="assetNameClick redirectIcon">
                      ${ReactDOMServer.renderToStaticMarkup(
                        <LaunchRoundedIcon
                          style={{
                            fontSize: "14px",
                            color: colors.orange.main,
                          }}
                        />
                      )}
                    </span>
                  </div>`;
        },
      },
      {
        name: "client_asset_alias",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "clientAssetAlias",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"client_asset_alias"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["client_asset_alias"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        align: "left",
        min_width: 37,
        width: 100,
        resize: true,
        hide: !(columnPreferences["client_asset_alias"] ?? true),
        template: function (task: any) {
          return `<span class="text-ellipsis" >${task.client_asset_alias}</span>`;
        },
      },
      {
        name: "vendor_name",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "vendor",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"vendor_name"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["vendor_name"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        align: "left",
        min_width: 37,
        width: 100,
        resize: true,
        hide: !(columnPreferences["vendor_name"] ?? true),
        template: function (task: any) {
          return `<span class="text-ellipsis" >${task.vendor}</span>`;
        },
      },
      {
        name: "statutory",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "statutory",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"statutory"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["statutory"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        align: "center",
        min_width: 37,
        width: 100,
        resize: true,
        hide: !(columnPreferences["statutory"] ?? true),
        template: function (task: any) {
          const value = task.statutory || "";
          if (!value) return "";

          const isStatutory = value === "Statutory";
          const chipClass = isStatutory
            ? "statutory-chip"
            : "nonStatutory-chip";
          return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">
        <span class="chip text-ellipsis ${chipClass}">${value}</span>
      </div>`;
        },
      },
      {
        name: "business_critical",
        label: `<div class="planner-grid-col-header"><span class="text-ellipsis"> ${t(
          "businessCritical",
          {
            ns: ["planner"],
          }
        )}</span><div class="menu-for-col" data-column-name="${"business_critical"}">${ReactDOMServer.renderToStaticMarkup(
          <MoreVertIcon
            style={{
              fontSize: "20px",
              color: columnFilters["business_critical"]?.condition
                ? colors.orange.main
                : "black",
            }}
          />
        )}</div><div id="react-menu-root"></div></div>`,
        align: "center",
        min_width: 37,
        width: 155,
        resize: true,
        hide: !(columnPreferences["business_critical"] ?? true),
        template: function (task: any) {
          const value = task.business_critical || "";
          if (!value) return "";

          const isCritical = value === "Critical";
          const chipClass = isCritical ? "critical-chip" : "nonCritical-chip";
          return `<div style="display: flex; justify-content: center; align-items: center; height: 100%;">
        <span class="chip text-ellipsis ${chipClass}"
        >${value}</span>
      </div>`;
        },
      },
    ];
    gantt.config.columns = cols;
    gantt.render();
    return COLUMNS.map(({ field, headerName }) => ({
      field,
      headerName: t(headerName, {
        ns: ["planner"],
      }),
    }));
  }, [columnPreferences, columnFilters, t, i18next]);

  // Initialize gantt chart with basic drag/drop functionality
  useEffect(() => {
    if (!ganttContainer.current || !ganttData?.data) return;

    // Calculate date range (30 days before today)
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 30); // 30 days before current date

    // Set the initial date range to show
    gantt.config.start_date = startDate;
    if (!ganttData?.data?.length) {
      gantt.config.end_date = new Date(
        today.getFullYear(),
        today.getMonth() + 1
      );
    } else {
      let maxEndDate = new Date().getTime();
      const tasksList = filteredGanttData || ganttData;

      for (const row of tasksList.data) {
        if (row.type !== "Feature" || row.parent === 0) continue;
        maxEndDate = Math.max(maxEndDate, row?.end_date.getTime());
      }
      gantt.config.end_date = new Date(maxEndDate + 30 * 24 * 60 * 60 * 1000); //show one extra month
    }
    // Set date format for proper parsing
    gantt.config.server_utc = false;
    gantt.config.date_format = "%Y-%m-%d";

    // Basic gantt configuration
    gantt.config.date_format = "%Y-%m-%d";
    gantt.config.fit_tasks = false;
    gantt.config.show_chart = true;
    gantt.config.scroll_size = 20;
    gantt.config.smart_rendering = true;
    gantt.config.details_on_dblclick = false;

    // Enable basic drag operations
    gantt.config.drag_move = true;
    gantt.config.drag_resize = true;
    gantt.config.drag_progress = false;
    gantt.config.drag_links = false;
    gantt.config.show_links = false;
    gantt.config.round_dnd_dates = false;

    // EXPAND/COLLAPSE: Set tree to be collapsed by default
    gantt.config.open_tree_initially = false;

    // Configure layout with dual scrollbars
    gantt.config.layout = {
      css: "gantt_container",
      cols: [
        {
          width: 700,
          rows: [
            {
              view: "grid",
              scrollX: "gridScroll",
              scrollable: true,
              scrollY: "scrollVer",
            },
            { view: "scrollbar", id: "gridScroll", group: "horizontal" },
          ],
        },
        { resizer: true, width: 1 },
        {
          rows: [
            {
              view: "timeline",
              scrollX: "timelineScroll",
              scrollY: "scrollVer",
            },
            { view: "scrollbar", id: "timelineScroll", group: "horizontal" },
          ],
        },
        { view: "scrollbar", id: "scrollVer" },
      ],
    };

    // Set initial timeline scale
    configureTimelineScale(currentView);

    // Basic task template - show frequency
    gantt.templates.task_text = (_start, _end, task) => {
      if (task?.type === "project" || task?.parent === 0) {
        return task?.text;
      } else {
        let textToDisplay = task?.frequency || task?.text;
        if (task?.start_date && task?.end_date) {
          let startDate = new Date(task.start_date).getTime();
          let endDate = new Date(task.end_date).getTime();
          let daysDiff = (endDate - startDate) / (1000 * 60 * 60 * 24);

          let taskCount = task?.overlappedTasks?.list?.length;
          taskCount = taskCount > 1 ? " (" + taskCount + ")" : "";
          if (task?.status === "Generated") {
            textToDisplay +=
              daysDiff > 3
                ? " - " + task?.ticketId + taskCount
                : daysDiff > 2
                ? " - " + task?.ticketId
                : "";
          } else if (daysDiff > 1) {
            textToDisplay += taskCount;
          }
        }
        return `<div style="width: 100%;">
            ${textToDisplay}
            <div class="overlappingTasksVisualizer"></div>
          </div>`;
      }
    };

    // Basic status-based styling
    gantt.templates.task_class = (_start, _end, currentTask) => {
      let classNames = "";
      if (!currentTask.status) return classNames;

      let statusToUse = currentTask.status;

      // Look up status name if it's an ID
      if (!isNaN(Number(statusToUse)) && statusList?.length > 0) {
        const statusObj = statusList.find(
          (s: any) => s.id === Number(statusToUse)
        );
        if (statusObj) {
          statusToUse = statusObj.name;
        }
      }

      const statusLower = statusToUse ? statusToUse.toLowerCase() : "";
      classNames = `status_${statusLower} frequency_${currentTask.frequency} indiTask`;

      if (currentTask?.overlappedTasks?.list?.length > 1) {
        classNames += currentTask?.overlappedTasks?.isSynced
          ? " overlappedTasks syncedTasks"
          : " overlappedTasks unSyncedTasks";
      }
      return classNames;
    };

    // EXPAND/COLLAPSE: Date parsing and collapse setup
    gantt.attachEvent("onTaskLoading", function (task: any) {
      // Parse string dates to Date objects WITHOUT timezone conversion
      // Use 'any' type here since DHTMLX may pass different data types during loading
      // if (task.start_date && typeof task.start_date === "string") {
      //   const parts = task.start_date.split('T')[0].split('-');
      //   const year = parseInt(parts[0], 10);
      //   const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
      //   const day = parseInt(parts[2], 10);
      //   task.start_date = new Date(year, month, day, 0, 0, 0, 0);
      // }
      // if (task.end_date && typeof task.end_date === "string") {
      //   const parts = task.end_date.split('T')[0].split('-');
      //   const year = parseInt(parts[0], 10);
      //   const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
      //   const day = parseInt(parts[2], 10);
      //   task.end_date = new Date(year, month, day, 23, 59, 59, 999);
      // }

      // EXPAND/COLLAPSE: Set all tasks to be collapsed by default
      task.$open = expandedTasks.current.has(task.id.toString());

      // Set proper time components (this will now work correctly)
      applyTimeComponentsToTask(task);

      return true;
    });

    gantt.attachEvent("onTaskOpened", function (id) {
      expandedTasks.current.add(id);
      if (expandedTasks.current.size > 0) {
        setIsExpanded(true);
      }
    });
    gantt.attachEvent("onTaskClosed", function (id) {
      expandedTasks.current.delete(id);
      if (expandedTasks.current.size === 0) {
        setIsExpanded(false);
      }
    });

    let escapeKeyHandler: {
      (event: any): void;
      (this: Document, ev: KeyboardEvent): any;
      (this: Document, ev: KeyboardEvent): any;
    } | null = null;
    let isEscapeKeyPressed = false;

    // DRAG/DROP: Store original position when drag starts (for basic functionality)
    gantt.attachEvent("onBeforeTaskDrag", function (id, _mode) {
      const task = gantt.getTask(id);

      escapeKeyHandler = function (event: any) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();

          if (!task) return;

          // Revert to original position
          if (task.originalPosition) {
            task.start_date = new Date(task.originalPosition.start_date);
            task.end_date = new Date(task.originalPosition.end_date);

            // Clean up visual classes
            const taskElement = document.querySelector(
              `.gantt_task_line[task_id="${id}"]`
            );
            if (taskElement) {
              taskElement.classList.remove("task_overlap");
              taskElement.classList.remove("task_being_dragged");
            }

            isEscapeKeyPressed = true;
            gantt.updateTask(id);
            gantt.refreshTask(id);
          }
        }
      };
      document.addEventListener("keydown", escapeKeyHandler);

      // Store preserved position at the START of drag operation
      if (!task.preservedOriginalPosition && task.start_date && task.end_date) {
        task.preservedOriginalPosition = {
          start_date: new Date(task.start_date),
          end_date: new Date(task.end_date),
          comment: task.comment || "",
          status: task.status,
          statusId: task.statusId,
        };
      }

      // Don't allow dragging parent tasks
      if (task.parent === 0 || task.type === "project") {
        return false;
      }

      // BLOCK 1D TASKS COMPLETELY - no drag, drop, or resize allowed
      if (task.frequency === "1D") {
        return false; // Block all 1D operations
      }

      // Store original position and duration for basic drag functionality
      if (task?.start_date && task?.end_date) {
        task.originalDuration = gantt.calculateDuration(
          task.start_date,
          task.end_date
        );
        task.originalPosition = {
          start_date: new Date(task.start_date),
          end_date: new Date(task.end_date),
        };
      }

      const limits = getTaskDateLimits(
        task?.frequency,
        task?.forecastStartDate,
        task?.forecastEndDate,
        datesOffset,
        task,
      );

      taskDraggingInfo.current = {
        isDragging: true,
        taskId: task?.parent ?? "",
        forecastStartDate: limits?.minDate,
        forecastEndDate: limits?.maxDate,
      };
      gantt.render();

      return true;
    });

    // DRAG/DROP Basic drag handling
    gantt.attachEvent("onTaskDrag", (id, _mode, task, _original, _e) => {
      // Check for frequency overlaps during drag
      if (task.start_date && task.end_date) {
        const hasOverlap = checkFrequencyOverlap(
          id,
          task.start_date,
          new Date(new Date(task.end_date).setDate(task.end_date.getDate() - 1))
        );

        // Get the task element for visual feedback
        const taskElement = document.querySelector(
          `.gantt_task_line[task_id="${id}"]`
        );

        if (hasOverlap) {
          // Add visual overlap styling
          if (taskElement) {
            taskElement.classList.add("task_overlap");
          }

          // Update task class template to include overlap styling
          gantt.templates.task_class = (_start, _end, currentTask) => {
            if (currentTask.id === id) {
              // Get status for the overlapping task
              let statusToUse = currentTask.status;
              if (!isNaN(Number(statusToUse)) && statusList?.length > 0) {
                const statusObj = statusList.find(
                  (s: any) => s.id === Number(statusToUse)
                );
                if (statusObj) {
                  statusToUse = statusObj.name;
                }
              }
              const statusLower = statusToUse ? statusToUse.toLowerCase() : "";
              return `status_${statusLower} frequency_${currentTask.frequency} task_overlap`;
            }

            // For other tasks, return normal styling
            let statusToUse = currentTask.status;
            if (!isNaN(Number(statusToUse)) && statusList?.length > 0) {
              const statusObj = statusList.find(
                (s: any) => s.id === Number(statusToUse)
              );
              if (statusObj) {
                statusToUse = statusObj.name;
              }
            }
            const statusLower = statusToUse ? statusToUse.toLowerCase() : "";
            return `status_${statusLower} task_being_dragged frequency_${currentTask.frequency}`;
          };

          return false; // Block this drag position
        } else {
          // Remove visual overlap styling when no overlap
          if (taskElement) {
            taskElement.classList.remove("task_overlap");
            taskElement.classList.add("task_being_dragged");
          }

          // Reset task class template to normal
          gantt.templates.task_class = (_start, _end, currentTask) => {
            let statusToUse = currentTask.status;
            if (!isNaN(Number(statusToUse)) && statusList?.length > 0) {
              const statusObj = statusList.find(
                (s: any) => s.id === Number(statusToUse)
              );
              if (statusObj) {
                statusToUse = statusObj.name;
              }
            }
            const statusLower = statusToUse ? statusToUse.toLowerCase() : "";
            if (currentTask.id === id) {
              return `status_${statusLower} task_being_dragged frequency_${currentTask.frequency}`;
            } else {
              return `status_${statusLower} frequency_${currentTask.frequency}`;
            }
          };
        }

        // Update the task to reflect the class change
        gantt.refreshTask(id);
      }
      return true;
    });

    // DRAG/DROP After operation
    gantt.attachEvent("onAfterTaskDrag", function (id, mode) {
      const task = gantt.getTask(id);
      const taskElement = document.querySelector(
        `.gantt_task_line[task_id="${id}"]`
      );
      if (taskElement) {
        taskElement.classList.remove("task_overlap");
        taskElement.classList.remove("task_being_dragged");
      }

      gantt.templates.task_class = (_start, _end, currentTask) => {
        let classNames = "";
        let statusToUse = currentTask.status;
        if (!isNaN(Number(statusToUse)) && statusList?.length > 0) {
          const statusObj = statusList.find(
            (s: any) => s.id === Number(statusToUse)
          );
          if (statusObj) {
            statusToUse = statusObj.name;
          }
        }
        const statusLower = statusToUse ? statusToUse.toLowerCase() : "";
        classNames = `status_${statusLower} frequency_${currentTask.frequency} indiTask`;
        if (currentTask?.overlappedTasks?.list?.length > 1) {
          classNames += currentTask?.overlappedTasks?.isSynced
            ? " overlappedTasks syncedTasks"
            : " overlappedTasks unSyncedTasks";
        }
        return classNames;
      };

      taskDraggingInfo.current = {
        isDragging: false,
        taskId: null,
        forecastStartDate: null,
        forecastEndDate: null,
      };
      gantt.render();

      if (escapeKeyHandler) {
        document.removeEventListener("keydown", escapeKeyHandler);
        if (isEscapeKeyPressed) {
          isEscapeKeyPressed = false;
          gantt.updateTask(id);
          return true;
        }
      }

      // Apply proper time components
      applyTimeComponentsToTask(task);

      // Fix duration for move operations (basic functionality)
      if (mode === "move" && task.originalDuration && task.start_date) {
        const newEndDate = gantt.calculateEndDate(
          task.start_date,
          task.originalDuration
        );
        newEndDate.setDate(newEndDate.getDate() - 1);
        task.end_date = newEndDate;
        applyTimeComponentsToTask(task);
      }

      if (!isTaskDateValid(task, datesOffset)) {
        revertToLastPosition(id);
        return false;
      }

      // VALIDATION: Check for frequency overlap after drag completes
      if (task.start_date && task.end_date) {
        const hasOverlap = checkFrequencyOverlap(
          id,
          task.start_date,
          task.end_date
        );

        if (hasOverlap) {
          // Revert to original position
          toast.error("Task overlaps with another task of the same frequency");
          revertToLastPosition(id);

          // Update gantt display
          gantt.updateTask(id);
          gantt.render();

          // Don't update modified tasks state since we reverted
          return false;
        }
      }

      // PRESERVE ORIGINAL POSITION: Store the very first original position permanently
      if (!task.preservedOriginalPosition && task.originalPosition) {
        task.preservedOriginalPosition = {
          start_date: new Date(task.originalPosition.start_date),
          end_date: new Date(task.originalPosition.end_date),
        };
      }
      updateLastPosition(task);

      // Update in Gantt
      gantt.updateTask(id);

      // UPDATE MODIFIED TASKS STATE: Add to state if different from original, remove if same
      updateOverlappingTasksForSiblings(task);
      updateModifiedTasksState(task);

      return true;
    });

    // Custom double-click handler to control when to open the lightbox
    gantt.attachEvent(
      "onTaskDblClick",
      function (id: string | number, e: Event): boolean {
        // Get the DOM event
        const domEvent = e || window.event;

        // Check if the click occurred in the grid area
        const clickedElement =
          (domEvent.target as HTMLElement) ||
          (domEvent.srcElement as HTMLElement);

        const isGridClick = clickedElement.closest(".gantt_grid");

        // If this is a click in the grid area, prevent the lightbox from opening
        if (isGridClick) {
          return false;
        }

        hideTooltip();
        doubleClick.current = true;
        const task = gantt.getTask(id);

        if (
          !task.preservedOriginalPosition &&
          task.start_date &&
          task.end_date
        ) {
          task.preservedOriginalPosition = {
            start_date: new Date(task.start_date),
            end_date: new Date(task.end_date),
            comment: task.comment || "",
            status: task.status,
            statusId: task.statusId,
          };
        }

        // Don't open Drawer for top-level parent tasks (parent=0)
        if (task.parent === 0) {
          return false;
        }
        // Check restricted statuses
        const restrictedStatuses = [""];
        if (task.status && restrictedStatuses.includes(task.status)) {
          const message =
            t("tasksWithStatus", {
              ns: "planner",
              defaultValue: "Tasks with status ",
            }) +
            `"` +
            task.status +
            `"` +
            t("cannotBemodified", {
              ns: "planner",
              defaultValue: " cannot be modified.",
            });
          toast.info(message);
          return false;
        }
        // Open Drawer with task data
        setSelectedTask(task);
        setIsDrawerOpen(true);
        return false; // Prevent default lightbox behavior
      }
    );

    gantt.plugins({
      tooltip: true,
    });
    const tooltips = gantt.ext.tooltips;
    const showEmptyTooltip = (_event: MouseEvent, _node: HTMLElement) => {
      tooltips.tooltip.setContent("");
      tooltips.tooltip.show();
    };
    const showTaskTooltip = (
      event: MouseEvent,
      node: HTMLElement,
      type: string = ""
    ) => {
      setTimeout(() => {
        if (event.buttons) return;
        if (type === "gridArea") {
          const element = (event?.target as HTMLElement) ?? null;
          const elementParent =
            (event?.target as HTMLElement)?.parentElement ?? null;
          if (
            (element && element.scrollWidth > element.clientWidth) ||
            (elementParent &&
              elementParent.scrollWidth > elementParent.clientWidth)
          ) {
            tooltips.tooltip.setContent(
              headerTooltip((event?.target as HTMLElement)?.innerHTML) ?? ""
            );
          }
        } else {
          const taskId = gantt.locate(event);
          const task = gantt.getTask(taskId);
          tooltips.tooltip.setContent(taskTooltip(task) ?? "");
        }
        const rect = node.getBoundingClientRect();
        const tooltipElement = document?.querySelector(".gantt_tooltip");
        tooltipElement?.classList?.add("display-flex");
        const tooltipWidth =
          tooltipElement?.getBoundingClientRect()?.width ?? 230;
        const tooltipHeight =
          tooltipElement?.getBoundingClientRect()?.height ?? 160;

        let x = event.pageX - 15;
        let y = rect.top + window.scrollY + rect.height;

        const tooltipArrowElement = document?.querySelector(".tooltip-arrow");
        if (window.innerWidth <= tooltipWidth + x + 10) {
          x = event.pageX - tooltipWidth + 30;
          tooltipArrowElement?.classList.remove("tooltip-arrow-left");
          tooltipArrowElement?.classList.add("tooltip-arrow-right");
        } else {
          tooltipArrowElement?.classList.remove("tooltip-arrow-right");
          tooltipArrowElement?.classList.add("tooltip-arrow-left");
        }
        if (window.innerHeight <= tooltipHeight + y + 10) {
          y = y - tooltipHeight - 30;
          tooltipArrowElement?.classList.remove("tooltip-arrow-top");
          tooltipArrowElement?.classList.add("tooltip-arrow-bottom");
        } else {
          tooltipArrowElement?.classList.remove("tooltip-arrow-bottom");
          tooltipArrowElement?.classList.add("tooltip-arrow-top");
        }

        tooltips.tooltip.show(x, y);
        if (!(type === "gridArea")) {
          setTimeout(() => {
            const el = tooltips.tooltip
              .getNode()
              .querySelector(`.task-id-true`);
            if (el) {
              const taskId = gantt.locate(event);
              const task = gantt.getTask(taskId);
              el.addEventListener("click", () => {
                handleTicketIdClick(task);
              });
            }
          }, 0);
        }
      }, 10);
    };

    const showOverlapTaskTooltip = (event: MouseEvent, node: HTMLElement) => {
      setTimeout(() => {
        if (event.buttons) return;

        const taskId = gantt.locate(event);
        const task = gantt.getTask(taskId);
        const args = {
          tasks: task.overlappedTasks?.list.map((t: string) =>
            gantt.getTask(t)
          ),
          taskTitle: task.assetName,
          taskType: task.text,
          totalDuration:
            Math.floor(
              (new Date(task.end_date ?? "").getTime() -
                new Date(task.start_date ?? "").getTime()) /
                (1000 * 60 * 60 * 24)
            ) +
            1 +
            " days",
          formatDate: formatDate,
        };
        tooltips.tooltip.setContent(overlappedTasksTooltip(args) ?? "");

        const rect = node.getBoundingClientRect();
        const tooltipElement = document?.querySelector(".gantt_tooltip");
        tooltipElement?.classList?.add("display-flex");
        const tooltipWidth =
          tooltipElement?.getBoundingClientRect()?.width ?? 250;
        const tooltipHeight =
          tooltipElement?.getBoundingClientRect()?.height ?? 260;

        let x = event.pageX - 15;
        let y = rect.top + window.scrollY + rect.height;

        if (window.innerWidth <= tooltipWidth + x + 30) {
          x = event.pageX - tooltipWidth + 10;
        }
        if (window.innerHeight <= tooltipHeight + y + 30) {
          y = y - tooltipHeight - 28;
        }

        tooltips.tooltip.show(x, y);
      }, 10);
    };
    const hideTooltip = () => {
      setTimeout(() => {
        tooltips.tooltip.setContent("");
        tooltips.tooltip.hide();
      }, 15);
    };
    gantt.attachEvent("onGanttReady", () => {
      const timelineContainer = gantt.$task;

      timelineContainer.addEventListener("wheel", function (_e) {
        hideTooltip();
      });
      tooltips.detach(`[${gantt.config.task_attribute}]:not(.gantt_task_row)`);

      tooltips.attach({
        selector: ".indiTask:not(.overlappedTasks)",
        onmouseenter: showEmptyTooltip,
        onmousemove: showTaskTooltip,
        onmouseleave: hideTooltip,
      });

      tooltips.attach({
        selector: ".indiTask.overlappedTasks",
        onmouseenter: showEmptyTooltip,
        onmousemove: showOverlapTaskTooltip,
        onmouseleave: hideTooltip,
      });

      tooltips.attach({
        selector: ".text-ellipsis",
        onmouseenter: showEmptyTooltip,
        onmousemove: (e, n) => {
          showTaskTooltip(e, n, "gridArea");
        },
        onmouseleave: hideTooltip,
      });
    });

    let noOfClicks: number = 0;
    let clickTimeout: ReturnType<typeof setTimeout> | null = null;
    let clickTaskId: string | number;

    gantt.attachEvent("onTaskClick", function (id: string, e: Event): boolean {
      const domEvent = e || window.event;

      // Check if the click occurred in the grid area
      const clickedElement =
        (domEvent.target as HTMLElement) ||
        (domEvent.srcElement as HTMLElement);

      const isGridClick = clickedElement.closest(".gantt_grid");
      const assetNameClicked = clickedElement.closest(".assetNameClick");
      if (assetNameClicked) {
        hideTooltip();
        const task = gantt.getTask(id);
        if (task?.assetId && siteName) {
          redirectToAssetDetails(task.assetId, siteName);
        } else if (task?.assetGroup && task?.assetTypeId && siteName) {
          assetGroupName.current = task.assetGroup;
          assetTypeId.current = task.assetTypeId;
          setOpenAssetsSidebar(true);
        }
        return false;
      }

      // If this is a click in the grid area, prevent the lightbox from opening
      if (isGridClick) {
        if (id.includes("type")) return true;

        if (clickTaskId !== id) {
          noOfClicks = 1;
          clickTaskId = id;
        } else {
          noOfClicks++;
        }

        if (clickTimeout) {
          clearTimeout(clickTimeout);
        }

        clickTimeout = setTimeout(() => {
          const tasks = gantt.getChildren(id);

          const freqSet = new Set<string>();
          const freqTaskOrder: [string, Date][] = [];
          for (let taskId of tasks) {
            let task = gantt.getTask(taskId);
            if (freqSet.has(task.frequency)) continue;
            else {
              freqSet.add(task.frequency);
              freqTaskOrder.push([
                task.frequency,
                new Date(task.start_date ?? ""),
              ]);
            }
          }
          gantt.showDate(
            freqTaskOrder.sort((a, b) => a[1].getTime() - b[1].getTime())[
              Math.min(noOfClicks, freqTaskOrder.length) - 1
            ][1]
          );

          noOfClicks = 0;
          clickTimeout = null;
        }, 300);

        return true;
      } else {
        setTimeout(() => {
          if (doubleClick.current === true) {
            setTimeout(() => {
              doubleClick.current = false;
            }, 500);
            return false;
          }
          const task = gantt.getTask(id);
          if (task.status === "Generated") {
            hideTooltip();
            handleTicketIdClick(task);
          }
        }, 300);
        setHighlightedRow((highlightedRow) => ({
          prev: highlightedRow.curr,
          curr: id,
        }));
        return false;
      }
    });

    gantt.config.show_errors = false;

    // Initialize gantt
    gantt.init(ganttContainer.current);

    // Initialize once
    const container = document.getElementById("react-menu-root");
    let root = null;
    if (container) {
      root = createRoot(container);
      root.render(
        <MenuManager filters={columnFilters} setFilters={setColumnFilters} />
      );
    }
    // Load data
    gantt.clearAll();
    gantt.parse(filteredGanttData || ganttData);
    gantt.render();
    scrollToCurrentDate();
    // Cleanup
    return () => {
      hideTooltip();
      gantt.detachAllEvents();
      gantt.clearAll();
      setTimeout(() => {
        root?.unmount();
      }, 10);
    };
  }, [ganttData, currentView, statusList, filteredGanttData, columnFilters]);

  return (
    <div
      style={{
        height: "calc(100vh - 255px)",
        width: "calc(100% - 40px)",
        margin: 20,
      }}
    >
      <DeleteConfirmationPopup
        open={showModal}
        dialogCancelContent={{
          title: t("confirmation", { ns: ["planner"] }),
          content: t("leavePlannerMessage", {
            ns: ["planner"],
          }),
          cancel: t("cancel", { ns: ["common"] }),
          ok: t("cancelOk", { ns: ["common"] }),
        }}
        handleCancel={cancelNavigation}
        handleClose={() => {
          setModifiedTasks([]);
          confirmNavigation();
        }}
        variant={LEAVE_PLANNER}
        isWarning={true}
      />
      <DeleteConfirmationPopup
        open={showButtonModal}
        dialogCancelContent={{
          title: buttonProps?.title,
          content: buttonProps?.message,
          cancel: t("cancel", { ns: ["common"] }),
          ok: t("cancelOk", { ns: ["common"] }),
        }}
        handleCancel={buttonProps?.onCancel}
        handleClose={buttonProps?.onConfirm}
        variant={buttonProps?.type}
        isWarning={buttonProps?.isWarning}
      />
      {/* Header */}
      <div className="planner-header-container breadcrumb">
        <div className="breadcrumb">
          <Typography className="usertitle">
            {t("planner", { ns: ["planner"] })}
          </Typography>
          <CustomSeparator data={breadcrumbs} bgColor={bgColor} />
        </div>
        <div className="planner-controls">
          <div className="button-controls">
            {/* Info Button */}
            <Tooltip title={t("plannerInfoTooltip", { ns: "planner" })}>
              <InfoIcon
                className="info-icon"
                onClick={() => setShowAdditionalInfo(true)}
              />
            </Tooltip>
            <PlannerInfoDrawer
              open={showAdditionalInfo}
              onClose={() => setShowAdditionalInfo(false)}
            />
            {/* Clean Planner Button */}
            {userPlannerPermission?.clean && (
              <Button
                startIcon={<CleaningServicesOutlinedIcon />}
                size="small"
                className="clean-button"
                onClick={onClean}
                variant="contained"
                sx={{
                  marginRight: "10px",
                  "&.Mui-disabled": {
                    opacity: 0.7,
                    color: "#fff",
                  },
                }}
                disabled={ganttData?.data?.length === 0}
              >
                {t("cleanPlanner", { ns: "planner" })}
              </Button>
            )}
            {/* Plan Ahead Button */}
            {userPlannerPermission?.planAhead && (
              <Button
                startIcon={<EventNoteIcon />}
                size="small"
                className="plan-ahead-button"
                onClick={onPlanAhead}
                variant="contained"
                style={{ marginRight: "10px" }}
              >
                {t("planAhead", { ns: "planner" })}
              </Button>
            )}
            {/* Generate Button */}
            {userPlannerPermission?.generate && (
              <Button
                startIcon={<SettingsSuggestIcon />}
                size="small"
                className="generate-button"
                onClick={onGenerate}
                variant="contained"
                sx={{
                  marginRight: "10px",
                  "&.Mui-disabled": {
                    opacity: 0.7,
                    color: "#fff",
                  },
                }}
                disabled={ganttData?.data?.length === 0}
              >
                {t("generate", { ns: "planner" })}
              </Button>
            )}
            {/* History Button */}
            <Button
              size="small"
              className="update-button"
              onClick={() => setShowHistoryDrawer(true)}
              variant="contained"
              disabled={modifiedTasks.length === 0}
              startIcon={
                modifiedTasks.length > 0 ? (
                  <Badge badgeContent={modifiedTasks.length} color="error">
                    <UpdateIcon />
                  </Badge>
                ) : (
                  <UpdateIcon />
                )
              }
              style={{
                backgroundColor: modifiedTasks.length === 0 ? "" : "#FA4616",
                color: "white",
                minWidth: "auto",
                marginRight: "10px",
              }}
            ></Button>
          </div>
        </div>
      </div>

      {/* EXPAND/COLLAPSE: View Toggle with Expand/Collapse Button */}
      <div className="expand-collapse-container">
        <ExpandCollapseButton
          isExpanded={isExpanded}
          setIsExpanded={setIsExpanded}
          disabled={
            filteredGanttData?.data
              ? filteredGanttData?.data?.length === 0
              : true
          }
        />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: "10px",
            height: "40px",
            margin: "8px",
          }}
        >
          {userPlannerPermission?.export && (
            <>
              <Button
                className="custom-export-button"
                variant="outlined"
                onClick={(e) => setAnchorEl(e.currentTarget)}
                startIcon={
                  <CloudDownloadIcon sx={{ color: colors.grey[800] }} />
                }
                disabled={exportConfig.current?.disableExport === 0}
                sx={{
                  minHeight: 40,
                  fontSize: 13,
                  marginRight: 1,
                  color: colors.grey[800],
                  border: `1px solid ${colors.grey[400]}`,
                  boxShadow: "none",
                  textTransform: "none",
                  "&:hover": {
                    border: `1px solid ${colors.grey[600]}`,
                    backgroundColor: "transparent",
                  },
                }}
              >
                {t("export", { ns: ["common"] })}
              </Button>

    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={() => setAnchorEl(null)}
    >
      <MenuItem
        onClick={async () => {
          setAnchorEl(null);
          const siteIdToUse = exportConfig.current.exportPayload?.siteId || defaultSite?.defaultSiteID;
          
          await ExportFile(
            exportConfig.current.exportEndpoint,
            "export",
            { siteId: siteIdToUse },
            undefined,
            defaultSite?.defaultSite,
            "Rolling52Weeks"
          );
        }}
      >
        {t("rolling52Weeks", {ns: ["planner"]})}
      </MenuItem>
      <MenuItem
        onClick={async () => {
          setAnchorEl(null);
          const siteIdToUse = exportConfig.current.exportPayload?.siteId || defaultSite?.defaultSiteID;
          
          await ExportFile(
            exportConfig.current.exportEndpoint,
            "export",
            { siteId: siteIdToUse },
            undefined,
            defaultSite?.defaultSite,
            "CalendarYear"
          );
        }}
      >
        {t("calendarYear", {ns: ["planner"]})}
      </MenuItem>
      <MenuItem
      onClick={() => {
        setAnchorEl(null);
        setCustomDateDialogOpen(true);
      }}
    >
      {t("custom52Weeks", {ns: ["planner"]})}
    </MenuItem>

    </Menu>
      <CustomExportDialog
    open={customDateDialogOpen}
    onClose={() => setCustomDateDialogOpen(false)}
    onExport={async (customStartDate) => {
      setCustomDateDialogOpen(false);
      const siteIdToUse = exportConfig.current.exportPayload?.siteId || defaultSite?.defaultSiteID;
      
      await ExportFile(
        exportConfig.current.exportEndpoint,
        "export",
        { siteId: siteIdToUse, customStartDate: customStartDate },
        undefined,
        defaultSite?.defaultSite,
        "Rolling52Weeks"
      );
    }}
  />
  </>
)}

          <Button
            className="custom-export-button"
            variant="outlined"
            data-testid="export-btn"
            startIcon={
              isFilterApplied ? (
                <FilterListOffIcon sx={{ color: colors.common.white }} />
              ) : (
                <FilterListIcon sx={{ color: colors.grey[800] }} />
              )
            }
            sx={{
              height: 40,
              fontSize: 13,
              color: isFilterApplied ? colors.common.white : colors.grey[800],
              border: `1px solid ${colors.grey[400]}`,
              boxShadow: "none",
              textTransform: "none",
              backgroundColor: isFilterApplied
                ? colors.grey["800"]
                : "transparent",
              "&:hover": {
                border: `1px solid ${colors.grey[600]}`,
                color: isFilterApplied ? colors.common.white : colors.grey[800],

                backgroundColor: isFilterApplied
                  ? colors.grey["800"]
                  : "transparent",
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                border: "none",
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                ".MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
              },
            }}
            disabled={ganttData?.data?.length === 0}
            onClick={() => {
              setFilterDrawerOpen(true);
            }}
          >
            {t("filters", { ns: ["common"] })}
          </Button>

          <ManageColumns
            columns={columns}
            setColumnPreferences={setColumnPreferences}
            preferenceType={"Planner"}
          />
        </div>
      </div>

      {/* Gantt Container */}
      <div ref={ganttContainer} style={{ width: "100%", height: "100%" }} />

      <TaskDrawer
        open={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        siteLocale={siteLocale}
        formatDate={formatDate}
        datesOffset={datesOffset}
        onSave={(updatedTask) => {
          if (updatedTask?.repeatEnabled) {
            // Find all tasks in the series
            const tasksToUpdate = ganttData?.data.filter(
              (task: any) =>
                task.assetName === updatedTask.assetName &&
                task.frequency === updatedTask.frequency &&
                task.text === updatedTask.text &&
                task.type === "Feature"
            );

            // Store original states BEFORE calling updateTaskDates
            tasksToUpdate.forEach((task: any) => {
              const ganttTask: any = gantt.getTask(task.id);
              if (ganttTask && !ganttTask.preservedOriginalPosition) {
                ganttTask.preservedOriginalPosition = {
                  start_date: new Date(ganttTask.start_date),
                  end_date: new Date(ganttTask.end_date),
                  comment: ganttTask.comment || "",
                  status: ganttTask.status,
                  statusId: ganttTask.statusId,
                };
              }
            });

            // Call updateTaskDates to get updated dates for all tasks in series
            const updatedTasks = updateTaskDates(
              ganttData?.data,
              {
                assetName: updatedTask?.assetName,
                frequency: updatedTask?.frequency,
                text: updatedTask?.text,
              },
              updatedTask?.plannerId,
              updatedTask?.start_date,
              updatedTask?.frequency.endsWith("W")
                ? updatedTask?.weeklyChanges
                : undefined,
              updatedTask?.frequency.endsWith("M")
                ? updatedTask?.monthlyOptions
                : undefined,
              updatedTask?.frequency.endsWith("Y")
                ? updatedTask?.yearlyOptions
                : undefined
            );
            if (!updatedTasks) {
              return false;
            }

            // Apply the updated dates to gantt and add to modified tasks
            updatedTasks.forEach((element: any) => {
              applyTimeComponentsToTask(element);
              gantt.updateTask(element.id, element);
              updateLastPosition(element);

              if (element.id === updatedTask.id) {
                const ganttTask: any = gantt.getTask(element.id);
                ganttTask.comment = updatedTask.comment || "";
                ganttTask.status = updatedTask.status;
                ganttTask.statusId = updatedTask.statusId;
                gantt.updateTask(element.id, ganttTask);
                updateModifiedTasksState(ganttTask);
              } else {
                updateModifiedTasksState(element);
              }
            });
            updateOverlappingTasksForSiblings(updatedTask);
            showToast(
              t("changesAppliedSuccessfully", { ns: ["planner"] }),
              SUCCESS
            );
            return true;
          } else {
            // Date validation already done in drawer, just check overlap
            const hasOverlap = checkFrequencyOverlap(
              updatedTask.id,
              updatedTask.start_date,
              updatedTask.end_date
            );

            if (hasOverlap) {
              revertToLastPosition(updatedTask.id);
              //this is to not change the behaviour of the function(function's return type changed from void to boolean)
              return true;
            }

            const ganttTask: any = gantt.getTask(updatedTask.id);

            // Update all fields from the form
            ganttTask.start_date = new Date(updatedTask.start_date);
            ganttTask.end_date = new Date(updatedTask.end_date);
            ganttTask.comment = updatedTask.comment || "";
            ganttTask.status = updatedTask.status;
            ganttTask.statusId = updatedTask.statusId;

            // Update single task
            updateLastPosition(ganttTask);
            applyTimeComponentsToTask(ganttTask);
            updateOverlappingTasksForSiblings(ganttTask);
            gantt.updateTask(ganttTask.id, ganttTask);
            updateModifiedTasksState(ganttTask);
            return true;
          }

          // Close drawer after successful update
          setIsDrawerOpen(false);
          setSelectedTask(null);
        }}
        statusList={statusList}
        allTasks={gantt.getTaskByTime()}
      />

      {/* History Drawer */}
      <CustomDrawer
        anchor="right"
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
      >
        <PlannerHistoryDrawer
          onClose={() => setShowHistoryDrawer(false)}
          formatDate={formatDate}
          historyData={transformToHistoryFormat(modifiedTasks)}
          onUpdateAll={async () => {
            try {
              onUpdateAllHistoryDrawerTask();
            } catch (error) {
              // Error handling already in onUpdateAll
            }
          }}
          onRevertAll={() => {
            // Revert all modified tasks
            modifiedTasks.forEach((taskInfo) => {
              revertToOriginalPosition(taskInfo.id);
            });
            setShowHistoryDrawer(false);
          }}
          onIndividualRevert={(plannerId: number) => {
            // Find and revert individual task
            const taskToRevert = modifiedTasks.find(
              (t) => t.plannerId === plannerId
            );
            if (taskToRevert) {
              revertToOriginalPosition(taskToRevert.id);
            }
          }}
        />
      </CustomDrawer>

      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        width="30%"
        minWidth="450px"
        maxWidth="600px"
      >
        <AdvancedFilterDrawer
          onClose={() => setFilterDrawerOpen(false)}
          onFilter={handleFilter}
          siteLocale={siteLocale}
          onClear={handleFilter}
          currentFilters={activeFilters}
        />
      </FilterDrawer>
      <CustomAssetsSidebarDrawer
        anchor={"right"}
        open={openAssetsSidebar}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            setOpenAssetsSidebar(false);
          }
        }}
      >
        <AssetsSidebar
          handleClose={() => setOpenAssetsSidebar(false)}
          assetGroupName={assetGroupName.current}
          assetTypeId={assetTypeId.current}
        />
      </CustomAssetsSidebarDrawer>
    </div>
  );
};

export default PlannerView;
