import { useEffect, useState } from "react";
import {
  DeleteTaskAttachments,
  GetTaskAttachments,
  formatDownloadFilePath,
} from "../providers/TicketsProvider";
import { useDispatch, useSelector } from "react-redux";
import {
  setRefreshAttachment,
  setTaskAttachstate,
} from "../redux/TicketsRedux";
import { SUCCESS } from "../constants/TicketsConstants";
import { showToast } from "../../../components/toast/Toast";

const TaskAttachmentHandler = ({ taskId }: any) => {
  const [taskAttach, setTaskAttach] = useState([]);
  const [downloadingFiles, setDownloadingFiles] = useState<{
    [key: string]: boolean;
  }>({});
  const refreshAttachment = useSelector(
    (store: any) => store.TicketsState?.RefreshAttachment
  );
  const dispatch = useDispatch();

  useEffect(() => {
    GetTaskAttachList();
  }, [taskId]);

  useEffect(() => {
    if (refreshAttachment) {
      GetTaskAttachList();
    }
  }, [refreshAttachment]);

  const GetTaskAttachList = () => {
    GetTaskAttachments(taskId).then((res: any) => {
      setTaskAttach(res?.data);

      dispatch(setTaskAttachstate(res?.data));
      dispatch(setRefreshAttachment(false));
    });
  };

  const handleRemoveFile = (id: number) => {
    DeleteTaskAttachments(id).then((res: any) => {
      if (res?.data) {
        GetTaskAttachList();
        showToast("Attachment Deleted Successfully", SUCCESS);
      }
    });
  };

  const cleanFileName = (fileName: string) => {
    const lastDotIndex = fileName.lastIndexOf(".");
    const extension = lastDotIndex !== -1 ? fileName.slice(lastDotIndex) : "";
    const nameWithoutExtension =
      lastDotIndex !== -1 ? fileName.slice(0, lastDotIndex) : fileName;

    const cleanedName = nameWithoutExtension
      .replace(/[0-9_]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return cleanedName + extension;
  };

  const handleDownload = async (
    filePath: string,
    fileName: string,
    fileId: string
  ) => {
    try {
      setDownloadingFiles((prev) => ({ ...prev, [fileId]: true }));

      const formattedUrl = formatDownloadFilePath(filePath);
      const response = await fetch(formattedUrl);

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Downloaded file is empty");
      }

      const cleanedFileName = cleanFileName(fileName);
      const finalFileName = cleanedFileName || fileName;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = finalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);

      showToast("File downloaded successfully", "success");
    } catch (error) {
      console.error("Error downloading file:", error);
      showToast("Failed to download file", "error");
    } finally {
      setDownloadingFiles((prev) => ({ ...prev, [fileId]: false }));
    }
  };

  return { taskAttach, handleRemoveFile, handleDownload, downloadingFiles };
};

export default TaskAttachmentHandler;
