import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, afterEach } from 'vitest';
import configureStore from 'redux-mock-store';
import CarbonProducedHandler from '../../home/handlers/widgets/CarbonProducedHandler';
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

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('CarbonProducedHandler', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => CarbonProducedHandler(), { wrapper });

    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.tableInfo.data).toHaveLength(0);
    expect(result.current.tableInfo.columns).toHaveLength(3);
  });

  it('should generate table data correctly from valid SignalR data', () => {
    const { result } = renderHook(() => CarbonProducedHandler(), { wrapper });

    act(() => {
      result.current.generateTableWidgets({
        todayLocationCarbonFactor: 1.5,
        todayMarketCarbonFactor: 2.3,
        currentMonthLocationCarbonFactor: 4.5,
        currentMonthMarketCarbonFactor: 3.8,
        lastMonthLocationCarbonFactor: 5.2,
        lastMonthMarketCarbonFactor: 4.1,
      });
    });

    expect(result.current.tableInfo.data).toHaveLength(3);
    expect(result.current.tableInfo.data[0]).toMatchObject({
      name: 'today',
      location: 1.5,
      market: 2.3,
    });
  });

  it('should correctly update widgetLoader state after data is received', () => {
    const { result } = renderHook(() => CarbonProducedHandler(), { wrapper });

    expect(result.current.widgetLoader).toBe(true);
    act(() => {
      result.current.generateTableWidgets({
        todayLocationCarbonFactor: 1.2,
        todayMarketCarbonFactor: 2.2,
        currentMonthLocationCarbonFactor: 3.4,
        currentMonthMarketCarbonFactor: 4.4,
        lastMonthLocationCarbonFactor: 5.6,
        lastMonthMarketCarbonFactor: 6.6,
      });
    });
    expect(result.current.widgetLoader).toBe(true);
  });

  it('should maintain table structure with different valid data sets', () => {
    const { result } = renderHook(() => CarbonProducedHandler(), { wrapper });

    act(() => {
      result.current.generateTableWidgets({
        todayLocationCarbonFactor: 0,
        todayMarketCarbonFactor: 0,
        currentMonthLocationCarbonFactor: 0,
        currentMonthMarketCarbonFactor: 0,
        lastMonthLocationCarbonFactor: 0,
        lastMonthMarketCarbonFactor: 0,
      });
    });

    expect(result.current.tableInfo.data).toHaveLength(3);
    expect(result.current.tableInfo.columns).toHaveLength(3);
  });
});
