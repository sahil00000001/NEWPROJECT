import { useEffect, useState } from "react";
import { GetLogs, PublishLogs } from "../providers/TicketsProvider";
import { LogDataItem } from "../model/TicketsInterface";
import { useDispatch, useSelector } from "react-redux";
import { setRefreshLog } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
import { useTranslation } from "react-i18next";

const logsHandler = ({ FieldName, query, id, initialFormData }: any) => {
  const { t } = useTranslation(["AllTickets", "common"]);
  const [LogData, setLogData] = useState<LogDataItem[]>();
  const refreshLog = useSelector(
    (store: any) => store.TicketsState?.RefreshLog
  );
  const dispatch = useDispatch();

  const PublishLogsApi = (logId: string | number, checked: boolean) => {
    const payload = {
      id: logId,
      isNotified: checked,
    };
    PublishLogs(payload)
      .then((_res) => {
        dispatch(setRefreshLog(true));
        showToast(
          t("Logspublishedsuccessfully", { ns: ["AllTickets"] }),
          SUCCESS
        );
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const onCheckboxChange = (checked: boolean, logId: string | number) => {
    console.log(checked, logId);
    // Update the LogData state to reflect the checkbox change
    setLogData((prevData) => {
      if (!prevData) return prevData;
      return prevData.map((log: any) =>
        log.id === logId || String(log.id) === String(logId)
          ? { ...log, published: checked }
          : log
      );
    });
    PublishLogsApi(logId, checked);
  };

  const getLogs = () => {
    const payload = {
      ID: id,
      FieldName: FieldName,
      query: query,
    };

    GetLogs(payload)
      .then((res) => {
        // Get all tasks from resolved and pending tasks
        const allTasks = [
          ...(initialFormData?.pendingTask?.workFlowTasks || []),
          initialFormData?.pendingTask,
          ...(initialFormData?.resolvedTask?.workFlowTasks || []),
          initialFormData?.resolvedTask,
        ].filter(Boolean);
        const currentTask = allTasks.find((task: any) => task?.taskId === id);
        const currentTaskName = currentTask?.taskName || "-";

        const enrichedData = res?.data
          .map((log: any) => {
            let taskName = "-";
            //  NEW: Use current task name for task-specific view
            if (FieldName === "taskId" && currentTaskName !== "-") {
              taskName = currentTaskName;
            } else if (log.taskId && log.taskId !== 0) {
              const matchingTask = allTasks.find(
                (task: any) => task?.taskId === log.taskId
              );
              taskName = matchingTask?.taskName || log.taskName || "-";
            } else if (log.taskName) {
              taskName = log.taskName;
            }

            return {
              ...log,
              taskName: taskName,
              published: log.isNotified || false,
            };
          })
          .sort((a: any, b: any) => {
            return (
              new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime()
            );
          });

        setLogData(enrichedData);
        dispatch(setRefreshLog(false));
      })
      .catch((err) => {
        console.log(err);
      });
  };

  useEffect(() => {
    getLogs();
  }, [initialFormData]);

  useEffect(() => {
    if (refreshLog) {
      getLogs();
    }
  }, [refreshLog]);

  return { getLogs, LogData, onCheckboxChange };
};

export default logsHandler;
