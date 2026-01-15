import {
  MaintenanceTaskModel,
  GanttTask,
  GanttData,
} from "../models/PlannerModel";

class GanttUtils {
  /**
   * Create end date for Gantt display (end of day)
   * Sets time to 23:59:59 to ensure the task bar covers the complete cell
   */
  static createEndDateForGantt(dateStr: string): Date {
    //return new Date(dateStr);
    // Parse date components to avoid UTC interpretation
    const parts = dateStr.split("T")[0].split("-"); // Take only date part, ignore time
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
    const day = parseInt(parts[2], 10);

    // Create date in local timezone
    return new Date(year, month, day, 23, 59, 59, 999);
  }

  /**
   * Create start date (beginning of day)
   * Sets time to 00:00:00 to ensure the task starts at the beginning of the cell
   */
  static createStartDate(dateStr: string): Date {
    //return new Date(dateStr);

    // Parse date components to avoid UTC interpretation
    const parts = dateStr.split("T")[0].split("-"); // Take only date part, ignore time
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
    const day = parseInt(parts[2], 10);

    // Create date in local timezone
    return new Date(year, month, day, 0, 0, 0, 0);
  }

  /**
   * Format date for API calls (YYYY-MM-DD)
   * Since we properly set time components (00:00:00 for start, 23:59:59 for end),
   * the dates already represent inclusive dates and don't need adjustment
   */
  static formatDateForAPI(date: Date): string {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * Get a valid date or fallback to forecast date
   * Used to handle potentially missing planned dates
   */
  static getValidDate(
    plannedDate: string | null | undefined,
    forecastDate: string
  ): Date {
    return new Date(
      new Date(plannedDate ?? forecastDate).toISOString().replace("Z", "")
    );
  }

  static removeTimeZone(plannedDate: string | Date): Date {
    return new Date(new Date(plannedDate).toISOString().replace("Z", ""));
  }

  /**
   * Normalize status (capitalize first letter)
   */
  static normalizeStatus(status: string): string {
    return status
      ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
      : "";
  }

  /**
   * Find the task that is closest to current date, prioritizing tasks that include today
   * If no current or past tasks, return the first future task
   */
  static findMostRelevantTask(
    tasks: MaintenanceTaskModel[]
  ): MaintenanceTaskModel | null {
    if (!tasks || tasks.length === 0) {
      return null;
    }

    if (tasks.length === 1) {
      return tasks[0];
    }

    const now = new Date();
    // Reset time to start of day for fair comparison
    now.setHours(0, 0, 0, 0);

    // Try to find tasks that include today
    const currentTasks = tasks.filter((task) => {
      const startDate = new Date(task.plannedStartDate || task.forecastStart);
      const endDate = new Date(task.plannedEndDate || task.forecastEnd);

      // Reset times for comparison
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);

      return startDate <= now && endDate >= now;
    });

    // If we found tasks that include today, return the first one
    if (currentTasks.length > 0) {
      return currentTasks[0];
    }

    // If no tasks include today, find the closest future task
    const futureTasks = tasks.filter((task) => {
      const startDate = new Date(task.plannedStartDate || task.forecastStart);
      startDate.setHours(0, 0, 0, 0);
      return startDate > now;
    });

    if (futureTasks.length > 0) {
      // Sort by start date ascending
      futureTasks.sort((a, b) => {
        const dateA = new Date(a.plannedStartDate || a.forecastStart);
        const dateB = new Date(b.plannedStartDate || b.forecastStart);
        return dateA.getTime() - dateB.getTime();
      });

      // Return the first future task
      return futureTasks[0];
    }

    // If no future tasks, get the most recently completed task
    const pastTasks = tasks.filter((task) => {
      const endDate = new Date(task.plannedEndDate || task.forecastEnd);
      endDate.setHours(23, 59, 59, 999);
      return endDate < now;
    });

    if (pastTasks.length > 0) {
      // Sort by end date descending
      pastTasks.sort((a, b) => {
        const dateA = new Date(a.plannedEndDate || a.forecastEnd);
        const dateB = new Date(b.plannedEndDate || b.forecastEnd);
        return dateB.getTime() - dateA.getTime();
      });

      // Return the most recent past task
      return pastTasks[0];
    }

    // Fallback to the first task if nothing else matches
    return tasks[0];
  }

  /**
   * Transform API maintenance tasks to Gantt format
   * Using planned dates as primary dates, falling back to forecast dates when not available
   */
  static transformToGanttData(tasks: MaintenanceTaskModel[]): GanttData {
    const ganttTasks: GanttTask[] = [];

    // First pass - group tasks by assetType
    const groupedByClass = tasks.reduce(
      (
        acc: Record<string, MaintenanceTaskModel[]>,
        task: MaintenanceTaskModel
      ) => {
        if (!acc[task.assetType]) {
          acc[task.assetType] = [];
        }
        acc[task.assetType].push(task);
        return acc;
      },
      {}
    );

    const sortedGroupedByClass: [string, MaintenanceTaskModel[]][] =
      Object.entries(groupedByClass)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([groupName, taskList]) => [
          groupName,
          [...taskList].sort(
            (a, b) =>
              a.assetName
                ?.toLowerCase()
                .localeCompare(b.assetName?.toLowerCase() ?? "") ||
              (a.plannerId ?? 0) - (b.plannerId ?? 0)
          ),
        ]);

    sortedGroupedByClass.forEach(
      (
        [assetType, classTasks]: [string, MaintenanceTaskModel[]],
        classIndex
      ) => {
        const typeId = `type_${classIndex + 1}`;

        // Add class as a parent node
        ganttTasks.push({
          id: typeId,
          type: "Feature",
          parent: 0,
          text: assetType,
          assetType: assetType,
          open: true, // Display expanded by default
          start_date: new Date(),
          end_date: new Date(),
          forecastStartDate: new Date(),
          forecastEndDate: new Date(),
        });

        // Second pass - group by asset and task type
        const taskGroups = classTasks.reduce(
          (acc: Record<string, any>, task: MaintenanceTaskModel) => {
            let key;
            let displayName;

            if (task.assetName) {
              key = `asset_${task.assetName}_${task.task}`;
              displayName = task.assetName;
            } else if (task.assetGroup) {
              key = `group_${task.assetGroup}_${task.task}`;
              displayName = task.assetGroup;
            } else {
              key = `unknown_${task.task}`;
              displayName = "";
            }

            if (!acc[key]) {
              acc[key] = {
                displayName: displayName,
                assetId: task.assetId,
                assetTypeId: task.assetTypeId,
                assetGroup: task.assetGroup,
                taskType: task.task,
                isAsset: !!task.assetName,
                businessCritical: task.businessCritical,
                tasks: [],
              };
            }
            acc[key].tasks.push(task);
            return acc;
          },
          {}
        );

        // Process each unique combination
        let groupIndex = 0;
        Object.entries(taskGroups).forEach(([_key, group]: [string, any]) => {
          const featureId = `feature_${classIndex + 1}_${groupIndex++}`;
          const tasksList = group.tasks;

          // Sort tasks by planned start date (or forecast start if planned not available)
          tasksList.sort((a: MaintenanceTaskModel, b: MaintenanceTaskModel) => {
            const aDate = a.plannedStartDate
              ? new Date(a.plannedStartDate)
              : new Date(a.forecastStart);
            const bDate = b.plannedStartDate
              ? new Date(b.plannedStartDate)
              : new Date(b.forecastStart);
            return aDate.getTime() - bDate.getTime();
          });

          // Find the most relevant task based on current date
          const relevantTask =
            this.findMostRelevantTask(tasksList) || tasksList[0];
          // Add group as a project node
          ganttTasks.push({
            id: featureId,
            text: group.taskType,
            type: "project",
            render: "split",
            parent: typeId,
            assetType: assetType,
            assetId: group.assetId,
            assetTypeId: group.assetTypeId,
            assetGroup: group.assetGroup,
            assetName: group?.displayName,
            ticketId: relevantTask.ticketId?.toString() || "",
            statusId: relevantTask.statusId, // Use relevant task's statusId
            plannerId: relevantTask.plannerId, // Use relevant task's plannerId
            isV2Ticket: relevantTask.isV2Ticket ?? false,
            status: this.normalizeStatus(relevantTask.status), // Use relevant task's status

            // Use planned dates as primary dates
            start_date: this.getValidDate(
              tasksList[0].plannedStartDate,
              tasksList[0].forecastStart
            ),
            end_date: this.getValidDate(
              tasksList[tasksList.length - 1].plannedEndDate,
              tasksList[tasksList.length - 1].forecastEnd
            ),

            // Store forecast dates as separate properties
            forecastStartDate: this.removeTimeZone(tasksList[0].forecastStart),
            forecastEndDate: this.removeTimeZone(
              tasksList[tasksList.length - 1].forecastEnd
            ),

            assignee: relevantTask.assignedTo || "System",
            businessCritical: relevantTask.businessCritical,
            client_asset_alias: relevantTask.clientAssetAlias || "",
            statutory:
              relevantTask.statutory === true ? "Statutory" : "Non-Statutory",
            business_critical: relevantTask.businessCritical
              ? "Critical"
              : "Non-Critical",
            frequency:
              relevantTask.frequency?.toString() ||
              relevantTask.frequency ||
              "",
            vendor: relevantTask.vendor || "",
            comment: relevantTask?.comment,
            systemScheduled: relevantTask?.systemScheduled ?? true,
          });

          const plannerIdToNewId: Map<number, any> = new Map<number, any>();
          tasksList.forEach((task: MaintenanceTaskModel, taskIndex: number) => {
            const taskToAdd = {
              id: `${featureId}_${taskIndex + 1}`,
              start_date: this.getValidDate(
                task.plannedStartDate,
                task.forecastStart
              ),
              end_date: this.getValidDate(
                task.plannedEndDate,
                task.forecastEnd
              ),
              plannerId: task.plannerId,
              standardFrequencyId: task.standardFrequencyId,
            };
            plannerIdToNewId.set(task.plannerId!, taskToAdd);
          });

          // Add individual tasks
          tasksList.forEach((task: MaintenanceTaskModel, taskIndex: number) => {
            let taskToAdd = {
              id: `${featureId}_${taskIndex + 1}`,
              text: task.task,
              type: "Feature",
              parent: featureId,
              assetType: assetType,
              assetName: group?.displayName,
              ticketId: task.ticketId ? task.ticketId.toString() : "",
              statusId: task.statusId, // Include statusId for API calls
              plannerId: task.plannerId, // Include plannerId for API calls
              status: this.normalizeStatus(task.status),

              // Use planned dates as primary dates
              start_date: this.getValidDate(
                task.plannedStartDate,
                task.forecastStart
              ),
              end_date: this.getValidDate(
                task.plannedEndDate,
                task.forecastEnd
              ),

              // Store forecast dates as separate properties
              forecastStartDate: this.removeTimeZone(task.forecastStart),
              forecastEndDate: this.removeTimeZone(task.forecastEnd),

              assignee: task.assignedTo || "System",
              // Make tasks readonly based on status
              readonly: ["Generated"].includes(task.status),
              businessCritical: task.businessCritical,
              client_asset_alias: task.clientAssetAlias || "",
              statutory:
                task.statutory === true ? "Statutory" : "Non-Statutory",
              business_critical: task.businessCritical
                ? "Critical"
                : "Non-Critical",
              frequency: task.frequency?.toString() || "",
              vendor: task.vendor || "",
              comment: task?.comment,
              systemScheduled: task?.systemScheduled ?? true,
              standardFrequencyId: task?.standardFrequencyId,
              isV2Ticket: task.isV2Ticket ?? false,
            };
            const overlappedTasks = this.findOverlappingTasksList(
              taskToAdd,
              plannerIdToNewId
            );
            ganttTasks.push({ ...taskToAdd, overlappedTasks });
          });
        });
      }
    );

    // Calculate parent task dates based on children
    this.updateParentTaskDates(ganttTasks);

    return { data: ganttTasks, links: [] };
  }

  static findOverlappingTasksList(
    task1: any,
    taskMap: Map<
      number,
      {
        start_date: Date;
        end_date: Date;
        standardFrequencyId: number;
        id: string;
      }
    >
  ): { list: string[]; isSynced: boolean } {
    const task1Start = new Date(task1.start_date);
    const task1End = new Date(task1.end_date);

    const overlappingTaskIds: string[] = [];
    let isSynced: boolean = true;

    const sortedMapEndtries = Array.from(taskMap.entries()).sort((a, b) => {
      return b[1].standardFrequencyId - a[1].standardFrequencyId;
    });

    for (const [_taskId, task] of sortedMapEndtries) {
      const taskStart = new Date(task.start_date);
      const taskEnd = new Date(task.end_date);

      if (
        (taskStart >= task1Start && taskStart <= task1End) ||
        (taskEnd >= task1Start && taskEnd <= task1End) ||
        (task1Start >= taskStart && task1Start <= taskEnd) ||
        (task1End >= taskStart && task1End <= taskEnd)
      ) {
        overlappingTaskIds.push(task.id);
        if (
          (taskStart >= task1Start &&
            taskEnd <= task1End &&
            task.standardFrequencyId <= task1.standardFrequencyId) ||
          (task1Start >= taskStart &&
            task1End <= taskEnd &&
            task1.standardFrequencyId <= task.standardFrequencyId)
        ) {
          continue;
        } else {
          isSynced =
            isSynced &&
            (task.standardFrequencyId < 4 || task1.standardFrequencyId < 4); // dont check synced or unsynced for daily, weekly and biweekly tasks
        }
      }
    }

    return { list: overlappingTaskIds, isSynced: isSynced };
  }

  /**
   * Update parent task dates based on children
   */
  static updateParentTaskDates(tasks: GanttTask[]): void {
    // First create a map of parent -> children
    const childrenMap: Record<string, string[]> = {};

    tasks.forEach((task) => {
      if (task.parent && task.parent !== 0) {
        const parentId =
          typeof task.parent === "string"
            ? task.parent
            : task.parent.toString();
        if (!childrenMap[parentId]) {
          childrenMap[parentId] = [];
        }
        childrenMap[parentId].push(task.id);
      }
    });

    // Now update parent dates based on children
    Object.entries(childrenMap).forEach(([parentId, childrenIds]) => {
      const parent = tasks.find((t) => t.id === parentId);
      if (!parent) return;

      const children = tasks.filter((t) => childrenIds.includes(t.id));
      if (children.length === 0) return;

      // Find earliest start date and latest end date
      const startDates = children.map((c) => c.start_date.getTime());
      const endDates = children.map((c) => c.end_date.getTime());

      parent.start_date = new Date(Math.min(...startDates));
      parent.end_date = new Date(Math.max(...endDates));

      // Ensure parent dates have proper time components
      parent.start_date.setHours(0, 0, 0, 0); // Start of day
      parent.end_date.setHours(23, 59, 59, 999); // End of day

      // Also update forecast dates
      if (children[0].forecastStartDate && children[0].forecastEndDate) {
        const forecastStartDates = children.map((c) =>
          c.forecastStartDate
            ? c.forecastStartDate.getTime()
            : c.start_date.getTime()
        );
        const forecastEndDates = children.map((c) =>
          c.forecastEndDate ? c.forecastEndDate.getTime() : c.end_date.getTime()
        );

        parent.forecastStartDate = new Date(Math.min(...forecastStartDates));
        parent.forecastEndDate = new Date(Math.max(...forecastEndDates));

        // Ensure forecast dates have proper time components
        parent.forecastStartDate.setHours(0, 0, 0, 0); // Start of day
        parent.forecastEndDate.setHours(23, 59, 59, 999); // End of day
      }
    });
  }

  /**
   * Create download data for exporting Gantt chart
   */
  static createExportData(tasks: GanttTask[]): any {
    // Filter to only include leaf tasks (not parent containers)
    const leafTasks = tasks.filter(
      (task) =>
        task.type !== "project" && !tasks.some((t) => t.parent === task.id)
    );

    return leafTasks.map((task) => {
      // Find parent task for grouping info
      const parent = tasks.find((t) => t.id === task.parent);

      return {
        Task: task.text,
        Asset: task.assetName || "",
        Status: task.status || "",
        PlannedStart: this.formatDateForAPI(task.start_date),
        PlannedEnd: this.formatDateForAPI(task.end_date),
        ForecastStart: task.forecastStartDate
          ? this.formatDateForAPI(task.forecastStartDate)
          : "",
        ForecastEnd: task.forecastEndDate
          ? this.formatDateForAPI(task.forecastEndDate)
          : "",
        Group: parent?.text || "",
        AssignedTo: task.assignee || "",
        TicketID: task.ticketId || "",
        StatusID: task.statusId || "",
        PlannerID: task.plannerId || "",
        BusinessCritical: task.businessCritical ? "Yes" : "No",
      };
    });
  }
}

export default GanttUtils;
