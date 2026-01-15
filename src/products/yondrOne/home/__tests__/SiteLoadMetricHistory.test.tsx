import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock, afterEach } from 'vitest';
import configureStore from 'redux-mock-store';
import dayjs from 'dayjs';
import {
  SITE_NAME_NDHR
} from '../constants/HomeConstants';
import SiteLoadMetricHistoryHandler from '../handlers/widgets/SiteLoadMetricHistoryHandler';
import SignalRHandlers from '../handlers/SignalRHandlers';
import { SiteLoadMetricHistoryList } from '../providers/HomeProviders';

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    defaultSite: 'testSite',
    permissions: {
      siteReliability: {
        view: true,
      },
    },
  },
});

// Mock dependencies
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      if (options?.ns) {
        return `<span class="math-inline">\{key\} \(</span>{options.ns})`;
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
      green: '#4CAF50',
      cambridgeBlue: '#4C9A2A',
      default: '#000000',
      purple: '#800080',
      cyan: '#00FFFF',
      orange: '#FFA500',
      indigo: '#4B0082',
      pink: '#FFC0CB',
    },
    grey: {
      600: '#808080'
    }
  }),
}));

vi.mock('../handlers/SignalRHandlers', () => ({
  default: vi.fn(() => ({
    data: {
      SiteLoadMetricHistory: {
        rUnixTimeAt: 1726120018426,
        names: [
          { key: 'ATS', value: 'ATS' },
          { key: 'IEC', value: 'Cooling' },
          { key: 'DCIE', value: 'DCIE' },
          { key: 'GEN', value: 'Generator' },
          { key: 'DBs', value: 'FS Power' },
          { key: 'PUE', value: 'PUE' },
          { key: 'IT', value: 'Tenant IT' },
          { key: 'UPS', value: 'UPS' },
          { key: 'Utility', value: 'Utility' },
          { key: 'OutTemperature', value: 'Out Temp' },
          { key: 'OutHumidity', value: 'Out Humidity' },
        ],
        ats: [
          { value: 4915.65, rUnixTimeAt: 1725149324606 },
          { value: 5886.9, rUnixTimeAt: 1725872576820 },
        ],
        outTemperature: [],
        outHumidity: [],
      },
    },
    handleSignalRPayload: vi.fn(),
  })),
}));

vi.mock('../providers/HomeProviders', () => ({
  SiteLoadMetricHistoryList: vi.fn(),
}));

vi.mock('react-intl', () => ({
  useIntl: () => ({
    locale: 'en-US',
    formatNumber: (value: number) => value.toLocaleString('en-US'),
  }),
}));

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('SiteLoadMetricHistoryHandler', () => {
  beforeEach(() => {
    vi.resetModules();
    store.clearActions();
    vi.clearAllMocks();
    (SignalRHandlers as Mock).mockReturnValue({
      data: {
        SiteLoadMetricHistory: {
          rUnixTimeAt: 1726120018426,
          names: [
            { key: 'ATS', value: 'ATS' },
            { key: 'IEC', value: 'Cooling' },
            { key: 'DCIE', value: 'DCIE' },
            { key: 'GEN', value: 'Generator' },
            { key: 'DBs', value: 'FS Power' },
            { key: 'PUE', value: 'PUE' },
            { key: 'IT', value: 'Tenant IT' },
            { key: 'UPS', value: 'UPS' },
            { key: 'Utility', value: 'Utility' },
            { key: 'OutTemperature', value: 'Out Temp' },
            { key: 'OutHumidity', value: 'Out Humidity' },
          ],
          ats: [
            { value: 4915.65, rUnixTimeAt: 1725149324606 },
            { value: 5886.9, rUnixTimeAt: 1725872576820 },
          ],
          outTemperature: [],
          outHumidity: [],
        },
      },
      handleSignalRPayload: vi.fn(),
    });
    (SiteLoadMetricHistoryList as Mock).mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    vi.resetAllMocks();
  });
  
  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.noData).toBe(true);
    expect(result.current.tableInfo.data).toEqual([]);
  });

  it('should set noData to true if there is no data', async () => {
    (SignalRHandlers as Mock).mockReturnValue({
      data: { SiteLoadMetricHistory: { ats: [], outTemperature: [], outHumidity: [] } },
      handleSignalRPayload: vi.fn()
    });

    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });

    await act(async () => {});

    expect(result.current.noData).toBe(true);
  });
 
  it('should handle empty data from SignalR', async () => {
    (SignalRHandlers as Mock).mockReturnValue({
      data: { SiteLoadMetricHistory: {} },
      handleSignalRPayload: vi.fn(),
    });
    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    
    await act(async () => {});


    expect(result.current.widgetLoader).toBe(false);
    expect(result.current.noData).toBe(true);
    expect(result.current.tableInfo.data).toEqual([]);
    expect(result.current.chartOption).toEqual({});
  });

  it('should call SiteLoadMetricHistoryList when date filter is changed and not today', async () => {
    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    
    await act(async () => {});


    const newDate = {
      startDate: dayjs().subtract(1, 'day').toISOString(),
      endDate: dayjs().subtract(1, 'day').toISOString(),
    };

    await act(async () => {
      result.current.handleDateFilter(newDate);
    });

    expect(SiteLoadMetricHistoryList).toHaveBeenCalled();
    expect(SiteLoadMetricHistoryList).toHaveBeenCalledWith(
      {
        siteName: 'testSite',
        startDate: newDate.startDate,
        endDate: newDate.endDate,
      },
      { showLoader: false, showToastOn404: false }
    );
    expect(result.current.widgetLoader).toBe(false);
  });

  it('should call handleSignalRPayload when date filter is changed and is today', async () => {
    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    
    await act(async () => {});


    const todayDate = {
      startDate: dayjs().startOf('day').toISOString(),
      endDate: dayjs().endOf('day').toISOString(),
    };

    await act(async () => {
      result.current.handleDateFilter(todayDate);
    });

    expect((SignalRHandlers as Mock).mock.results[0].value.handleSignalRPayload).toHaveBeenCalled();
    expect((SignalRHandlers as Mock).mock.results[0].value.handleSignalRPayload).toHaveBeenCalledWith({
      startDate: todayDate.startDate,
      endDate: todayDate.endDate,
    });
    expect(result.current.widgetLoader).toBe(true);
  });

  it('should transform response data correctly for NDHR site', async () => {
    store.dispatch({ type: 'SET_DEFAULT_SITE', payload: SITE_NAME_NDHR });

    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    await act(async () => {});


    expect(result.current.metricNames).toEqual({
      ats: 'ATS',
      iec: 'Cooling',
      dcie: 'DCIE',
      gen: 'Generator',
      dbs: 'FS Power',
      pue: 'PUE',
      it: 'Tenant IT',
      ups: 'UPS',
      utility: 'Utility',
      outtemperature: 'Out Temp',
      outhumidity: 'Out Humidity',
    });

  });

  it('should transform response data correctly for non-NDHR site', async () => {
    store.dispatch({ type: 'SET_DEFAULT_SITE', payload: 'nonNDHR' });

    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    
    await act(async () => {});


    expect(result.current.metricNames).toEqual({
      ats: 'ATS',
      iec: 'Cooling',
      dcie: 'DCIE',
      gen: 'Generator',
      dbs: 'FS Power',
      pue: 'PUE',
      it: 'Tenant IT',
      ups: 'UPS',
      utility: 'Utility',
      outtemperature: 'Out Temp',
      outhumidity: 'Out Humidity',
    });
  });

  it('should generate correct columns', async () => {
    store.dispatch({ type: 'SET_DEFAULT_SITE', payload: SITE_NAME_NDHR });

    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    
    await act(async () => {});


    const columns = result.current.tableInfo.columns;
    expect(columns.find((col) => col.field === 'Generator')).toBeDefined();
    expect(columns.find((col) => col.field === 'ATS')).toBeUndefined();
    expect(columns.find((col) => col.field === 'UPS')).toBeUndefined();
  });

  it('should handle date filter correctly', async () => {
    const { result } = renderHook(() => SiteLoadMetricHistoryHandler(), { wrapper });
    await act(async () => {});


    const newDate = {
      startDate: dayjs().subtract(7, 'day').toISOString(),
      endDate: dayjs().toISOString(),
    };

    await act(async () => {
      result.current.handleDateFilter(newDate);
    });

    expect(result.current.startDate).toBe(newDate.startDate);
    expect(result.current.endDate).toBe(newDate.endDate);
  });
});


