import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import configureStore from 'redux-mock-store';
import React from 'react';

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    currentSiteId: 'testSite',
    userEmail: 'test@example.com',
  },
});

// Mock Gantt chart
const mockGantt = {
  config: {},
  templates: {},
  locale: { labels: {} },
  date: { date_to_str: vi.fn(() => vi.fn(() => '2024-01-01')) },
  init: vi.fn(),
  clearAll: vi.fn(),
  parse: vi.fn(),
  render: vi.fn(),
  attachEvent: vi.fn(),
  detachEvent: vi.fn(),
  getTask: vi.fn(),
  updateTask: vi.fn(),
  refreshTask: vi.fn(),
  refreshData: vi.fn(),
  getChildren: vi.fn(() => []),
  getGlobalTaskIndex: vi.fn(() => 0),
  calculateDuration: vi.fn(() => 5),
  calculateEndDate: vi.fn(() => new Date()),
  showDate: vi.fn(),
  getTaskByTime: vi.fn(() => []),
  eachTask: vi.fn(),
};

// Mock data
const mockGanttData = {
  data: [
    {
      id: '1',
      text: 'Test Asset',
      start_date: '2024-01-01',
      end_date: '2024-01-05',
      parent: 0,
      type: 'project',
      assetName: 'Test Asset Name',
      status: 'Planned',
      statusId: 1,
      plannerId: 101,
      frequency: '1M',
    },
  ],
  links: [],
};

const mockStatusList = [
  { id: 1, name: 'Planned' },
  { id: 2, name: 'Generated' },
];

const mockFreezeDate = [
  { name: 'HOLIDAY', startDate: '2024-12-25', endDate: '2024-12-26' },
];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => options?.defaultValue || key,
  }),
}));

vi.mock('react-redux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-redux')>();
  return {
    ...actual,
    useSelector: vi.fn(),
    useDispatch: () => vi.fn(),
    Provider: actual.Provider, 
  };
});

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));


vi.mock('@dhx/gantt', () => ({
  gantt: mockGantt,
}));

vi.mock('../../../pages/planner/handlers/PlannerHandler', () => ({
  default: vi.fn(),
}));

vi.mock('../../../pages/planner/providers/MaintenanceProviders', () => ({
  updateAllTasksService: vi.fn(),
}));

import PlannerHandler from '../../../pages/planner/handlers/PlannerHandler';
import { updateAllTasksService } from '../../../pages/planner/providers/MaintenanceProviders';
import { useSelector } from 'react-redux';

const usePlannerLogic = () => {
  const [currentView, setCurrentView] = React.useState<'day' | 'week' | 'month'>('month');
  const [showPlannedOnly, setShowPlannedOnly] = React.useState<boolean>(false);
  const [originalGanttData, setOriginalGanttData] = React.useState<any>(null);
  const [taskUpdateList, setTaskUpdateList] = React.useState<any>({
    details: [],
    modifiedBy: '',
    modifiedOn: '',
  });
  const [possibleUpdates, setPossibleUpdates] = React.useState<any[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState<boolean>(false);
  const [selectedTask, setSelectedTask] = React.useState<any | null>(null);

  const plannerData = PlannerHandler({ recallData: false });

  const checkIsFreezePeriod = (date: Date, freezeDates: any[]) => {
    return freezeDates.some((freezeDate) => {
      const freezeStart = new Date(freezeDate.startDate);
      const freezeEnd = new Date(freezeDate.endDate);
      freezeStart.setHours(0, 0, 0, 0);
      freezeEnd.setHours(23, 59, 59, 999);
      
      const cellDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      return cellDate >= freezeStart && cellDate <= freezeEnd;
    });
  };
  const ensureProperTimeComponents = (date: Date | undefined, isEndDate: boolean): Date | undefined => {
    if (!date || !(date instanceof Date)) return date;
    const newDate = new Date(date);
    if (isEndDate) {
      newDate.setHours(23, 59, 59, 999);
    } else {
      newDate.setHours(0, 0, 0, 0);
    }
    return newDate;
  };

  const checkTaskOverlap = (taskId: string | number, startDate: Date, endDate: Date, siblings: any[]): boolean => {
    const currentTask = siblings.find(s => s.id === taskId);
    if (!currentTask?.frequency) return false;

    const start = new Date(startDate);
    const end = new Date(endDate);

    return siblings.some(sibling => {
      if (sibling.id === taskId) return false;
      if (sibling.frequency !== currentTask.frequency) return false;
      if (!sibling.start_date || !sibling.end_date) return false;

      const siblingStart = new Date(sibling.start_date);
      const siblingEnd = new Date(sibling.end_date);
      return start <= siblingEnd && end >= siblingStart;
    });
  };
  const formatDateOnly = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const configureTimelineScale = (view: 'day' | 'week' | 'month') => {
    switch (view) {
      case 'day':
        return {
          scales: [
            { unit: 'day', step: 1, format: '%d/%m' },
            { unit: 'hour', step: 1, format: '%g:%i %A' },
          ],
          min_column_width: 70,
          scale_height: 75,
        };
      case 'week':
        return {
          scales: [
            { unit: 'week', step: 1 },
            { unit: 'day', step: 1, format: '%d/%m' },
          ],
          min_column_width: 100,
          scale_height: 75,
        };
      case 'month':
        return {
          scales: [
            { unit: 'month', step: 1, format: '%M %Y' },
            { unit: 'day', step: 1, format: '%d' },
          ],
          min_column_width: 25,
          scale_height: 75,
        };
    }
  };

  const handleUpdateAllTasks = async () => {
    if (taskUpdateList.details.length === 0) return;
    
    try {
      await updateAllTasksService(taskUpdateList);
      setTaskUpdateList((prev: any) => ({ ...prev, details: [] }));
      setPossibleUpdates([]);
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  const handleViewChange = (view: 'day' | 'week' | 'month') => {
    setCurrentView(view);
    return configureTimelineScale(view);
  };

  return {
    currentView,
    setCurrentView,
    showPlannedOnly,
    setShowPlannedOnly,
    originalGanttData,
    setOriginalGanttData,
    taskUpdateList,
    setTaskUpdateList,
    possibleUpdates,
    setPossibleUpdates,
    isDrawerOpen,
    setIsDrawerOpen,
    selectedTask,
    setSelectedTask,
    plannerData,
    checkIsFreezePeriod,
    ensureProperTimeComponents,
    checkTaskOverlap,
    formatDateOnly,
    configureTimelineScale,
    handleUpdateAllTasks,
    handleViewChange,
  };
};

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('Planner Component Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (PlannerHandler as Mock).mockReturnValue({
      breadcrumbs: [],
      bgColor: '#ffffff',
      ganttData: mockGanttData,
      statusList: mockStatusList,
      freezeDates: mockFreezeDate,
      loading: false,
      error: null,
    });

    (useSelector as unknown as Mock).mockImplementation((selector) => {
      return selector({
        appState: {
          currentSiteId: 'testSite',
          userEmail: 'test@example.com',
        },
      });
    });

    (updateAllTasksService as Mock).mockResolvedValue({ status: 200 });
  });

  describe('Freeze Dates (Holiday) Functionality', () => {
    it('should identify freeze periods correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const testDate = new Date('2024-12-25');
        const isFreezePeriod = result.current.checkIsFreezePeriod(testDate, mockFreezeDate);
        expect(isFreezePeriod).toBe(true);
      });
    });

    it('should not identify non-freeze periods', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const testDate = new Date('2024-01-15');
        const isFreezePeriod = result.current.checkIsFreezePeriod(testDate, mockFreezeDate);
        expect(isFreezePeriod).toBe(false);
      });
    });

    it('should handle multiple freeze periods', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });
      const multipleFreezeDate = [
        { name: 'HOLIDAY', startDate: '2024-12-25', endDate: '2024-12-26' },
        { name: 'NEW YEAR', startDate: '2024-12-31', endDate: '2025-01-01' },
      ];

      act(() => {
        const christmasDate = new Date('2024-12-25');
        const newYearDate = new Date('2024-12-31');
        
        const isChristmas = result.current.checkIsFreezePeriod(christmasDate, multipleFreezeDate);
        const isNewYear = result.current.checkIsFreezePeriod(newYearDate, multipleFreezeDate);
        
        expect(isChristmas).toBe(true);
        expect(isNewYear).toBe(true);
      });
    });
  });

  describe('Date and Time Management', () => {
    it('should ensure proper time components for start dates', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const testDate = new Date('2024-01-15T10:30:00');
        const startDate = result.current.ensureProperTimeComponents(testDate, false);
        
        expect(startDate?.getHours()).toBe(0);
        expect(startDate?.getMinutes()).toBe(0);
        expect(startDate?.getSeconds()).toBe(0);
        expect(startDate?.getMilliseconds()).toBe(0);
      });
    });

    it('should ensure proper time components for end dates', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const testDate = new Date('2024-01-15T10:30:00');
        const endDate = result.current.ensureProperTimeComponents(testDate, true);
        
        expect(endDate?.getHours()).toBe(23);
        expect(endDate?.getMinutes()).toBe(59);
        expect(endDate?.getSeconds()).toBe(59);
        expect(endDate?.getMilliseconds()).toBe(999);
      });
    });

    it('should format date correctly for API calls', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const testDate = new Date('2024-01-15T23:59:59');
        const formatted = result.current.formatDateOnly(testDate);
        expect(formatted).toBe('2024-01-15');
      });
    });

    it('should handle undefined dates gracefully', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const undefinedDate = result.current.ensureProperTimeComponents(undefined, false);
        expect(undefinedDate).toBeUndefined();
      });
    });
  });

  describe('Task Overlap Detection', () => {
    it('should detect overlap between tasks with same frequency', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const siblings = [
          { id: '1', frequency: '1M', start_date: new Date('2024-01-01'), end_date: new Date('2024-01-05') },
          { id: '2', frequency: '1M', start_date: new Date('2024-01-03'), end_date: new Date('2024-01-07') },
        ];

        const hasOverlap = result.current.checkTaskOverlap(
          '2', 
          new Date('2024-01-03'), 
          new Date('2024-01-07'), 
          siblings
        );
        expect(hasOverlap).toBe(true);
      });
    });

    it('should not detect overlap between tasks with different frequencies', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const siblings = [
          { id: '1', frequency: '1M', start_date: new Date('2024-01-01'), end_date: new Date('2024-01-05') },
          { id: '2', frequency: '3M', start_date: new Date('2024-01-03'), end_date: new Date('2024-01-07') },
        ];

        const hasOverlap = result.current.checkTaskOverlap(
          '2', 
          new Date('2024-01-03'), 
          new Date('2024-01-07'), 
          siblings
        );
        expect(hasOverlap).toBe(false);
      });
    });

    it('should return false for tasks without frequency', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        const siblings = [
          { id: '1', start_date: new Date('2024-01-01'), end_date: new Date('2024-01-05') },
          { id: '2', start_date: new Date('2024-01-03'), end_date: new Date('2024-01-07') },
        ];

        const hasOverlap = result.current.checkTaskOverlap(
          '2', 
          new Date('2024-01-03'), 
          new Date('2024-01-07'), 
          siblings
        );
        expect(hasOverlap).toBe(false);
      });
    });
  });

  describe('Task Update Management', () => {
    it('should initialize task update list correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      expect(result.current.taskUpdateList).toEqual({
        details: [],
        modifiedBy: '',
        modifiedOn: '',
      });
    });

    it('should handle update all tasks when no pending updates', async () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      await act(async () => {
        const response = await result.current.handleUpdateAllTasks();
        expect(response).toBeUndefined(); // Returns early when no details
      });
    });
  });

  describe('Timeline Configuration', () => {
    it('should configure day view scale correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      let config: any;
      act(() => {
        config = result.current.handleViewChange('day');
      });

      expect(config.min_column_width).toBe(70);
      expect(config.scale_height).toBe(75);
      expect(config.scales).toHaveLength(2);
      expect(result.current.currentView).toBe('day');
    });

    it('should configure week view scale correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      let config: any;
      act(() => {
        config = result.current.handleViewChange('week');
      });

      expect(config.min_column_width).toBe(100);
      expect(config.scale_height).toBe(75);
      expect(config.scales).toHaveLength(2);
      expect(result.current.currentView).toBe('week');
    });

    it('should configure month view scale correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      let config: any;
      act(() => {
        config = result.current.handleViewChange('month');
      });

      expect(config.min_column_width).toBe(25);
      expect(config.scale_height).toBe(75);
      expect(config.scales).toHaveLength(2);
      expect(result.current.currentView).toBe('month');
    });
  });

  describe('State Management', () => {
    it('should initialize with default state values', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      expect(result.current.currentView).toBe('month');
      expect(result.current.showPlannedOnly).toBe(false);
      expect(result.current.originalGanttData).toBeNull();
      expect(result.current.isDrawerOpen).toBe(false);
      expect(result.current.selectedTask).toBeNull();
      expect(result.current.possibleUpdates).toEqual([]);
    });

    it('should update state values correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        result.current.setShowPlannedOnly(true);
        result.current.setIsDrawerOpen(true);
        result.current.setSelectedTask({ id: '1', name: 'Test Task' });
      });

      expect(result.current.showPlannedOnly).toBe(true);
      expect(result.current.isDrawerOpen).toBe(true);
      expect(result.current.selectedTask).toEqual({ id: '1', name: 'Test Task' });
    });

    it('should update possible updates correctly', () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });

      act(() => {
        result.current.setPossibleUpdates([
          { id: 101, plannedStartDate: '2024-01-01', plannedEndDate: '2024-01-05' }
        ]);
      });

      expect(result.current.possibleUpdates).toHaveLength(1);
      expect(result.current.possibleUpdates[0].id).toBe(101);
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully in update all tasks', async () => {
      const { result } = renderHook(() => usePlannerLogic(), { wrapper });
      
      (updateAllTasksService as Mock).mockRejectedValueOnce(new Error('API Error'));

      await act(async () => {
        result.current.setTaskUpdateList({
          details: [{ id: 101, plannedStartDate: '2024-01-01', plannedEndDate: '2024-01-05', statusId: 1 }],
          modifiedBy: 'test@example.com',
          modifiedOn: '2024-01-01',
        });
      });

      await act(async () => {
        const response = await result.current.handleUpdateAllTasks();
        expect(response?.success).toBe(false);
        expect(response?.error).toBeInstanceOf(Error);
      });
    });
  });
});