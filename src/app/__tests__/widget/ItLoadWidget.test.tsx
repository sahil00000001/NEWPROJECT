import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import configureStore from 'redux-mock-store';
import { palette } from '../../../theme/palette';

// Import the component after setting up mocks
import SignalRHandlers from '../../../products/yondrOne/home/handlers/SignalRHandlers';
import ItLoadHandler from '../../../products/yondrOne/home/handlers/widgets/ItLoadHandler';

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    defaultSite: 'testSite',
    permissions: {
      manufacturer: {
        create: true,
        delete: true,
        edit: true,
      },
    },
  },
});

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { ns: string[] }) => {
      if (options?.ns?.includes('widgets')) {
        return `widget_${key}`; // Mock translation key for widgets namespace
      }
      return key;
    },
    i18n: {
      changeLanguage: vi.fn(),
    },
  }),
  initReactI18next: {
    type: 'backend',
    init: vi.fn(),
  },
}));

// Mock palette
vi.mock('../../../../../theme/palette', () => ({
  palette: vi.fn(() => ({
    widgets: {
      green: 'mockGreen',
      amber: 'mockAmber',
      red: 'mockRed',
    },
  })),
}));

// Mock SignalRHandlers
vi.mock('../../../products/yondrOne/home/handlers/SignalRHandlers', () => ({
  default: vi.fn(),
}));


// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('ItLoadHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize state variables correctly', () => {
    (SignalRHandlers as Mock).mockReturnValue({ data: {} });
    const { result } = renderHook(() => ItLoadHandler(), { wrapper });

    expect(result.current.tableInfo).toBeDefined();
    expect(result.current.chartOption).toEqual({});
    expect(result.current.noData).toBe(false);
    expect(result.current.widgetLoader).toBe(true);
    expect(result.current.date).toBeInstanceOf(Date);
  });

  it('should generate table widgets with data from SignalRHandlers', () => {
    const mockData = {
      ITLoad: {
        value: 10,
        unit: 'kW',
        rUnixTimeAt: new Date().getTime(),
      },
    };
    (SignalRHandlers as Mock).mockReturnValue({ data: mockData });

    const { result } = renderHook(() => ItLoadHandler(), { wrapper });

    expect(SignalRHandlers).toHaveBeenCalledWith({ type: 'ITLoad' });
    expect(result.current.tableInfo.data).toEqual([
      {
        id: 1,
        title: 'widget_itLoadLabel',
        value: '10 kW',
        date: mockData.ITLoad.rUnixTimeAt,
      },
    ]);
  });

  it('should handle null ITLoad data', () => {
    const mockData = { ITLoad: null };
    (SignalRHandlers as Mock).mockReturnValue({ data: mockData });

    const { result } = renderHook(() => ItLoadHandler(), { wrapper });

    expect(result.current.tableInfo.data).toEqual([
      {
        id: 1,
        title: 'widget_itLoadLabel',
        value: '0 undefined',
        date: expect.any(Number),
      },
    ]);
  });

  it('should set widgetLoader to false when data is processed', () => {
    const mockData = {
      ITLoad: {
        value: 10,
        unit: 'kW',
        rUnixTimeAt: new Date().getTime(),
      },
    };
    (SignalRHandlers as Mock).mockReturnValue({ data: mockData });

    const { result } = renderHook(() => ItLoadHandler(), { wrapper });

    expect(result.current.widgetLoader).toBe(false);
  });

  it('should generate chart options with correct data', () => {
    const mockData = {
      ITLoad: {
        value: 20,
        unit: 'MW',
        rUnixTimeAt: new Date().getTime(),
      },
    };
    (SignalRHandlers as Mock).mockReturnValue({ data: mockData });
    const colors = palette();

    const { result } = renderHook(() => ItLoadHandler(), { wrapper });

    const expectedChartOption = {
      series: [
        {
          type: 'gauge',
          min: 0,
          max: 30,
          radius: '90%',
          center: ['50%', '45%'],
          splitNumber: 6,
          axisLine: {
            lineStyle: {
              width: 20,
              color: [
                [0.45, colors.widgets.green],
                [0.55, colors.widgets.amber],
                [1, colors.widgets.red],
              ],
            },
          },
          tooltip: {
            show: false,
          },
          pointer: {
            icon: 'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z',
            length: '75%',
            width: 16,
            offsetCenter: [0, '10%'],
            itemStyle: {
              color: 'auto',
            },
          },
          axisTick: {
            distance: -20,
            length: 8,
            lineStyle: {
              color: '#fff',
              width: 1,
            },
          },
          splitLine: {
            distance: -40,
            length: 30,
            lineStyle: {
              color: '#fff',
              width: 2,
            },
          },
          axisLabel: {
            color: 'auto',
            distance: 40,
            fontSize: 13,
          },
          detail: {
            valueAnimation: true,
            formatter: '{value} MW',
            fontSize: 15,
            color: 'auto',
          },
          data: [
            {
              value: 20,
            },
          ],
        },
      ],
    };

    expect(result.current.chartOption).toEqual(expectedChartOption);
  });
});
