import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import ClientTableHandler from "../../../components/table/components/clientTable/handler/ClientTableHandler";

// Import necessary testing utilities and libraries
describe("ClientTableHandler - Initialization", () => {
  // Test case to verify the initial state of column states and filtered columns
  it("should initialize column states and filtered columns based on initial tableInfo", () => {
    // Mock data representing the initial state of the table
    const tableInfoMock = {
      columnVisibilityModel: { column1: true, column2: false },
      columns: [
        { field: "column1", headerName: "Column 1" },
        { field: "column2", headerName: "Column 2" },
        { field: "actions", headerName: "Actions" },
      ],
    };
    // Render the hook with the mock data
    const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

    // Assert that the initial column states match the mock data
    expect(result.current.columnStates).toEqual(
      tableInfoMock.columnVisibilityModel
    );

    // Assert that the filtered column options exclude the "actions" column
    expect(result.current.filteredColumnOptions).toEqual([
      { field: "column1", headerName: "Column 1" },
      { field: "column2", headerName: "Column 2" },
    ]);
  });

  // Test case to verify that the state updates when the columnVisibilityModel changes
  it("should update states when child components change columnVisibilityModel", () => {
    // Initial mock data for the table
    const initialMock = {
      columnVisibilityModel: { column1: true, column2: false },
      columns: [
        { field: "column1", headerName: "Column 1" },
        { field: "column2", headerName: "Column 2" },
      ],
    };

    // Updated mock data for the table
    const updatedMock = {
      columnVisibilityModel: { column1: false, column2: true },
      columns: [
        { field: "column1", headerName: "Column 1" },
        { field: "column2", headerName: "Column 2" },
        { field: "actions", headerName: "Actions" },
      ],
    };

    // Render the hook with the initial mock data
    const { result, rerender } = renderHook(
      (props) => ClientTableHandler(props),
      { initialProps: initialMock }
    );

    // Assert the initial column states
    expect(result.current.columnStates).toEqual(
      initialMock.columnVisibilityModel
    );

    // Rerender the hook with updated mock data
    rerender(updatedMock);

    // Assert that the column states have been updated correctly
    expect(result.current.columnStates).toEqual(
      updatedMock.columnVisibilityModel
    );
  });

  // Test case to verify that the updateColumns callback is called when handleColumnSave is triggered
  it("should call updateColumns callback when handleColumnSave is triggered", () => {
    // Mock function to simulate the updateColumns callback
    const updateColumnsMock = vi.fn();

    // Mock data for the table including the manageColumn object with the updateColumns function
    const tableInfoMock = {
      columnVisibilityModel: { column1: true },
      columns: [{ field: "column1", headerName: "Column 1" }],
      manageColumn: {
        updateColumns: updateColumnsMock,
      },
    };

    // Render the hook with the mock data
    const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

    // Simulate the action of saving the column state
    result.current.handleColumnSave();

    // Validate that the updateColumnsMock function was called with the correct argument
    expect(updateColumnsMock).toHaveBeenCalledWith({ column1: true });
    // Validate that the updateColumnsMock function was called exactly once
    expect(updateColumnsMock).toHaveBeenCalledTimes(1);
  });
});

describe("ClientTableHandler - Filtering Columns", () => {
  it("should filter columns based on searchColumnQuery", () => {
    // Step 1: Mock tableInfo with columns that include `actions` and other fields.
    const tableInfoMock = {
      columnVisibilityModel: { column1: true, column2: false },
      columns: [
        { field: "column1", headerName: "Column 1" },
        { field: "column2", headerName: "Column 2" },
        { field: "actions", headerName: "Actions" },
        { field: "extraColumn", headerName: "Extra Column" },
      ],
    };

    // Step 2: Render the hook with the mocked tableInfo.
    const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

    // Initial state check: filteredColumnOptions should include all non-"actions" columns.
    expect(result.current.filteredColumnOptions).toEqual([
      { field: "column1", headerName: "Column 1" },
      { field: "column2", headerName: "Column 2" },
      { field: "extraColumn", headerName: "Extra Column" },
    ]);

    // Step 3: Act - Simulate setting a search query to filter columns.
    act(() => {
      result.current.setSearchColumnQuery("column 2"); // Searching for "Column 2"
    });

    // Step 4: Assert - Verify filteredColumnOptions updates correctly.
    expect(result.current.filteredColumnOptions).toEqual([
      { field: "column2", headerName: "Column 2" },
    ]);

    // Step 5: Act - Simulate clearing the search query.
    act(() => {
      result.current.setSearchColumnQuery(""); // Clearing the search
    });

    // Step 6: Assert - Verify filteredColumnOptions restores all non-"actions" columns.
    expect(result.current.filteredColumnOptions).toEqual([
      { field: "column1", headerName: "Column 1" },
      { field: "column2", headerName: "Column 2" },
      { field: "extraColumn", headerName: "Extra Column" },
    ]);

    // Step 7: Act - Simulate a query with no matching columns.
    act(() => {
      result.current.setSearchColumnQuery("no-match"); // Searching for a term with no match
    });

    // Step 8: Assert - filteredColumnOptions should be empty.
    expect(result.current.filteredColumnOptions).toEqual([]);
  });
});

// describe("ClientTableHandler - Data Filtering (searchValue)", () => {
//   it("should filter data based on searchValue", () => {
//     // Mock tableInfo with a dataset.
//     const tableInfoMock = {
//       columnVisibilityModel: { column1: true },
//       columns: [{ field: "column1", headerName: "Column 1" }],
//       data: [
//         { column1: "Apple" },
//         { column1: "Banana" },
//         { column1: "Cherry" },
//         { column1: "Date" },
//       ],
//     };

//     // Render the hook with the mocked tableInfo.
//     const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

//     // Initial state check: searchData should include the entire dataset.
//     expect(result.current.searchData).toEqual([
//       { column1: "Apple" },
//       { column1: "Banana" },
//       { column1: "Cherry" },
//       { column1: "Date" },
//     ]);

//     // Act - Set a search value that matches one item in the dataset.
//     act(() => {
//       result.current.handleChange({ target: { value: "Apple" } } as any); // Searching for "Apple"
//     });

//     // Assert - Verify searchData contains only the matching row.
//     expect(result.current.searchData).toEqual([{ column1: "Apple" }]);

//     // Act - Set a search value that matches multiple items.
//     act(() => {
//       result.current.handleChange({ target: { value: "an" } } as any); // Searching for "an"
//     });

//     // Assert - Verify searchData contains matching rows (Banana, Date).
//     expect(result.current.searchData).toEqual(
//       expect.arrayContaining([
//         { column1: "Banana" },
//         { column1: "Date" },
//       ])
//     );

//     // Act - Set a search value that doesn't match anything.
//     act(() => {
//       result.current.handleChange({ target: { value: "no-match" } } as any); // Searching for no-match
//     });

//     // Assert - Verify searchData is an empty array.
//     expect(result.current.searchData).toEqual([]);

//     // Act - Clear the search value.
//     act(() => {
//       result.current.handleClearSearch(); // Clearing the search
//     });

//     // Assert - Verify searchData restores the full dataset.
//     expect(result.current.searchData).toEqual([
//       { column1: "Apple" },
//       { column1: "Banana" },
//       { column1: "Cherry" },
//       { column1: "Date" },
//     ]);
//   });
// });

describe("ClientTableHandler - Column Toggles", () => {
  it("should toggle column visibility and prevent all columns from being unchecked", () => {
    // Mock tableInfo with column visibility states.
    const tableInfoMock = {
      columnVisibilityModel: { column1: true, column2: true },
      columns: [
        { field: "column1", headerName: "Column 1" },
        { field: "column2", headerName: "Column 2" },
      ],
    };

    // Render the hook with the mocked tableInfo.
    const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

    // Assert initial state for column visibility.
    expect(result.current.columnStates).toEqual({
      column1: true,
      column2: true,
    });

    // Act - Toggle column1 (turn it off).
    act(() => {
      result.current.handleSelectedColumnToggle("column1");
    });

    // Assert column1 is toggled off.
    expect(result.current.columnStates).toEqual({
      column1: false,
      column2: true,
    });

    // Act - Toggle column2 (turn it off).
    act(() => {
      result.current.handleSelectedColumnToggle("column2");
    });

    // Assert column2 remains on because at least one column must be visible.
    expect(result.current.columnStates).toEqual({
      column1: false,
      column2: true, // column2 stays true since column1 is already false.
    });

    // Act - Toggle column1 back on.
    act(() => {
      result.current.handleSelectedColumnToggle("column1");
    });

    // Assert column1 is toggled on.
    expect(result.current.columnStates).toEqual({
      column1: true,
      column2: true,
    });

    // Act - Toggle both columns off sequentially.
    act(() => {
      result.current.handleSelectedColumnToggle("column1");
      result.current.handleSelectedColumnToggle("column2");
    });

    // Assert that at least one column remains visible.
    expect(result.current.columnStates).toEqual({
      column1: true, // The last toggled column remains true to prevent all columns from being off.
      column2: false,
    });
  });
});

// describe("ClientTableHandler - Reset Behavior", () => {
//   it("should reset all relevant states (search, column visibility, pagination)", () => {
//     // Mock tableInfo with initial states, column visibility model, and pagination options.
//     const tableInfoMock = {
//       columnVisibilityModel: { column1: true, column2: false },
//       columns: [
//         { field: "column1", headerName: "Column 1" },
//         { field: "column2", headerName: "Column 2" },
//         { field: "actions", headerName: "Actions" },
//       ],
//       paginationOptions: {
//         setCurrentPage: vi.fn(),
//         setPageSize: vi.fn(),
//       },
//     };
//     // Render the hook with the mocked tableInfo.
//     const { result } = renderHook(() => ClientTableHandler(tableInfoMock));

//     // Act - Simulate a change in search and column visibility.
//     act(() => {
//       result.current.setSearchValue("apple");
//       result.current.setSearchColumnQuery("column1");
//       result.current.handleSelectedColumnToggle("column1");
//     });

//     // Act - Trigger the handleReset function.
//     act(() => {
//       result.current.handleReset();
//     });

//     // Assert that search values are reset.
//     expect(result.current.searchValue).toBe("");
//     expect(result.current.searchColumnQuery).toBe("");

//     // Assert that the column visibility model is reset to the initial state.
//     expect(result.current.columnStates).toEqual(
//       tableInfoMock.columnVisibilityModel
//     );

//     // Assert that pagination options are reset to the first page and page size 10.
//     expect(tableInfoMock.paginationOptions.setCurrentPage).toHaveBeenCalledWith(
//       0
//     );
//     expect(tableInfoMock.paginationOptions.setPageSize).toHaveBeenCalledWith(
//       10
//     );
//   });
// });
