export interface IExportData {
  searchQuery: string;
  reportType: string;
  siteName?: string;
}

export interface ISiteExportPayload {
  siteId: number;
  viewType: "Rolling52Weeks" | "CalendarYear";
}