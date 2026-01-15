import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, afterEach, Mock } from 'vitest';
import configureStore from 'redux-mock-store';
import FacilityUptimeHandler from '../../home/handlers/widgets/FacilityUptimeHandler';
import SignalRHandlers from '../../../globalSite/home/components/widgets/SingalHandler';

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
vi.mock('../../../globalSite/home/components/widgets/SingalHandler', () => ({
  default: vi.fn(() => ({
    data: {
      FacilityUptime: {
        power: 80,
        powerValue: 'OK',
        powerColor: 'green',
        humidity: 55,
        humidityValue: 'CONCERN',
        humidityColor: 'yellow',
        temperature: 22,
        temperatureValue: 'FAIL',
        temperatureColor: 'red',
        rUnixTimeAt: '2024-03-15T12:00:00Z',
      },
    },
  })),
}));

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('FacilityUptimeHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with default state values', () => {
    const { result } = renderHook(() => FacilityUptimeHandler(), { wrapper });
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.facilityData).toHaveLength(0);
  });

  it('should generate table data correctly from valid SignalR data', () => {
    const { result } = renderHook(() => FacilityUptimeHandler(), { wrapper });
    act(() => {
      result.current.generateTableWidgets({
        power: 95,
        powerValue: 'OK',
        powerColor: 'green',
        humidity: 60,
        humidityValue: 'CONCERN',
        humidityColor: 'yellow',
        temperature: 75,
        temperatureValue: 'FAIL',
        temperatureColor: 'red',
        rUnixTimeAt: '2025-03-18T10:00:00Z',
      });
    });

    expect(result.current.facilityData).toHaveLength(3);
    expect(result.current.facilityData[0]).toEqual(
      expect.objectContaining({
        type: 'Power',
        value: 95,
        status: 'OK',
        color: 'green',
      })
    );
    expect(result.current.facilityData[1]).toEqual(
      expect.objectContaining({
        type: 'Humidity',
        value: 60,
        status: 'CONCERN',
        color: 'yellow',
      })
    );
    expect(result.current.facilityData[2]).toEqual(
      expect.objectContaining({
        type: 'Temperature',
        value: 75,
        status: 'FAIL',
        color: 'red',
      })
    );
  });

  it('should handle undefined SignalR data', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: undefined });
    const { result } = renderHook(() => FacilityUptimeHandler(), { wrapper });
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
  });

  it('should handle null SignalR data', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: { FacilityUptime: null } });
    const { result } = renderHook(() => FacilityUptimeHandler(), { wrapper });
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
  });

  it('should apply correct column properties', () => {
    const { result } = renderHook(() => FacilityUptimeHandler(), { wrapper });
    const columns = result.current.tableInfo.columns;
    expect(columns).toHaveLength(2);
    expect(columns[0].field).toBe('type');
    expect(columns[1].field).toBe('status');
    expect(columns[1].cellClassName({ value: 'OK' })).toBe('custom-green');
    expect(columns[1].cellClassName({ value: 'CONCERN' })).toBe('custom-yellow');
    expect(columns[1].cellClassName({ value: 'FAIL' })).toBe('custom-red');
  });
});
