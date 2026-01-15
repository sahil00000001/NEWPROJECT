import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AxiosResponse } from "axios";
import { MaintenanceComplianceList } from "../../../../../products/globalSite/home/providers/HomeProviders";
import MaintenanceComplianceHandler from "../../../../../products/globalSite/home/handlers/widgets/MaintenanceComplianceHandler";

const mockSelector = vi.fn();

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

vi.mock("react-redux", () => ({
  useSelector: (selector: any) => mockSelector(selector),
}));

vi.mock("../../../../../products/globalSite/home/providers/HomeProviders", () => ({
  MaintenanceComplianceList: vi.fn(),
}));

describe("MaintenanceComplianceHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelector.mockReturnValue("DEFAULT_SITE");
  });

  describe("Data Fetching", () => {
    const mockMaintenanceData = [
      {
        siteName: "Site1",
        year: 2024,
        month: 1,
        complianceValue: 85.5,
      },
      {
        siteName: "Site2",
        year: 2024,
        month: 1,
        complianceValue: 92.3,
      },
    ];

    it("should fetch and process maintenance compliance data successfully", async () => {
      const mockResponse: AxiosResponse = {
        data: mockMaintenanceData,
        status: 200,
        statusText: "OK",
        headers: {},
        config: {} as any,
      };

      vi.mocked(MaintenanceComplianceList).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => MaintenanceComplianceHandler());

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      expect(result.current.tableData).toHaveLength(2);
      expect(result.current.noData).toBe(false);
      expect(result.current.widgetLoader).toBe(false);
      expect(result.current.headerName).toBe("Maintenance Compliance");
    });

    it("should handle empty response data", async () => {
      const mockEmptyResponse: AxiosResponse = {
        data: null,
        status: 200,
        statusText: "OK",
        headers: {},
        config: {} as any,
      };

      vi.mocked(MaintenanceComplianceList).mockResolvedValue(mockEmptyResponse);

      const { result } = renderHook(() => MaintenanceComplianceHandler());

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      expect(result.current.tableData).toEqual([]);
      expect(result.current.noData).toBe(true);
      expect(result.current.widgetLoader).toBe(false);
    });
  });

  describe("Chart Generation", () => {
    const mockData = [
      {
        siteName: "Site1",
        year: 2024,
        month: 1,
        complianceValue: 85.5,
      },
      {
        siteName: "Site1",
        year: 2024,
        month: 2,
        complianceValue: 88.2,
      },
    ];

    it("should generate correct chart options from data", async () => {
      const mockResponse: AxiosResponse = {
        data: mockData,
        status: 200,
        statusText: "OK",
        headers: {},
        config: {} as any,
      };

      vi.mocked(MaintenanceComplianceList).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => MaintenanceComplianceHandler());

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      expect(result.current.chartOption).toMatchObject({
        legend: expect.any(Object),
        grid: expect.any(Object),
        xAxis: expect.any(Object),
        yAxis: expect.any(Object),
        series: expect.any(Array),
      });

      expect(result.current.chartOption.series).toHaveLength(2);
      expect(result.current.chartOption.series[0].name).toBe("Background");
      expect(result.current.chartOption.series[1].name).toBe("Site1");
    });
  });

  describe("Table Configuration", () => {
    it("should have correct table info configuration", () => {
      const { result } = renderHook(() => MaintenanceComplianceHandler());

      expect(result.current.tableInfo).toMatchObject({
        pagination: true,
        paginationOptions: {
          size: [10, 20, 50, 100],
          currentPage: 0,
          pageSize: 5,
        },
        checkBox: false,
        actions: false,
        search: true,
        filters: true,
        sort: true,
      });

      expect(result.current.tableInfo.columns).toEqual([
        {
          field: "siteName",
          headerName: "Site Name",
          sortable: true,
          flex: 1,
        },
        {
          field: "year",
          headerName: "Year",
          sortable: true,
          flex: 1,
        },
        {
          field: "month",
          headerName: "Month",
          sortable: true,
          flex: 1,
          valueFormatter: expect.any(Function),
        },
        {
          field: "complianceValue",
          headerName: "Compliance Value",
          sortable: true,
          flex: 1,
          valueFormatter: expect.any(Function),
        },
      ]);
    });
  });
});