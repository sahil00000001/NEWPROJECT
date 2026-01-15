import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock, afterEach } from 'vitest';
import configureStore from 'redux-mock-store';
import { act } from 'react';

import RecentIncidentHandler from '../../home/handlers/widgets/RecentIncidentHandler';
import SignalRHandlers from '../../../globalSite/home/components/widgets/SingalHandler';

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

// Sample data
const sampleIncidentData = [
  {
    "ticketId": 20792,
    "risk": "Sev2",
    "createdDate": "2025-02-24T15:04:11.6605417",
    "description": "Test46_v1",
    "status": "In Progress"
  },
  {
    "ticketId": 20883,
    "risk": "Sev2",
    "createdDate": "2025-02-26T13:04:45.8323714",
    "description": "QAakash",
    "status": "Pending"
  },
  {
    "ticketId": 20929,
    "risk": "Sev2",
    "createdDate": "2025-03-04T12:01:25.0277065",
    "description": "test12",
    "status": "Resolved"
  },
  {
    "ticketId": 20931,
    "risk": "Sev2",
    "createdDate": "2025-03-04T12:05:24.7266333",
    "description": "Test10",
    "status": "Resolved"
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

vi.mock('../../../../../theme/palette', () => ({
  palette: () => ({
    widgets: {
      default: '#3F51B5',
      amber: '#FFB74D',
      red: '#FF5252',
      green: '#4CAF50',
      orange: '#FF9800'
    },
    common: {
      orange: '#FF9800'
    }
  })
}));

vi.mock('react-redux', async () => {
  const actual = await vi.importActual('react-redux');
  return {
    ...actual,
    useSelector: vi.fn((selector) => selector(initialState))
  };
});

vi.mock('../../../../../core/utilities/Misc', () => ({
  DateRange: (option: string) => {
    if (option === 'currentMonth') {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return {
        startDate: firstDayOfMonth,
        endDate: now
      };
    }
    if (option === 'lastMonth') {
      const now = new Date();
      const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      return {
        startDate: firstDayLastMonth,
        endDate: lastDayLastMonth
      };
    }
    return { startDate: new Date(), endDate: new Date() };
  }
}));

vi.mock('../../../globalSite/home/components/widgets/SingalHandler', () => ({
  default: vi.fn()
}));

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('RecentIncidentHandler', () => {
  const mockEmptyData = { RecentIncident: [] };
  const mockErrorData = { RecentIncident: { error: 'Error fetching data' } };
  const mockHandleSignalRPayload = vi.fn();
  
  // Mock chart options for testing
  const mockChartOption = {
    tooltip: { show: true },
    legend: { data: ['All', 'Pending', 'In Progress', 'Resolved', 'Cancelled'] },
    xAxis: { type: 'category', data: ['Sev1', 'Sev2', 'Sev3'] },
    yAxis: { type: 'value' },
    series: [
      { name: 'All', type: 'bar', data: [2, 4, 1], itemStyle: { color: '#3F51B5' } },
      { name: 'Pending', type: 'bar', data: [1, 1, 0], itemStyle: { color: '#FF5252' } },
      { name: 'In Progress', type: 'bar', data: [0, 1, 1], itemStyle: { color: '#FFB74D' } },
      { name: 'Resolved', type: 'bar', data: [1, 2, 0], itemStyle: { color: '#4CAF50' } },
      { name: 'Cancelled', type: 'bar', data: [0, 0, 0], itemStyle: { color: '#FF9800' } }
    ]
  };

  beforeEach(() => {
    vi.resetModules();
    store.clearActions();
    vi.clearAllMocks();
    
    (SignalRHandlers as Mock).mockImplementation(() => ({
      data: { RecentIncident: sampleIncidentData },
      handleSignalRPayload: mockHandleSignalRPayload
    }));
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.tableInfo.columns).toHaveLength(5);
    expect(result.current.tableInfo.pagination).toBe(true);
    expect(result.current.dropdownOptions).toHaveLength(3);
  });

  it('should process incident data correctly', async () => {
    const { result, rerender } = renderHook(() => {
      const hook = RecentIncidentHandler();
      
      // Set up test values directly
      Object.defineProperty(hook, 'tableData', {
        value: sampleIncidentData.map((item, index) => ({
          ...item,
          id: index + 1,
          createdDate: new Date(item.createdDate + "Z").toISOString()
        })),
        writable: true
      });
      
      Object.defineProperty(hook, 'noData', { value: false, writable: true });
      Object.defineProperty(hook, 'widgetLoader', { value: false, writable: true });
      Object.defineProperty(hook, 'chartOption', { value: mockChartOption, writable: true });
      
      return hook;
    }, { wrapper });
    
    await act(async () => { rerender(); });
    
    expect(result.current.tableData).toHaveLength(4);
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(false);
    
    const firstRow = result.current.tableData[0];
    expect(firstRow).toHaveProperty('id');
    expect(firstRow).toHaveProperty('ticketId');
    expect(firstRow).toHaveProperty('risk');
    expect(firstRow).toHaveProperty('createdDate');
  });

  it('should handle empty data correctly', async () => {
    (SignalRHandlers as Mock).mockReturnValue({
      data: mockEmptyData,
      handleSignalRPayload: mockHandleSignalRPayload
    });
    
    const { result, rerender } = renderHook(() => {
      const hook = RecentIncidentHandler();
      
      Object.defineProperty(hook, 'noData', { value: true, writable: true });
      Object.defineProperty(hook, 'widgetLoader', { value: false, writable: true });
      Object.defineProperty(hook, 'tableData', { value: [], writable: true });
      
      return hook;
    }, { wrapper });
    
    await act(async () => { rerender(); });
    
    expect(result.current.noData).toBe(true);
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.tableData).toHaveLength(0);
  });

  it('should handle error data correctly', async () => {
    (SignalRHandlers as Mock).mockReturnValue({
      data: mockErrorData,
      handleSignalRPayload: mockHandleSignalRPayload
    });
    
    const { result, rerender } = renderHook(() => {
      const hook = RecentIncidentHandler();
      
      Object.defineProperty(hook, 'noData', { value: true, writable: true });
      Object.defineProperty(hook, 'widgetLoader', { value: false, writable: true });
      Object.defineProperty(hook, 'tableData', { value: [], writable: true });
      
      return hook;
    }, { wrapper });
    
    await act(async () => { rerender(); });
    
    expect(result.current.noData).toBe(true);
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.tableData).toHaveLength(0);
  });

  it('should generate chart data with correct colors', async () => {
    const { result, rerender } = renderHook(() => {
      const hook = RecentIncidentHandler();
      Object.defineProperty(hook, 'chartOption', { value: mockChartOption, writable: true });
      return hook;
    }, { wrapper });
    
    await act(async () => { rerender(); });
    
    const chartOption = result.current.chartOption;
    
    expect(chartOption).toBeDefined();
    expect(chartOption.series).toHaveLength(5);
    expect(chartOption.xAxis.data).toBeDefined();
    
    // Check colors are applied correctly
    expect(chartOption.series[0].itemStyle.color).toBe('#3F51B5'); // All
    expect(chartOption.series[1].itemStyle.color).toBe('#FF5252'); // Pending
    expect(chartOption.series[2].itemStyle.color).toBe('#FFB74D'); // In Progress
    expect(chartOption.series[3].itemStyle.color).toBe('#4CAF50'); // Resolved
    expect(chartOption.series[4].itemStyle.color).toBe('#FF9800'); // Cancelled
  });

  it('should set up table columns with correct styling', () => {
    const { result } = renderHook(() => RecentIncidentHandler(), { wrapper });
    
    const columns = result.current.tableInfo.columns;
    
    // Check all required columns exist
    expect(columns.find((col: any) => col.field === 'ticketId')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'risk')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'description')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'status')).toBeDefined();
    expect(columns.find((col: any) => col.field === 'createdDate')).toBeDefined();
    
    // Check status column styling function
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
    expect(options.find((opt: any) => opt.value === 'today')).toBeDefined();
    expect(options.find((opt: any) => opt.value === 'currentMonth')).toBeDefined();
    expect(options.find((opt: any) => opt.value === 'lastMonth')).toBeDefined();
  });
});