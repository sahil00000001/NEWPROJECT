export const adjustDate = (dateString: string): Date => {
  const date = new Date(dateString);

  // Check if date has time component, but simplified for date-only format
  if (dateString.length === 10) { // YYYY-MM-DD format has 10 characters
    // For date-only fields, just use the date as is
    return date;
  } else if (
    date.getHours() === 0 &&
    date.getMinutes() === 0 &&
    date.getSeconds() === 0
  ) {
    // For dates with 00:00:00 time component
    date.setDate(date.getDate() + 1);
  } else if (
    date.getHours() === 23 &&
    date.getMinutes() === 59 &&
    date.getSeconds() === 59
  ) {
    // For dates with 23:59:59 time component
    date.setDate(date.getDate() + 1);
    date.setHours(0, 0, 0, 0);
  }
  return date;
};

export const normalizeStatus = (status: string): string => {
  return status
    ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
    : "";
};

export const transformToGanttData = (maintenanceTasks: any) => {
  const ganttData: { data: any } = { data: [] };

  const groupedByClass = maintenanceTasks.reduce((acc: any, task: any) => {
    if (!acc[task.assetType]) {
      acc[task.assetType] = [];
    }
    acc[task.assetType].push(task);
    return acc;
  }, {} as Record<string, any>);

  Object.entries(groupedByClass).forEach(
    ([assetType, tasks]: any, classIndex) => {
      const typeId = `type_${classIndex + 1}`;
      ganttData.data.push({
        id: typeId,
        type: "Feature",
        parent: 0,
        text: assetType,
        open: false,
      });

      const taskGroups = tasks.reduce((acc: any, task: any) => {
        // Use assetGroup as fallback when assetName is null
        const displayName = task.assetName || task.assetGroup || "Unknown";
        const key = displayName
          ? `asset_${displayName}_${task.task}`
          : `unknown_${task.task}`;

        if (!acc[key]) {
          acc[key] = {
            displayName,
            taskType: task.task,
            isAsset: !!task.assetName,
            tasks: [],
          };
        }
        acc[key].tasks.push(task);
        return acc;
      }, {} as Record<string, any>);

      let groupIndex = 0;
      Object.values(taskGroups).forEach((group: any) => {
        const featureId = `feature_${classIndex + 1}_${groupIndex++}`;
        const tasks = group.tasks;

        // Sort tasks by forecast date
        tasks.sort((a: any, b: any) =>
          new Date(a.forecastStart).getTime() - new Date(b.forecastStart).getTime()
        );

        ganttData.data.push({
          id: featureId,
          text: group.taskType,
          type: "project",
          render: "split",
          parent: typeId,
          assetName: group.displayName,
          ticketId: tasks[0].ticketId?.toString(),
          status: normalizeStatus(tasks[0].status),
          start_date: new Date(tasks[0].forecastStart),
          end_date: adjustDate(tasks[tasks.length - 1].forecastEnd),
          assignee: "System",
          // Include planned dates from new field names
          plannedStartDate: tasks[0].plannedStartDate ? new Date(tasks[0].plannedStartDate) : null,
          plannedEndDate: tasks[tasks.length - 1].plannedEndDate ? new Date(tasks[tasks.length - 1].plannedEndDate) : null,
          client_asset_alias: tasks[0].clientAssetAlias || "",
          statutory: tasks[0].statutory === true ? "Statutory" : "Non-Statutory",
          business_critical: tasks[0].businessCritical ? "Critical" : "Non-Critical",
          frequency: tasks[0].frequency || "",
          vendor: tasks[0].vendor || ""
        });

        tasks.forEach((task: any, taskIndex: any) => {
          ganttData.data.push({
            id: `${featureId}_${taskIndex + 1}`,
            text: task.task,
            type: "Feature",
            parent: featureId,
            assetName: group.displayName,
            ticketId: task.ticketId?.toString(),
            status: normalizeStatus(task.status),
            start_date: new Date(task.forecastStart),
            end_date: adjustDate(task.forecastEnd),
            assignee: "System",
            // Include planned dates from new field names
            plannedStartDate: task.plannedStartDate ? new Date(task.plannedStartDate) : null,
            plannedEndDate: task.plannedEndDate ? new Date(task.plannedEndDate) : null,
            client_asset_alias: task.clientAssetAlias || "",
            statutory: task.statutory === true ? "Statutory" : "Non-Statutory",
            business_critical: task.businessCritical ? "Critical" : "Non-Critical",
            frequency: task.frequency || "",
            vendor: task.vendor || ""
          });
        });
      });
    }
  );

  return ganttData;
};