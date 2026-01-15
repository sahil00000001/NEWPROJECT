import { useState } from "react";
import { showToast } from "../../../components/toast/Toast";
import { formatDownloadFilePath } from "../providers/TicketsProvider";
import { t } from "i18next";

const ContentViewerHandler = ({ onChange }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const getRelativePath = (fullPath: string) => {
    const uploadsIndex = fullPath.indexOf("/Uploads/");
    return uploadsIndex !== -1 ? fullPath.substring(uploadsIndex) : fullPath;
  };
  // Function to open modal with HTML content
  const handleView = () => {
    setIsModalOpen(true);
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

  // The component doesn't actually modify the content, but we need to provide
  // an interface that matches other form fields
  const handleContentChange = (newValue: string) => {
    onChange(newValue);
  };

  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      setIsGeneratingPdf(true);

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
      setIsGeneratingPdf(false);
      showToast(t("Filedownloaded", {ns:["AllTickets"]}), "success");
    } catch (error) {
      setIsGeneratingPdf(false);
      console.error("Error downloading file:", error);
      showToast(t("FailedDownload", {ns:["AllTickets"]}), "error");
    }
  };

  return {
    isModalOpen,
    isGeneratingPdf,
    setIsModalOpen,
    handleDownload,
    getRelativePath,
    handleView,
    handleContentChange,
  };
};

export default ContentViewerHandler;
