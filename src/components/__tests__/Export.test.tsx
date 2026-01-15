import { describe, beforeEach, vi, expect, it, Mock } from "vitest";
import { ExportFile } from "../export/handler/ExportHandler";
import { ExportToExcel } from "../export/provider/ExcelProvider";
import {
  USERS,
  SITES,
  ROLES,
  DASHBOARD,
} from "../export/constants/ExportConstants";

// Mock the ExcelProvider
vi.mock("../export/provider/ExcelProvider", () => ({
  ExportToExcel: vi.fn(),
}));

describe("ExportHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.URL.createObjectURL = vi.fn();
    global.URL.revokeObjectURL = vi.fn();
    document.createElement = vi.fn().mockReturnValue({
      click: vi.fn(),
      download: "",
      href: "",
    });
  });

  it("should export file with correct payload for non-special cases", async () => {
    const mockResponse = {
      data: new Blob(),
      headers: {
        "content-disposition": "attachment; filename=test.xlsx",
      },
    };
    (ExportToExcel as Mock).mockResolvedValue(mockResponse);

    await ExportFile("query", "workflow", "/api/export", "testSite");

    expect(ExportToExcel).toHaveBeenCalledWith(
      {
        searchQuery: "query",
        reportType: "workflow",
        siteName: "testSite",
      },
      "/api/export"
    );
  });

  it("should export file without siteName for special cases", async () => {
    const mockResponse = {
      data: new Blob(),
      headers: {
        "content-disposition": "attachment; filename=test.xlsx",
      },
    };
    (ExportToExcel as Mock).mockResolvedValue(mockResponse);

    const specialCases = [SITES, USERS, ROLES, DASHBOARD];

    for (const specialCase of specialCases) {
      await ExportFile("query", specialCase, "/api/export", "testSite");

      expect(ExportToExcel).toHaveBeenCalledWith(
        {
          searchQuery: "query",
          reportType: specialCase,
        },
        "/api/export"
      );
    }
  });

  it("should handle error during export", async () => {
    const consoleSpy = vi.spyOn(console, "error");
    (ExportToExcel as Mock).mockRejectedValue(new Error("Export failed"));

    await ExportFile("query", "workflow", "/api/export", "testSite");

    expect(consoleSpy).toHaveBeenCalledWith(
      "Error downloading file:",
      expect.any(Error)
    );
  });

  it("should use filename from content-disposition if available", async () => {
    const mockResponse = {
      data: new Blob(),
      headers: {
        "content-disposition": "attachment; filename*=UTF-8''custom-name.xlsx",
      },
    };
    (ExportToExcel as Mock).mockResolvedValue(mockResponse);

    const mockLink = {
      click: vi.fn(),
      download: "",
      href: "",
    } as unknown as HTMLAnchorElement;

    vi.spyOn(document, "createElement").mockImplementation((tagName) => {
      if (tagName === "a") {
        return mockLink;
      }
      return document.createElement(tagName);
    });

    await ExportFile("query", "workflow", "/api/export", "testSite");

    expect(mockLink.download).toBe("custom-name.xlsx");
  });
});
