import { useState } from "react";
import { useDispatch } from "react-redux";
import { setRefreshLog } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
import { AddLogs } from "../providers/TicketsProvider";

const AddLogsModalHandler = ({ cardDatamain, handleClose }: any) => {
    const [formData, setFormData] = useState({
        details: "",
        isNotified: false,
    });
    const dispatch = useDispatch();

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
                    setFormData({ details: "", isNotified: false });
                    handleClose();
                    showToast("Log Added Successfully", SUCCESS);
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
        })
    }

    return { formData, handleSubmit, handleChange, handleLogClose };

};

export default AddLogsModalHandler;