import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, afterEach, Mock } from 'vitest';
import configureStore from 'redux-mock-store';
import TelemetryHandler from '../../home/handlers/widgets/TelemetryHandler';
import SignalRHandlers from '../../../globalSite/home/components/widgets/SingalHandler';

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
      Telemetry: [
        {
          lastCompletedTime: '2024-07-18T09:59:40.44495',
          process: 'BMS',
          operationalStatus: false
        },
        {
          lastCompletedTime: '2024-10-15T07:28:41.8966667',
          process: 'Outbound API',
          operationalStatus: false
        },
        {
          lastCompletedTime: '2025-03-19T11:20:47',
          process: 'PMS',
          operationalStatus: true
        },
        {
          lastCompletedTime: '2025-03-19T11:23:36.34',
          process: 'Network Services',
          operationalStatus: true
        }
      ]
    },
  })),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('TelemetryHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should initialize with default state values', () => {
    const { result } = renderHook(() => TelemetryHandler(), { wrapper });
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.noData).toBe(false);
    expect(result.current.date).toBeInstanceOf(Date);
    expect(result.current.tableInfo.data).toHaveLength(0);
  });

  it('should process telemetry data correctly', () => {
    const { result } = renderHook(() => TelemetryHandler(), { wrapper });

    act(() => {
          result.current.generateTableWidgets([         
        {
          lastCompletedTime: '2024-07-18T09:59:40.44495',
          process: 'BMS',
          operationalStatus: false
        },
        {
          lastCompletedTime: '2024-10-15T07:28:41.8966667',
          process: 'Outbound API',
          operationalStatus: false
        },
        {
          lastCompletedTime: '2025-03-19T11:20:47',
          process: 'PMS',
          operationalStatus: true
        },
        {
          lastCompletedTime: '2025-03-19T11:23:36.34',
          process: 'Network Services',
          operationalStatus: true
        }
        ]);
    });
    
    expect(result.current.tableInfo.data).toHaveLength(4);

    const falseItem = result.current.tableInfo.data[0];
    expect(falseItem).toEqual(
      expect.objectContaining({
        id: 1,
        process: 'BMS',
        operationalStatus: false,
        lastCompletedTime: expect.any(String)
      })
    );

    const trueitem = result.current.tableInfo.data[2];
    expect(trueitem).toEqual(
      expect.objectContaining({
        id: 3,
        process: 'PMS',
        operationalStatus: true,
        lastCompletedTime: expect.any(String)
      })
    );
    
  });

  it('should handle undefined telemetry data', () => {
    (SignalRHandlers as Mock).mockReturnValue({
      data: undefined
    });
    
    const { result } = renderHook(() => TelemetryHandler(), { wrapper });
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(true);
  });

  it('should apply correct column status styling', () => {
    const { result } = renderHook(() => TelemetryHandler(), { wrapper });
    const statusColumn = result.current.tableInfo.columns.find(
      (col: any) => col.field === 'operationalStatus'
    );
    
    expect(statusColumn.cellClassName({ value: true })).toBe('custom-green');
    expect(statusColumn.cellClassName({ value: false })).toBe('custom-red');
    expect(statusColumn.renderCell({ value: true })).toBe('OK');
    expect(statusColumn.renderCell({ value: false })).toBe('FAILED');
  });
});