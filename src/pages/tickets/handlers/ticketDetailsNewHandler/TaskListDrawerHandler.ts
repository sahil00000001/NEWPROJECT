import { useState } from "react";
import { getTaskListByTicketId } from "../../providers/TicketsProvider";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";

const TaskListDrawerHandler = () => {
  const [isOpenTaskListModal, setIsOpenTaskListModal] = useState(false);
  const [taskListData, setTaskListData] = useState([]);
  const siteId = useSelector((state: any) => state.appState.currentSiteId);
  const TicketDetailsData = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );

  const handleOpenTaskListModal = () => {
    setIsOpenTaskListModal(true);
  };
  const handleCloseTaskListModal = () => {
    setIsOpenTaskListModal(false);
  };

  // Helper function to get field value from form variables
  const getFieldValue = (formVariables: any[], fieldName: string): any => {
    if (!formVariables || !Array.isArray(formVariables)) return null;

    const field = formVariables.find(
      (v: any) => v.formVariableName === fieldName
    );
    if (!field) return null;

    // For dropdown fields, try to parse variableValueInfo
    if (field.variableType === "object" && field.variableValueInfo) {
      try {
        const parsed = JSON.parse(field.variableValueInfo);
        // If it has validation keys, it's a config object
        if (
          parsed.hasOwnProperty("IsRequired") ||
          parsed.hasOwnProperty("MaxLength")
        ) {
          return parsed.DefaultValue || null;
        }
        return field.variableValueInfo;
      } catch {
        return field.variableValueInfo;
      }
    }

    return field.variableValue || null;
  };

  const getTaskList = async (localFormValues?: any) => {
    // Extract values from formVariables
    const formVariables =
      localFormValues?.pendingTask?.workFlowFormVariables || [];

    // Extract field values (field names are consistent)
    const assetType = getFieldValue(formVariables, "AssetType");
    const frequencies = getFieldValue(formVariables, "Frequency");
    const isInhouse = getFieldValue(formVariables, "TaskType");

    // Parse frequencies if it's a string
    let frequenciesArray = [];
    if (frequencies) {
      if (typeof frequencies === "string") {
        try {
          frequenciesArray = JSON.parse(frequencies);
        } catch {
          // If not JSON, try to split by comma
          frequenciesArray = frequencies
            .split(",")
            .map((f: string) => f.trim());
        }
      } else if (Array.isArray(frequencies)) {
        frequenciesArray = frequencies;
      }
    }

    // Convert isInhouse to boolean if it's a string
    let isInhouseBool = false;
    if (isInhouse !== null && isInhouse !== undefined) {
      if (typeof isInhouse === "string") {
        isInhouseBool =
          isInhouse.toLowerCase() === "true" ||
          isInhouse === "1" ||
          isInhouse === "InHouse";
      } else {
        isInhouseBool = Boolean(isInhouse);
      }
    }

    const response = await getTaskListByTicketId({
      SiteId: siteId,
      AssetType: assetType || TicketDetailsData.assetType || "",
      textQuery: "",

      frequencies:
        frequenciesArray.length > 0
          ? frequenciesArray?.join("/")?.split("/")?.join(",")
          : TicketDetailsData?.frequency?.split("/").join(",") || "",
      isInHouse:
        isInhouseBool ||
        TicketDetailsData?.plannedMaintenanceTaskType === "InHouse" ||
        false,
    });

    try {
      // if (response.status === 200) {
      setTaskListData(response.data);
      handleOpenTaskListModal();
      // }
    } catch (error) {
      showToast("No tasks found", "error");
    }
  };

  return {
    isOpenTaskListModal,
    handleOpenTaskListModal,
    handleCloseTaskListModal,
    taskListData,
    getTaskList,
  };
};

export default TaskListDrawerHandler;
