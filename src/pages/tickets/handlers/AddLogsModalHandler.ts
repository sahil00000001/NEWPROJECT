import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setRefreshLog } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
import { AddLogs, PublishToNotification } from "../providers/TicketsProvider";
import { t } from "i18next";

const AddLogsModalHandler = ({ cardDatamain, handleClose }: any) => {
  const [formData, setFormData] = useState({
    details: "",
    isNotified: false,
  });
  const [informType, setInformType] = useState<string>("");
  const dispatch = useDispatch();
  const PendingTask = useSelector(
    (state: any) =>
      state.TicketsState.FormData?.pendingTask?.workFlowFormVariables
  );

  useEffect(() => {
    if (PendingTask && Array.isArray(PendingTask)) {
      const informTypeObject = PendingTask.find(
        (item: any) => item.formVariableName === "InformType"
      );

      if (informTypeObject && informTypeObject.formConfig) {
        try {
          const formConfig = JSON.parse(informTypeObject.formConfig);
          if (formConfig.defaultValue) {
            setInformType(formConfig.defaultValue);
          }
        } catch (error) {
          console.error("Error parsing formConfig:", error);
        }
      }
    }
  }, [PendingTask]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const target = e.target as HTMLInputElement;
    if (target.type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [target.name]: target.checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [target.name]: target.value,
      }));
    }
  };

  const addLogs = () => {
    const payload = {
      id: 0,
      taskId: cardDatamain.pendingTask.taskId,
      detail: formData.details,
      isNotified: formData.isNotified,
    };
    AddLogs(payload)
      .then((response: any) => {
        if (response) {
          dispatch(setRefreshLog(true));
          if (formData.isNotified) {
            PublishToNotification({
              ticketID: cardDatamain.pendingTask.ticketId,
              process: "Incident",
              informType: informType,
              // ApiCall: true,
            }, true).then((_response: any) => {
              // showToast(
              //   t("NotificationPublished", { ns: ["AllTickets"] }),
              //   SUCCESS
              // );
            });
          }
          setFormData({ details: "", isNotified: false });
          handleClose();
          showToast(t("LogAdded", { ns: ["AllTickets"] }), SUCCESS);
        }
      })
      .catch((error: any) => {
        console.error("Error adding logs:", error);
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.details.trim()) return;
    addLogs();
  };

  const handleLogClose = () => {
    setFormData({
      details: "",
      isNotified: false,
    });
  };

  return { formData, handleSubmit, handleChange, handleLogClose, informType };
};

export default AddLogsModalHandler;
