import { renderHook } from '@testing-library/react';
import { act } from 'react';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import { TaskDrawerHandler } from '../../../pages/planner/handlers/TaskDrawerHandler';

// Mock external dependencies
vi.mock("@dhx/gantt", () => ({
  gantt: {
    getTask: vi.fn(),
  },
}));

vi.mock("../../../components/dateFormat/DateFromat", () => ({
  getUserDateFormat: vi.fn(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      if (options?.count !== undefined) {
        return `${key}_${options.count}`;
      }
      if (options?.defaultValue) {
        return options.defaultValue;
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
vi.mock('i18next', () => ({
  t: (key: string, options?: any) => {
    if (options?.count !== undefined) {
      return `${key}_${options.count}`;
    }
    if (options?.defaultValue) {
      return options.defaultValue;
    }
    return key;
  },
}));

vi.mock("react-hook-form", () => ({
  useForm: vi.fn(),
  Controller: vi.fn(),
}));

vi.mock("@hookform/resolvers/yup", () => ({
  yupResolver: vi.fn(),
}));

import { gantt } from "@dhx/gantt";
import { getUserDateFormat } from "../../../components/dateFormat/DateFromat";
import { useForm } from "react-hook-form";

describe('TaskDrawerHandler', () => {
  const mockStatusList = [
    { id: 1, name: 'Open' },
    { id: 2, name: 'In Progress' },
    { id: 3, name: 'Completed' },
    { id: 4, name: 'Generated' },
  ];

  const mockTask = {
    id: 1,
    text: 'Test Task',
    assetName: 'Test Asset',
    assetGroup: 'Test Group',
    parent: 2,
    start_date: '2024-01-01',
    end_date: '2024-01-31',
    status: 'Open',
    statusId: 1,
    comment: 'Test comment',
    forecastStartDate: '2024-01-02',
    forecastEndDate: '2024-01-30',
    frequency: '1W',
  };

  const mockParentTask = {
    id: 2,
    text: 'Parent Asset Type',
    parent: 0,
  };

  const mockOnSave = vi.fn();
  const mockOnClose = vi.fn();
  const mockDateConstraints = [
    { frequency: "4M", days: 30 },
    { frequency: "2W", days: 14 },
    { frequency: "5Y", days: 1825 },
    { frequency: "1M", days: 10 },
  ];

  const mockFormMethods = {
    control: {},
    handleSubmit: vi.fn((fn) => fn),
    reset: vi.fn(),
    watch: vi.fn(),
    clearErrors: vi.fn(),
    formState: {
      errors: {},
      isDirty: false,
      isValid: false,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();

    (gantt.getTask as Mock).mockReturnValue(mockParentTask);
    (getUserDateFormat as Mock).mockReturnValue("DD/MM/YYYY");
    (useForm as Mock).mockReturnValue(mockFormMethods);

    mockFormMethods.reset.mockClear();
    mockFormMethods.handleSubmit.mockClear();
    mockFormMethods.watch.mockClear();
    mockFormMethods.clearErrors.mockClear();
    
    mockFormMethods.watch.mockReturnValue({
      assetType: "",
      text: "",
      assetName: "",
      startDate: undefined,
      endDate: undefined,
      status: "",
      comment: "",
    });
  });

  it('should initialize the handler with default values', () => {
    const { result } = renderHook(() => 
      TaskDrawerHandler(null, mockStatusList,"", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.control).toBeDefined();
    expect(result.current.handleSubmit).toBeDefined();
    expect(result.current.statusOptions).toBeDefined();
    expect(result.current.dateFormat).toBe("DD/MM/YYYY");
    expect(result.current.isRestricted).toBeFalsy();
    expect(result.current.repeatEnabled).toBeFalsy();
  });

  it('should populate form with task data and handle parent lookup', () => {
    const { result } = renderHook(() => 
      TaskDrawerHandler(mockTask, mockStatusList,"", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(gantt.getTask).toHaveBeenCalledWith(mockTask.parent);
    expect(result.current.formData).toBeDefined();
    expect(result.current.forecastStartDate).toEqual(new Date(mockTask.forecastStartDate));
    expect(result.current.validationDates).toBeDefined();
  });

  it('should filter out Generated status from options', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    const generatedStatus = result.current.statusOptions.find(option => 
      option.name.toLowerCase() === 'generated'
    );
    expect(generatedStatus).toBeUndefined();
    expect(result.current.statusOptions).toHaveLength(3);
    expect(result.current.statusOptions).toEqual([
      { id: 1, name: 'Open' },
      { id: 2, name: 'In Progress' },
      { id: 3, name: 'Completed' },
    ]);
  });

  it('should handle status mapping by name (case insensitive)', () => {
    const taskWithStatusName = { ...mockTask, status: 'in progress', statusId: null };
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithStatusName,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.statusOptions).toHaveLength(3);
    expect(result.current.statusOptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 1, name: 'Open' }),
        expect.objectContaining({ id: 2, name: 'In Progress' }),
        expect.objectContaining({ id: 3, name: 'Completed' })
      ])
    );
  });

  it('should handle status mapping by statusId as fallback', () => {
    const taskWithStatusId = { ...mockTask, status: 'unknown', statusId: 2 };
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithStatusId,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );

    expect(result.current.statusOptions).toHaveLength(3); 
    expect(result.current.statusOptions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 1, name: 'Open' }),
        expect.objectContaining({ id: 2, name: 'In Progress' }),
        expect.objectContaining({ id: 3, name: 'Completed' })
      ])
    );
  });

  it('should handle form submission correctly with repeat settings', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    // First set up repeat settings
    act(() => {
      result.current.handleRepeatToggleChange({
        repeatEnabled: true,
        weekOption: [1, 3, 5],
        monthOption: { type: 'date', value: 15 },
        yearOption: { month: 6, date: 15 },
      });
    });

    const formData = {
      assetType: 'Updated Asset Type',
      text: 'Updated Task',
      assetName: 'Updated Asset',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2024-02-28'),
      status: '2',
      comment: 'Updated comment',
      forecastStartDate: new Date('2024-02-02'),
      forecastEndDate: new Date('2024-02-27'),
    };

    act(() => {
      result.current.onSubmit(formData);
    });

    expect(mockOnSave).toHaveBeenCalledWith(
      expect.objectContaining({
        assetType: 'Updated Asset Type',
        text: 'Updated Task',
        assetName: 'Updated Asset',
        statusId: 2,
        status: 'In Progress',
        comment: 'Updated comment',
        repeatEnabled: true,
        weeklyChanges: [1, 3, 5],
        monthlyOptions: { type: 'date', value: 15 },
        yearlyOptions: { month: 6, date: 15 },
      })
    );
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should handle cancel action', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    act(() => {
      result.current.handleCancel();
    });
    
    expect(mockFormMethods.reset).toHaveBeenCalled();
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should handle null status list', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, null as any, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.statusOptions).toEqual([]);
  });

  it('should handle task with invalid dates', () => {
    const taskWithInvalidDates = {
      ...mockTask,
      start_date: 'invalid-date',
      end_date: 'invalid-date',
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithInvalidDates,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.formData).toBeDefined();
  });

  it('should handle assetGroup fallback when assetName is not available', () => {
    const taskWithAssetGroup = {
      ...mockTask,
      assetName: null,
      assetGroup: 'Fallback Asset Group',
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithAssetGroup,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.formData).toBeDefined();
  });

  it('should update date format on initialization', () => {
    (getUserDateFormat as Mock).mockReturnValue('MM/DD/YYYY');
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(getUserDateFormat).toHaveBeenCalled();
    expect(result.current.dateFormat).toBe('MM/DD/YYYY');
  });

  it('should handle different date formats from getUserDateFormat', () => {
    (getUserDateFormat as Mock).mockReturnValue('YYYY-MM-DD');
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.dateFormat).toBe('YYYY-MM-DD');
  });


  it('should handle task with null dates', () => {
    const taskWithNullDates = {
      ...mockTask,
      start_date: null,
      end_date: null,
      forecastStartDate: null,
      forecastEndDate: null,
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithNullDates,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.forecastStartDate).toBeUndefined();
  });

  it('should handle task with undefined dates', () => {
    const taskWithUndefinedDates = {
      ...mockTask,
      start_date: undefined,
      end_date: undefined,
      forecastStartDate: undefined,
      forecastEndDate: undefined,
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithUndefinedDates,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.forecastStartDate).toBeUndefined();
  });

  it('should handle invalid date strings gracefully', () => {
    const taskWithInvalidDates = {
      ...mockTask,
      start_date: 'invalid-date',
      end_date: 'not-a-date',
      forecastStartDate: 'bad-date',
      forecastEndDate: '2024-13-45',
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithInvalidDates,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.formData).toBeDefined();
    
    const forecastDate = result.current.forecastStartDate;
    expect(
      forecastDate === undefined || 
      (forecastDate instanceof Date && isNaN(forecastDate.getTime()))
    ).toBeTruthy();
  });

  it('should determine when to show repeat settings for different frequencies', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.shouldShowRepeatSettings('1D')).toBeFalsy();
    expect(result.current.shouldShowRepeatSettings('2D')).toBeFalsy();
    
    expect(result.current.shouldShowRepeatSettings('1W')).toBeTruthy();
    expect(result.current.shouldShowRepeatSettings('2W')).toBeTruthy();
    
    expect(result.current.shouldShowRepeatSettings('1M')).toBeTruthy();
    expect(result.current.shouldShowRepeatSettings('6M')).toBeTruthy();

    expect(result.current.shouldShowRepeatSettings('1Y')).toBeTruthy();
    expect(result.current.shouldShowRepeatSettings('2Y')).toBeTruthy();
    expect(result.current.shouldShowRepeatSettings('3Y')).toBeFalsy();
    expect(result.current.shouldShowRepeatSettings('5Y')).toBeFalsy();
  });

  it('should handle invalid frequency patterns', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.shouldShowRepeatSettings('invalid')).toBeFalsy();
    expect(result.current.shouldShowRepeatSettings('')).toBeFalsy();
    expect(result.current.shouldShowRepeatSettings(undefined)).toBeFalsy();
    expect(result.current.shouldShowRepeatSettings('1X')).toBeFalsy();
  });

  it('should extract frequency type correctly', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.getFrequencyType('1W')).toBe('weekly');
    expect(result.current.getFrequencyType('2W')).toBe('weekly');
    expect(result.current.getFrequencyType('1M')).toBe('monthly');
    expect(result.current.getFrequencyType('6M')).toBe('monthly');
    expect(result.current.getFrequencyType('1Y')).toBe('yearly');
    expect(result.current.getFrequencyType('2Y')).toBe('yearly');
    
    expect(result.current.getFrequencyType('1D')).toBe('weekly');
    expect(result.current.getFrequencyType('1Q')).toBe('weekly');
    expect(result.current.getFrequencyType(undefined)).toBe('weekly');
    expect(result.current.getFrequencyType('')).toBe('weekly');
    expect(result.current.getFrequencyType('invalid')).toBe('weekly');
  });

  it('should format frequency strings correctly', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    expect(result.current.formatFrequency('1D')).toBe('Daily Task');
    expect(result.current.formatFrequency('1W')).toBe('Weekly Task');
    expect(result.current.formatFrequency('1M')).toBe('Monthly Task');
    expect(result.current.formatFrequency('1Y')).toBe('Yearly Task');
    expect(result.current.formatFrequency(undefined)).toBe('No Frequency Specified');
    expect(result.current.formatFrequency('invalid')).toBe('invalid');
  });


  it('should handle repeat toggle changes correctly', () => {
    const { result } = renderHook(() =>
      TaskDrawerHandler(mockTask, mockStatusList, "", mockOnSave, mockOnClose, mockDateConstraints)
    );
    
    const repeatChanges = {
      repeatEnabled: true,
      weekOption: [1, 2, 3],
      monthOption: { type: 'date', value: 15 },
      yearOption: { month: 6, date: 15 },
    };

    act(() => {
      result.current.handleRepeatToggleChange(repeatChanges);
    });

    expect(result.current.repeatEnabled).toBeTruthy();
  });

  it('should calculate validation dates correctly based on frequency', () => {
    const taskWithFrequency = {
      ...mockTask,
      frequency: '1W',
      forecastStartDate: '2024-01-01',
      forecastEndDate: '2024-01-07',
    };
    
    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithFrequency,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.validationDates).toBeDefined();
    expect(result.current.validationDates.minDate).toBeDefined();
    expect(result.current.validationDates.maxDate).toBeDefined();
    expect(result.current.validationDates.minDate).toEqual(new Date('2024-01-01'));
    expect(result.current.validationDates.maxDate).toEqual(new Date('2024-01-07'));
  });

  it('should handle date calculations for weekly tasks', () => {
    const taskWith2WeekFreq = {
      ...mockTask,
      frequency: '2W',
      forecastStartDate: '2024-01-01',
      forecastEndDate: '2024-01-14',
    };

    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWith2WeekFreq,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    
    expect(result.current.validationDates.minDate).toEqual(new Date('2024-01-01'));
    expect(result.current.validationDates.maxDate).toEqual(new Date('2024-01-07'));
  });

  it('should handle date calculations for monthly tasks', () => {
    const taskWithMonthlyFreq = {
      ...mockTask,
      frequency: '3M',
      forecastStartDate: '2024-01-01',
      forecastEndDate: '2024-04-01',
    };

    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithMonthlyFreq,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );
    expect(result.current.validationDates.minDate).toEqual(new Date('2024-01-01'));
    expect(result.current.validationDates.maxDate).toEqual(new Date('2024-04-01'));
  });

  it('should handle date calculations for yearly tasks', () => {
    const taskWithYearlyFreq = {
      ...mockTask,
      frequency: '1Y',
      forecastStartDate: '2024-01-01',
      forecastEndDate: '2025-01-01',
    };

    const { result } = renderHook(() =>
      TaskDrawerHandler(
        taskWithYearlyFreq,
        mockStatusList,
        "",
        mockOnSave,
        mockOnClose,
        mockDateConstraints
      )
    );

    expect(result.current.validationDates.minDate).toEqual(new Date('2024-01-01'));
    expect(result.current.validationDates.maxDate).toEqual(new Date('2025-01-01'));
  });
});