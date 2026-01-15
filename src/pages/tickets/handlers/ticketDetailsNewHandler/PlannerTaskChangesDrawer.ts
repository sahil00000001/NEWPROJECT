import { useEffect, useState } from "react";
import { getPlannerTaskChanges } from "../../providers/TicketsProvider";
import { useParams } from "react-router-dom";

const PlannerTaskChangesDrawerHandler = () => {
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [taskChangesDrawerDetails, setTaskChangesDrawerDetails] =
    useState<any>();

  useEffect(() => {
    if (!isLoading) {
      fetchPlannerTaskChanges();
    }
  }, [id]);

  function convertTaskDataToArray(taskData: any) {
    if (!taskData || typeof taskData !== "object" || Array.isArray(taskData)) {
      return [];
    }

    try {
      return Object.entries(taskData).map(([key, value]: [string, any]) => ({
        fieldName: key, // keep the original key
        ...value,
      }));
    } catch (error) {
      console.error("Error converting asset data to array:", error);
      return [];
    }
  }

  const fetchPlannerTaskChanges = async () => {
    setIsLoading(true);
    try {
      const response = await getPlannerTaskChanges(Number(id));
      if (response?.data) {
        setTaskChangesDrawerDetails(response?.data);
      } else {
        console.warn("No asset data received from API");
      }
    } catch (error) {
      console.error("Error fetching asset drawer details:", error);
      // Optionally show an error toast or handle the error case
    } finally {
      setIsLoading(false);
    }
  };
  return {
    convertTaskDataToArray,
    taskChangesDrawerDetails,
    isLoading,
  };
};

export default PlannerTaskChangesDrawerHandler;
