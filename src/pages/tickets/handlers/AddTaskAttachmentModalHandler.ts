import { useEffect, useState } from "react";
import { FileData } from "../model/TicketsInterface";
import { AddTaskAttachments } from "../providers/TicketsProvider";
import { useDispatch } from "react-redux";
import { setRefreshAttachment } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
// import { t } from "i18next";

const AddTaskAttachmentsModalHandler = ({ handleClose }: any) => {
  const [selectedFiles, setSelectedFiles] = useState<FileData[]>([]);

  const dispatch = useDispatch();

  useEffect(() => {
    setSelectedFiles([]);
  }, [handleClose]);

  const handleFileSelected = (files: FileData[]) => {
    setSelectedFiles(files);
  };

  const handleTaskAttachment = async (files: FileData[], taskId: number) => {
    if (files.length === 0) {
      showToast("Please select at least one file to upload", "error");
      return;
    }

    try {
      // Upload files one by one or in batch depending on your API
      const uploadPromises = files.map((file) => {
        const payload: any = new FormData();
        payload.append("WorkFlowTaskId", taskId.toString());
        payload.append("Files", file.file);
        return AddTaskAttachments(payload);
      });

      const results = await Promise.all(uploadPromises);

      // Check if all uploads were successful
      const allSuccessful = results.every((res) => res);

      if (allSuccessful) {
        dispatch(setRefreshAttachment(true));
        showToast(`${files.length} file(s) uploaded successfully`, SUCCESS);
        handleClose();
      } else {
        showToast("Some files failed to upload. Please try again.", "error");
      }
    } catch (error) {
      console.error("Upload error:", error);
      showToast("Upload failed. Please try again.", "error");
    }
  };

  return {
    selectedFiles,
    setSelectedFiles,
    handleFileSelected,
    handleTaskAttachment,
  };
};

export default AddTaskAttachmentsModalHandler;
