import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, afterEach } from 'vitest';
import configureStore from 'redux-mock-store';

import RecentIncidentHandler from '../../../../../products/globalSite/home/handlers/widgets/RecentIncidentHandler';
import SignalRHandlers from '../../../../../products/globalSite/home/components/widgets/SingalHandler';

// Mock store setup
const mockStore = configureStore([]);
const initialState = {
  appState: {
    defaultSite: 'testSite',
    permissions: {
      recentIncident: {
        view: true
      }
    }
  }
};
const store = mockStore(initialState);

// Sample data for recent incidents for global sites
const sampleIncidentData = [
  {
    incidentId: 1001,
    risk: "High",
    createdDate: "2025-03-15T10:30:00Z",
    description: "Drone Navigation Anomaly",
    status: "In Progress",
  },
  {
    incidentId: 1002,
    risk: "Medium",
    createdDate: "2025-03-16T14:45:00Z",
    description: "Battery Performance Issue",
    status: "Pending",
  },
  {
    incidentId: 1003,
    risk: "Low",
    createdDate: "2025-03-17T09:15:00Z",
    description: "Routine Maintenance Alert",
    status: "Resolved",
  }
];

// Mock dependencies
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      if (options?.ns) {
        return `${key} (${options.ns})`;
      }
      return key;
    },
    i18n: {
      changeLanguage: vi.fn(),
    },
  }),
}));

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useSelector: vi.fn(() => 'testSite')
  };
});

vi.mock('../../../../../products/globalSite/home/components/widgets/SingalHandler', () => ({
  __esModule: true,
  default: vi.fn()
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('RecentIncidentHandler', () => {
  let mockHandleSignalRPayload: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    mockHandleSignalRPayload = vi.fn();
    
    (SignalRHandlers as any).mockReturnValue({
      data: { 
        Incidents: sampleIncidentData 
      },
      handleSignalRPayload: mockHandleSignalRPayload
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.tableInfo.columns).toHaveLength(5);
    expect(result.current.tableInfo.pagination).toBe(true);
    expect(result.current.dropdownOptions).toHaveLength(2);
  });

  it('should process incident data correctly', async () => {
    const { result, waitForNextUpdate } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    await act(async () => {
      try {
        await waitForNextUpdate({ timeout: 2000 });
      } catch (error) {
        console.error('Timeout or error in waitForNextUpdate:', error);
      }
    });
    
    // Assertions
    expect(result.current.tableData).toHaveLength(3);
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(false);
    
    const firstRow = result.current.tableData[0];
    expect(firstRow).toHaveProperty('id');
    expect(firstRow).toHaveProperty('incidentId', 1001);
    expect(firstRow).toHaveProperty('risk', 'High');
    expect(firstRow).toHaveProperty('createdDate');
  });

  it('should handle empty data correctly', async () => {
    (SignalRHandlers as any).mockReturnValue({
      data: { Incidents: [] },
      handleSignalRPayload: mockHandleSignalRPayload
    });
    
    const { result, waitForNextUpdate } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    await act(async () => {
      try {
        await waitForNextUpdate({ timeout: 2000 });
      } catch (error) {
        console.error('Timeout or error in waitForNextUpdate:', error);
      }
    });
    
    expect(result.current.noData).toBe(true);
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.tableData).toHaveLength(0);
  });

  it('should handle error data correctly', async () => {
    (SignalRHandlers as any).mockReturnValue({
      data: null,
      handleSignalRPayload: mockHandleSignalRPayload
    });
    
    const { result, waitForNextUpdate } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    await act(async () => {
      try {
        await waitForNextUpdate({ timeout: 2000 });
      } catch (error) {
        console.error('Timeout or error in waitForNextUpdate:', error);
      }
    });
    
    expect(result.current.noData).toBe(true);
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.tableData).toHaveLength(0);
  });

  it('should set up table columns with correct styling', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    const columns = result.current.tableInfo.columns;
    
    expect(columns.find((col: any) => col.field === 'ticketId')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'risk')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'description')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'status')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'createdDate')).toBeDefined();
    
    const statusColumn = columns.find((col: any) => col.field === 'status');
    expect(statusColumn.cellClassName({ value: 'Resolved' })).toBe('custom-green');
    expect(statusColumn.cellClassName({ value: 'Pending' })).toBe('custom-red');
    expect(statusColumn.cellClassName({ value: 'In Progress' })).toBe('custom-yellow');
    expect(statusColumn.cellClassName({ value: 'Cancelled' })).toBe('custom-orange');
    expect(statusColumn.cellClassName({ value: 'Unknown' })).toBe('');
  });

  it('should handle date range selection correctly', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    expect(result.current.startDate).toBeDefined();
    expect(result.current.endDate).toBeDefined();
    
    const options = result.current.dropdownOptions;
    expect(options.find((opt: any) => opt.value === 'currentMonth')).toBeDefined();
    expect(options.find((opt: any) => opt.value === 'lastMonth')).toBeDefined();
  });

  it('should call handleSignalRPayload with correct payload', () => {
    renderHook(() => RecentIncidentHandler(), { wrapper });
    
    expect(mockHandleSignalRPayload).toHaveBeenCalledWith(
      expect.objectContaining({
        StartDate: expect.any(String),
        EndDate: expect.any(String)
      })
    );
  });
});

describe('RecentIncidentHandler Chart Generation Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    (SignalRHandlers as any).mockReturnValue({
      data: { 
        Incidents: sampleIncidentData 
      },
      handleSignalRPayload: vi.fn()
    });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should generate chart options correctly', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    act(() => {
      expect(result.current.chartOption).toBeTruthy();
      
      const chartOption = result.current.chartOption;
      expect(chartOption.series).toHaveLength(5); 

      // Check color mapping for severity levels
      const severityColors = chartOption.series.map((series: any) => series.itemStyle.color);
      expect(severityColors).toContain("#65BFBA"); // Sev0 color
      expect(severityColors).toContain("#DD7575"); // Sev1 color
      expect(severityColors).toContain("#51A75D"); // Sev2 color
      expect(severityColors).toContain("#DBBE58"); // Sev3 color
      expect(severityColors).toContain("#8E76BB"); // Sev4 color
    });
  });

  it('should handle site-specific translations for risk column', () => {
    const mockStores = [
      mockStore({ appState: { defaultSite: 'LON1A' } }),
      mockStore({ appState: { defaultSite: 'NYC2' } })
    ];

    mockStores.forEach(testStore => {
      const { result } = renderHook(() => RecentIncidentHandler(), { 
        wrapper: ({ children }: { children: React.ReactNode }) => <Provider store={testStore}>{children}</Provider>
      });

      const riskColumn = result.current.columns.find((col: any) => col.field === 'risk');
      expect(riskColumn).toBeDefined();
      
      const headerName = riskColumn.headerName;
      expect(headerName).toBeTruthy();
    });
  });

  it('should validate table configuration settings', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    const tableInfo = result.current.tableInfo;
    
    expect(tableInfo.pagination).toBe(true);
    expect(tableInfo.paginationOptions.size).toEqual([10, 20, 50, 100]);
    expect(tableInfo.paginationOptions.pageSize).toBe(5);
    expect(tableInfo.checkBox).toBe(false);
    expect(tableInfo.actions).toBe(true);
    expect(tableInfo.tableType).toBe('client');
  });

  it('should handle dynamic status cell styling', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    const statusColumn = result.current.columns.find((col: any) => col.field === 'status');
    
    const statusTestCases = [
      { status: 'Resolved', expectedClass: 'custom-green' },
      { status: 'Pending', expectedClass: 'custom-red' },
      { status: 'In Progress', expectedClass: 'custom-yellow' },
      { status: 'Cancelled', expectedClass: 'custom-orange' },
      { status: 'Unknown', expectedClass: '' }
    ];

    statusTestCases.forEach(testCase => {
      const cellClass = statusColumn.cellClassName({ value: testCase.status });
      expect(cellClass).toBe(testCase.expectedClass);
    });
  });

  it('should correctly format dates and handle date filtering', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    expect(result.current.startDate).toBeTruthy();
    expect(result.current.endDate).toBeTruthy();

    act(() => {
      const mockDateFilter = {
        startDate: '2025-01-01',
        endDate: '2025-01-31'
      };
      result.current.handleDateFilter(mockDateFilter);
    });

    expect(result.current.widgetLoader).toBe(true);
  });
});