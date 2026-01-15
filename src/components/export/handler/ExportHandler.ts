import { DASHBOARD, ROLES, SITES, USERS } from "../constants/ExportConstants";
import { IExportData } from "../model/ExportInterfaces";
import { ExportToExcel } from "../provider/ExcelProvider";
import { ISiteExportPayload } from "../model/ExportInterfaces";
import { showToast } from "../../../components/toast/Toast";
import { ERROR } from "../../../core/constants/AppConstants"; 
import i18next from "../../../../src/core/i18n/i18n";
export const ExportFile = async (
  exportEndpoint: string,
  filename: string,
  exportPayload?: any,
  searchQuery?: string,
  siteName?: string,
  viewType?: "Rolling52Weeks" | "CalendarYear", 
) => {

  try {
    let payload;
    if (exportPayload) {
      payload = {...exportPayload };
      if (viewType) payload.viewType = viewType;
    } else {
      const newPayload: IExportData & Partial<ISiteExportPayload> = {
        searchQuery: searchQuery ?? "",
        reportType: filename,
        siteName: siteName ?? "",
      };
      if (viewType) {
        newPayload.viewType = viewType;
      }
      if (filename !== SITES && filename !== USERS && filename !== ROLES && filename !== DASHBOARD) {
        newPayload.siteName = siteName;
      }
      payload = newPayload;
    }

    const response = await ExportToExcel(payload, exportEndpoint);

    if (response.status === 204) {
      showToast(i18next.t("noRecordsFound", { ns: "roles" }), ERROR);
      return;
    }
    
    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const contentDisposition = response.headers["content-disposition"];
    
    if (contentDisposition) {
      const match = contentDisposition.match(/filename\*?=(UTF-8'')?([^;]+)/);
      if (match) {
        filename = decodeURIComponent(match[2]);
      }
    }
    
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("purpose", "export");
    link.href = url;
    link.download = `${filename}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error("Error downloading file:", error);
    // You might want to show a toast/notification here
  }
};
