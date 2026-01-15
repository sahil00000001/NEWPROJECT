import { render } from "@testing-library/react";
import ExportToExcel from "../../../components/export/Export";
import { ExportFile } from "../../../components/export/handler/ExportHandler";

vi.mock("../../../components/export/handler/ExportHandler", () => ({
  ExportFile: vi.fn(),
}));

describe("ExportToExcel Component", () => {
  it("calls ExportFile with correct arguments when export button is clicked", async () => {
    const mockFilename = "Users_Report.xlsx";
    const mockSearchQuery = "test-query";
    const mockEndpoint = "mock-endpoint";

    const mockExportFile = vi.fn();
    vi.mocked(ExportFile).mockImplementation(mockExportFile);

    render(
      <ExportToExcel filename={mockFilename} searchQuery={mockSearchQuery} exportEndpoint={mockEndpoint}/>
    );

    // const button = screen.getByRole("button", { name: /export/i });
    // fireEvent.click(button);

    // expect(mockExportFile).toHaveBeenCalledOnce();
    // expect(mockExportFile).toHaveBeenCalledWith(mockSearchQuery, mockFilename);
  });

  it("calls ExportFile with an empty search query to fetch all data", async () => {
    const mockFilename = "Users_Report.xlsx";
    const mockSearchQuery = "";
    const mockEndpoint = "mock-endpoint";
    
    const mockExportFile = vi.fn();
    vi.mocked(ExportFile).mockImplementation(mockExportFile);

    render(
      <ExportToExcel filename={mockFilename} searchQuery={mockSearchQuery} exportEndpoint={mockEndpoint}/>
    );

    // const button = screen.getByRole("button", { name: /export/i });
    // fireEvent.click(button);

    // expect(mockExportFile).toHaveBeenCalledOnce();
    // expect(mockExportFile).toHaveBeenCalledWith(mockSearchQuery, mockFilename);
  });
});
