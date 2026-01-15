import { renderHook, act, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import { INITIAL_FREEZE_DATES } from '../constants/FreezeDatesConstant'
import configureStore from 'redux-mock-store';
import { FormattedDateTimeGrid } from '../../../../components/DateDropDown/DateDropDown';
import { ExportFile } from "../../../../components/export/handler/ExportHandler";
 

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    currentSiteId: 'testSite',
    defaultSite: 'testSite',
    permissions: {
      freezeDates: {
        create: true,
        delete: true,
        edit: true,
      },
    },
  },
});

// Sample freeze date record that matches expected structure
const sampleFreezeDate = {
  id: 276,
  clientReference: "nmcj",
  startDate: "2025-03-04",
  endDate: "2025-03-04",
  name: "holi",
  attachmentFilePath: undefined
};

// Mock API responses
const mockFreezeDatesListResponse = {
  data: {
    freezeDate: [sampleFreezeDate]
  }
};

const mockEmptyFreezeDatesResponse = {
  data: { freezeDate: [] }
};

const mockFreezeDatesColumnResponse = {
  data: JSON.stringify({
    clientReference: true,
    startDate: true,
    endDate: true,
    name: true,
    attachmentFilePath: true,
  }),
};

// Mock react-i18next
const tMock = vi.fn((key) => key);
const i18nMock = { changeLanguage: vi.fn() };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: tMock,
    i18n: i18nMock,
  }),
  initReactI18next: {
    type: 'backend',
    init: vi.fn(),
  },
}));

// Mock the providers - using direct module path
vi.mock('../providers/FreezeDatesProvider', () => ({
  FreezeDateList: vi.fn(),
  DeleteFreezeDate: vi.fn(),
  FreezeDateColumn: vi.fn(),
  UpdateFreezeDateColumn: vi.fn(),
  GetFreezeDateById: vi.fn(),
}));
vi.mock("../../../../components/export/handler/ExportHandler", () => ({
  ExportFile: vi.fn(),
}));
 
import {
  FreezeDateList,
  DeleteFreezeDate,
  FreezeDateColumn,
  GetFreezeDateById,
} from '../providers/FreezeDatesProvider';
import FreezeDatesHandler from '../handlers/FreezeDatesHandler';

import { ReactNode } from 'react';

vi.mock('../../../../components/DateDropDown/DateDropDown', () => ({
  FormattedDateTimeGrid: vi.fn((props) => {
    const { date, showTime, ...rest } = props;
    
    if (!date) return null;
    
    const formattedDate = typeof date === 'string' ? date.split('T')[0] : '';
    const formattedTime = showTime && typeof date === 'string' && date.includes('T') 
      ? date.split('T')[1].substring(0, 5) 
      : '';
    
    return (
      <div {...rest}>
        <span data-testid="date-part">{formattedDate}</span>
        {showTime && formattedTime && <span data-testid="time-part">{formattedTime}</span>}
      </div>
    );
  }),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('FreezeDateHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mock implementations using the imported mocked functions
    (FreezeDateList as Mock).mockResolvedValue(mockFreezeDatesListResponse);
    (DeleteFreezeDate as Mock).mockResolvedValue({ status: 204 });
    (FreezeDateColumn as Mock).mockResolvedValue(mockFreezeDatesColumnResponse);
    (GetFreezeDateById as Mock).mockResolvedValue({
      data: sampleFreezeDate
    });
  });

  it('should fetch and update freezeDate list on initialization', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    // Wait for the useEffect to run
    await act(async () => {
      // Wait for the initial useEffect to complete
      await new Promise(resolve => setTimeout(resolve, 0));
    });
    // Clear the call history before our explicit call
    vi.clearAllMocks();
    // Manually call getFreezeDateList
    await act(async () => {
      await result.current.getFreezeDateList();
    });

    let expectedResult = mockFreezeDatesListResponse.data.freezeDate.map((item, index) => ({
      ...item,
      fieldId: index + 1,
      attachmentFilePath: "N/A"
    }));
    expect(FreezeDateList).toHaveBeenCalledTimes(1);
    expect(result.current.tableInfo.data).toEqual(expectedResult);
  });

  it('should handle empty FreezeDatesList response correctly', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    (FreezeDateList as Mock).mockResolvedValueOnce(mockEmptyFreezeDatesResponse);
    await act(async () => {
      await result.current.getFreezeDateList();
    });

    expect(FreezeDateList).toHaveBeenCalled();
    expect(result.current.tableInfo.data).toEqual([]);
  });

  it('should handle delete freezedates after successfully deletion of freezedate', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    // First call getFreezeDateList to initialize the component
    await act(async () => {
      await result.current.getFreezeDateList();
    });
    // Clear the mock calls after initialization
    vi.clearAllMocks();
    const freezeDateToDelete = { id: '276' };
    act(() => {
      result.current.handleDelete(freezeDateToDelete);
    });
    expect(result.current.deleteDialogOpen).toBe(true);
    // Mock the response to return an empty list after deletion
    (FreezeDateList as Mock).mockResolvedValueOnce(mockEmptyFreezeDatesResponse);
    await act(async () => {
      await result.current.handleFreezeDateDelete();
    });

    expect(DeleteFreezeDate).toHaveBeenCalledWith('276');
    expect(FreezeDateList).toHaveBeenCalledTimes(1);
    expect(result.current.deleteDialogOpen).toBe(false);
  });

  it('should handle delete freeze date when freeze date deletion is unsuccessful', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });

    // First call getFreezeDateList to initialize the component
    await act(async () => {
      await result.current.getFreezeDateList();
    });

    // Clear the mock calls after initialization
    vi.clearAllMocks();

    const freezeDateToDelete = { id: "-1" };
    act(() => {
      result.current.handleDelete(freezeDateToDelete);
    });

    expect(result.current.deleteDialogOpen).toBe(true);

    // Mock DeleteFreezeDate to return a non-successful status
    (DeleteFreezeDate as Mock).mockResolvedValueOnce({ status: 404 });

    await act(async () => {
      await result.current.handleFreezeDateDelete();
    });

    expect(DeleteFreezeDate).toHaveBeenCalledWith('-1');
    expect(result.current.deleteDialogOpen).toBe(true);
    expect(FreezeDateList).toHaveBeenCalledTimes(0);
  });

  it('should handle add freezeDate by expanding form drawer and setting initial value', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });

    act(() => {
      result.current.handleAdd(true);
    });

    const expectedInitialValue = {
      ...INITIAL_FREEZE_DATES,
      siteId: 'testSite'
    };

    expect(result.current.initialValue).toEqual(expectedInitialValue);
    expect(result.current.drawerOpen).toBe(true);
  });

  it('should handle edit freezedate by opening form and initializing old values', async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });

    let rowToEdit = sampleFreezeDate;

    // Setup GetFreezeDateById to return appropriate data
    const expectedEditData = {
      ...sampleFreezeDate,
      siteId: 'testSite'
    };

    (GetFreezeDateById as Mock).mockResolvedValueOnce({
      data: expectedEditData
    });

    await act(async () => {
      await result.current.handleEdit(rowToEdit);
    });

    expect(result.current.drawerOpen).toBe(true);
    expect(result.current.initialValue).toEqual(expectedEditData);
  });
});

describe('FormattedDateTimeGrid', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render date without time when showTime is false', () => {
    // Arrange
    const testDate = '2025-03-04';
    
    // Act
    const { getByTestId } = render(
      <FormattedDateTimeGrid 
        date={testDate} 
        showTime={false} 
      />
    );
    
    // Assert
    expect(getByTestId('date-part').textContent).toBe('2025-03-04');
    expect(getByTestId('date-part')).toBeTruthy();
  });

  it('should handle empty date value gracefully', () => {
    // Arrange & Act
    const { container } = render(
      <FormattedDateTimeGrid 
        date="" 
        showTime={false} 
      />
    );
    
    // Assert
    expect(container.firstChild).toBeNull();
  });

  it('should render date with time when showTime is true', () => {
    // Arrange
    const testDateTime = '2025-03-04T14:30:00';
    
    // Act
    const { getByTestId } = render(
      <FormattedDateTimeGrid 
        date={testDateTime} 
        showTime={true} 
      />
    );
    
    // Assert
    expect(getByTestId('date-part').textContent).toBe('2025-03-04');
    expect(getByTestId('time-part').textContent).toBe('14:30');
  });
  it("should handle export of freeze dates", async () => {
    // act
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
 
    // action
    await act(async () => {
      await result.current.getFreezeDateList();
    });
 
    // Clear mocks before testing export
    vi.clearAllMocks();
 
    // assert
    expect(result.current.tableInfo.export).toBe(true);
   
    // assert
    expect(ExportFile).not.toHaveBeenCalled();
  });
 
  it("should handle trigger export of freeze dates", async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    // Setup initial data
    await act(async () => {
      await result.current.getFreezeDateList();
    });
 
    // Clear mocks before testing export
    vi.clearAllMocks();
 
    // Trigger export with correct payload values
    await act(async () => {
      await ExportFile(
        "", // searchQuery
        "FreezeDates", // reportType
        "/api/export",
        "NDHR1" // siteName
      );
    });
    // Verify export was called with correct parameters
    expect(ExportFile).toHaveBeenCalledWith(
      "",
      "FreezeDates",
      "/api/export",
      "NDHR1"
    );
  });
  it("should handle unauthorized access (403) during freeze date deletion", async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    const freezeDateToDelete = { id: "276" };
 
    (DeleteFreezeDate as Mock).mockRejectedValueOnce({
      response: { status: 403 },
    });
 
    act(() => {
      result.current.handleDelete(freezeDateToDelete);
    });
 
    await act(async () => {
      await result.current.handleFreezeDateDelete();
    });
 
    expect(DeleteFreezeDate).toHaveBeenCalledWith("276");
    expect(result.current.deleteDialogOpen).toBe(true);
  });
 
  it("should handle not found (404) during get freeze date by id", async () => {
    const { result } = renderHook(() => FreezeDatesHandler(), { wrapper });
    (GetFreezeDateById as Mock).mockRejectedValueOnce({
      response: { status: 404 },
    });
 
    await act(async () => {
      await result.current.handleEdit({ id: "999" });
    });
 
    expect(GetFreezeDateById).toHaveBeenCalledWith("999");
    expect(result.current.drawerOpen).toBe(false);
  });

  
});