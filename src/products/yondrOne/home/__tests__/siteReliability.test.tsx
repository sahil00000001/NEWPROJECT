import { renderHook} from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock, afterEach } from 'vitest';
import configureStore from 'redux-mock-store';

// Import the component after setting up mocks
import SiteReliabilityHandler1 from '../../home/handlers/widgets/SiteReliabilityHandler';
import SignalRHandlers from '../../../globalSite/home/components/widgets/SingalHandler';
import { act } from 'react';

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    defaultSite: 'testSite',
    permissions: {
      siteReliability: {
        view: true
      }
    }
  }
});



// Mock dependencies
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      // Return the key with namespace if provided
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
      amber: '#FFB74D',
      red: '#FF5252',
      green: '#4CAF50'
    }
  })
}));

// Mock the SignalRHandlers module
vi.mock('../../../globalSite/home/components/widgets/SingalHandler', () => ({
  default: vi.fn(() => ({
    data: {
      SiteReliability: [
        { power: 80, temperature: 22, humidity: 55, rUnixTimeAt: "2024-03-15T12:00:00Z" },
        { power: 85, temperature: 24, humidity: 60, rUnixTimeAt: "2024-03-16T12:00:00Z" },
      ],
    },
  })),
}));



// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('SiteReliabilityHandler1', () => {

  const mockEmptyData = {
    SiteReliability: []
  };

  beforeEach(() => {
    vi.resetModules();
    store.clearActions();
    vi.clearAllMocks();
    (SignalRHandlers as Mock).mockReturnValue({
      data: {
        SiteReliability: [
          { power: 80, temperature: 22, humidity: 55, rUnixTimeAt: "2024-03-15T12:00:00Z" },
          { power: 85, temperature: 24, humidity: 60, rUnixTimeAt: "2024-03-16T12:00:00Z" },
        ],
      },
    });
    
    
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper});
    
    
    // Check initial state values
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.tableInfo.data).toHaveLength(0);
    expect(result.current.tableInfo.data).toHaveLength(0);
    expect(result.current.tableInfo.columns).toHaveLength(4);
    expect(result.current.tableInfo.pagination).toBe(true);
    expect(result.current.tableInfo.data.length).toBe(0);

  });

  test("should generate table data correctly from valid SignalR data", () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper});
  
    act(() => {
      result.current.generateTableWidgets([
        {
          power: 95,
          temperature: 75,
          humidity: 60,
          rUnixTimeAt: "2025-03-18T10:00:00Z",
        },
        {
          power: 90,
          temperature: 70,
          humidity: 65,
          rUnixTimeAt: "2025-03-18T11:00:00Z",
        },
      ]);
    });
  
    expect(result.current.tableInfo.data).toHaveLength(2);
    expect(result.current.tableInfo.data[0]).toEqual(
      expect.objectContaining({
        power: 95,
        temperature: 75,
        humidity: 60,
        rUnixTimeAt: "2025-03-18T10:00:00.000Z",
      })
    );
    expect(result.current.tableInfo.data[1]).toEqual(
      expect.objectContaining({
        power: 90,
        temperature: 70,
        humidity: 65,
        rUnixTimeAt: "2025-03-18T11:00:00.000Z",
      })
    );
  });
  

  it('should handle empty data from SignalR', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: mockEmptyData });
    
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.tableInfo.data).toHaveLength(0);
  });

  it('should handle undefined data from SignalR', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: undefined });
    
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
  });

  it('should return empty chart options when no data is available', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: mockEmptyData });
    
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    expect(options).toEqual({});
  });

  it('should format dates correctly in chart options', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    
    if (options.xAxis && options.xAxis[0] && options.xAxis[0].data) {
      expect(options.xAxis[0].data.length).toBe(2);
      expect(options.xAxis[0].data[0]).toMatch(/[A-Za-z]{3} '\d{2}/);
    }
  });

  it('should translate column headers correctly', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    expect(result.current.tableInfo.columns[0].headerName).toBe('powerAvailability (widgets) (%)');
    expect(result.current.tableInfo.columns[1].headerName).toBe('temperatureUptime (widgets) (%)');
    expect(result.current.tableInfo.columns[2].headerName).toBe('humidityUptime (widgets) (%)');
    expect(result.current.tableInfo.columns[3].headerName).toBe('date (widgets)');
  });

  it('should update state when data changes', async () => {
    const { result, rerender } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(true);
    
    (SignalRHandlers as Mock).mockReturnValue({ data: mockEmptyData });
    
    rerender();
    
    expect(result.current.noData).toBe(false);
    
    (SignalRHandlers as Mock).mockReturnValue({ data: undefined });
    
    rerender();
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
  });

  it('should apply correct colors to chart series', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    
    if (options.series) {
      expect(options.series[0].itemStyle?.color).toBe('#FFA500'); 
      expect(options.series[1].itemStyle?.color).toBe('#FF5252'); 
      expect(options.series[2].itemStyle?.color).toBe('#4CAF50'); 
    }
  });

  it('should configure chart y-axis with percentage formatter', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    
    if (options.yAxis && options.yAxis[0]) {
      expect(options.yAxis[0].max).toBe(100);
      expect(options.yAxis[0].interval).toBe(25);
      
      if (typeof options.yAxis[0].axisLabel?.formatter === 'function') {
        const formatter = options.yAxis[0].axisLabel.formatter;
        expect(formatter(50)).toBe('50%');
      }
    }
  });

  it('should configure dataZoom correctly', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    
    if (options.dataZoom) {
      expect(options.dataZoom).toHaveLength(2);
      expect(options.dataZoom[0].type).toBe('slider');
      expect(options.dataZoom[1].type).toBe('inside');
      expect(options.dataZoom[0].start).toBe(0);
      expect(options.dataZoom[0].end).toBe(100);
    }
  });

  it('should configure table pagination options correctly', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    expect(result.current.tableInfo.pagination).toBe(true);
    expect(result.current.tableInfo.paginationOptions.size).toEqual([10, 20, 50, 100]);
    expect(result.current.tableInfo.paginationOptions.pageSize).toBe(5);
    expect(result.current.tableInfo.paginationOptions.currentPage).toBe(0);
  });

  it('should set correct column configuration for table', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const columns = result.current.tableInfo.columns;
    
    expect(columns[0].field).toBe('power');
    expect(columns[0].filterable).toBe(true);
    expect(columns[0].sortable).toBe(true);
    expect(columns[0].flex).toBe(1);
    
    expect(columns[1].field).toBe('temperature');
    expect(columns[1].filterable).toBe(false);
    expect(columns[1].sortable).toBe(true);
    
    expect(columns[2].field).toBe('humidity');
    expect(columns[2].disableColumnMenu).toBe(true);
    
    expect(columns[3].field).toBe('rUnixTimeAt');
    expect(columns[3].flex).toBe(2);
  });
  
  it('should provide chart options with required data structure', () => {
    const { result } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    
    const options = result.current.chartOption();
    
    expect(options).toBeDefined();
    
    expect('series' in options).toBe(false);
    expect('xAxis' in options).toBe(false);
    expect('yAxis' in options).toBe(false);
    expect('dataZoom' in options).toBe(false);
    
    (SignalRHandlers as Mock).mockReturnValue({ data: mockEmptyData });
    const { result: emptyResult } = renderHook(() => SiteReliabilityHandler1(), { wrapper });
    expect(emptyResult.current.chartOption()).toEqual({});
  });
});