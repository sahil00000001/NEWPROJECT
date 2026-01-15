import { useEffect, useState } from "react";
import {
  DeleteTaskAttachments,
  GetTicketAttachments,
  formatDownloadFilePath,
} from "../providers/TicketsProvider";
import { useDispatch, useSelector } from "react-redux";
import {
  setRefreshAttachment,
  setTaskAttachstate,
} from "../redux/TicketsRedux";
import { SUCCESS } from "../constants/TicketsConstants";
import { showToast } from "../../../components/toast/Toast";
import { t } from "i18next";

const TaskAttachmentHandler = ({ ticketId, field }: any) => {
  const [taskAttach, setTaskAttach] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [imageFiles, setImageFiles] = useState<
    Array<{ url: string; name: string }>
  >([]);
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [imageScale, setImageScale] = useState(1);
  const [imageRotation, setImageRotation] = useState(0);
  const [selectedDocumentUrl, setSelectedDocumentUrl] = useState("");
  const [currentFileType, setCurrentFileType] = useState<
    "image" | "document" | "PDF" | null
  >(null);

  const [downloadingFiles, setDownloadingFiles] = useState<{
    [key: string]: boolean;
  }>({});
  const refreshAttachment = useSelector(
    (store: any) => store.TicketsState?.RefreshAttachment
  );
  const dispatch = useDispatch();

  const getRelativePath = (fullPath: string) => {
    const uploadsIndex = fullPath.indexOf("/Uploads/");
    return uploadsIndex !== -1 ? fullPath.substring(uploadsIndex) : fullPath;
  };

  // Helper function to check if file is an image
  const isImageFile = (fileName: string) => {
    const imageExtensions = [
      ".jpg",
      ".jpeg",
      ".png",
      ".gif",
      ".bmp",
      ".webp",
      ".svg",
      ".tiff",
      ".ico",
    ];
    const extension = fileName
      .toLowerCase()
      .substring(fileName.lastIndexOf("."));
    return imageExtensions.includes(extension);
  };

  // Helper function to check if file is a document
  const isDocumentFile = (fileName: string) => {
    const documentExtensions = [
      ".docx",
      ".doc",
      ".pdf",
      ".pptx",
      ".ppt",
      ".xlsx",
      ".xls",
      ".txt",
    ];
    const extension = fileName
      .toLowerCase()
      .substring(fileName.lastIndexOf("."));
    return documentExtensions.includes(extension);
  };

  // Helper function to check if file is specifically a PDF
  const isPdfFile = (fileName: string) => {
    const extension = fileName
      .toLowerCase()
      .substring(fileName.lastIndexOf("."));
    return extension === ".pdf";
  };

  // Function to open image viewer
  const openImageViewer = (filePath: string, _fileName: string) => {
    const imageUrl = formatDownloadFilePath(filePath);

    // Filter all image files from attachments
    const allImageFiles = taskAttach
      .filter((file: any) => isImageFile(file.fileName))
      .map((file: any) => ({
        url: formatDownloadFilePath(file.filePath),
        name: file.fileName,
      }));

    setImageFiles(allImageFiles);
    setSelectedImageUrl(imageUrl);
    setImageScale(1);
    setImageRotation(0);
    setCurrentFileType("image");
    setIsModalOpen(true);
  };

  // Function to open document viewer
  const openDocumentViewer = (filePath: string, _fileName: string) => {
    const documentUrl = formatDownloadFilePath(filePath);
    setSelectedDocumentUrl(documentUrl);
    setCurrentFileType("document");
    setIsModalOpen(true);
  };

  // Function To view PDF
  const OpenPDFviewer = (filePath: string) => {
    const documentUrl = formatDownloadFilePath(filePath);

    setSelectedDocumentUrl(documentUrl);
    setCurrentFileType("PDF");
    setIsModalOpen(true);
  };

  useEffect(() => {
    GetTicketAttachList();
  }, [ticketId]);

  useEffect(() => {
    if (refreshAttachment) {
      GetTicketAttachList();
    }
  }, [refreshAttachment]);

  const GetTicketAttachList = () => {
    GetTicketAttachments({ id: ticketId, field: field }).then((res: any) => {
      setTaskAttach(res?.data);

      dispatch(setTaskAttachstate(res?.data));
      dispatch(setRefreshAttachment(false));
    });
  };

  const handleRemoveFile = (id: number) => {
    DeleteTaskAttachments(id).then((res: any) => {
      if (res?.data) {
        GetTicketAttachList();
        showToast(t("AttachmentDeleted", { ns: ["AllTickets"] }), SUCCESS);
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

      showToast(t("Filedownloaded", { ns: ["AllTickets"] }), "success");
    } catch (error) {
      showToast(t("FailedDownload", { ns: ["AllTickets"] }), "error");
    } finally {
      setDownloadingFiles((prev) => ({ ...prev, [fileId]: false }));
    }
  };

  return {
    taskAttach,
    isModalOpen,
    setIsModalOpen,
    handleRemoveFile,
    handleDownload,
    downloadingFiles,
    getRelativePath,
    imageFiles,
    selectedImageUrl,
    setSelectedImageUrl,
    imageScale,
    setImageScale,
    imageRotation,
    isPdfFile,
    setImageRotation,
    openImageViewer,
    isImageFile,
    OpenPDFviewer,
    openDocumentViewer,
    isDocumentFile,
    selectedDocumentUrl,
    currentFileType,
  };
};

export default TaskAttachmentHandler;
