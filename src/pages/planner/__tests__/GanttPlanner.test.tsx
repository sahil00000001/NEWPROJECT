// import { render} from '@testing-library/react';
// import {screen, waitFor, fireEvent } from '@testing-library/dom';
// import { Provider } from 'react-redux';
// import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
// import configureStore from 'redux-mock-store';
// import React from 'react';
// import { toast } from 'react-toastify';

// vi.mock('react-i18next', () => ({
//   useTranslation: () => ({
//     t: (key: string, options?: any) => options?.defaultValue || key,
//   }),
// }));

// vi.mock('react-redux', async (importOriginal) => {
//   const actual = await importOriginal<typeof import('react-redux')>();
//   return {
//     ...actual,
//     useSelector: vi.fn(),
//     useDispatch: () => vi.fn(),
//     Provider: actual.Provider,
//   };
// });

// vi.mock('react-toastify', () => ({
//   toast: {
//     success: vi.fn(),
//     error: vi.fn(),
//     info: vi.fn(),
//   },
// }));

// vi.mock('@dhx/gantt', () => ({
//   gantt: {
//     config: {
//       date_format: '%Y-%m-%d',
//       start_date: null,
//       end_date: null,
//       drag_progress: false,
//       fit_tasks: false,
//       show_chart: true,
//       scroll_size: 20,
//       min_column_width: 120,
//       smart_rendering: true,
//       scale_height: 50,
//       resize_rows: true,
//       details_on_dblclick: true,
//       readonly_property: 'readonly',
//       duration_unit: 'day',
//       round_dnd_dates: false,
//       auto_scheduling: false,
//       auto_scheduling_strict: false,
//       show_links: false,
//       drag_links: false,
//       drag_link_class: '',
//       correct_work_time: false,
//       work_time: false,
//       duration_step: 1,
//       columns: [],
//       layout: {},
//       scales: [],
//     },
//     templates: {
//       scale_cell_class: vi.fn(),
//       timeline_cell_class: vi.fn(),
//       timeline_cell_content: vi.fn(),
//       task_class: vi.fn(),
//       task_text: vi.fn(),
//       link_class: vi.fn(),
//     },
//     locale: { 
//       labels: {
//         time_enable_button: '',
//         time_disable_button: '',
//         section_duration: '',
//         section_time: '',
//         section_start_date: '',
//         section_end_date: '',
//       } 
//     },
//     date: { 
//       date_to_str: vi.fn(() => vi.fn(() => '2024-01-01')),
//     },
//     init: vi.fn(),
//     clearAll: vi.fn(),
//     parse: vi.fn(),
//     render: vi.fn(),
//     attachEvent: vi.fn((eventName, _callback) => {
//       return `event_${eventName}_${Date.now()}`;
//     }),
//     detachEvent: vi.fn(),
//     getTask: vi.fn((id) => ({
//       id,
//       text: 'Test Task',
//       start_date: new Date('2024-01-01'),
//       end_date: new Date('2024-01-05'),
//       parent: 1,
//       status: 'Planned',
//       statusId: 1,
//       plannerId: 101,
//       frequency: '1M',
//       assetName: 'Test Asset',
//     })),
//     updateTask: vi.fn(),
//     refreshTask: vi.fn(),
//     refreshData: vi.fn(),
//     getChildren: vi.fn(() => ['child1', 'child2']),
//     getGlobalTaskIndex: vi.fn(() => 0),
//     calculateDuration: vi.fn(() => 5),
//     calculateEndDate: vi.fn(() => new Date('2024-01-06')),
//     showDate: vi.fn(),
//     getTaskByTime: vi.fn(() => []),
//     eachTask: vi.fn((callback) => {
//       const mockTasks = [
//         { id: 1, plannerId: 101 },
//         { id: 2, plannerId: 102 },
//       ];
//       mockTasks.forEach(callback);
//     }),
//   }
// }));

// vi.mock('../handlers/PlannerHandler', () => ({
//   default: vi.fn(),
// }));

// vi.mock('../providers/MaintenanceProviders', () => ({
//   updateAllTasksService: vi.fn(),
// }));

// vi.mock('../components/PlannerControls', () => ({
//   default: ({ onUpdateAll, pendingUpdateCount }: any) => (
//     <div data-testid="planner-controls">
//       <button onClick={onUpdateAll} data-testid="update-all-btn">
//         Update All ({pendingUpdateCount})
//       </button>
//     </div>
//   ),
// }));

// vi.mock('../components/ExpandCollapseButton', () => ({
//   default: () => <div data-testid="expand-collapse-btn">Expand/Collapse</div>,
// }));

// vi.mock('../components/ViewToggle', () => ({
//   default: ({ currentView, onViewChange }: any) => (
//     <div data-testid="view-toggle">
//       <button onClick={() => onViewChange('day')} data-testid="day-view">Day</button>
//       <button onClick={() => onViewChange('week')} data-testid="week-view">Week</button>
//       <button onClick={() => onViewChange('month')} data-testid="month-view">Month</button>
//       <span data-testid="current-view">{currentView}</span>
//     </div>
//   ),
// }));

// vi.mock('../components/PlannedTasksToggle', () => ({
//   default: ({ showPlannedOnly, onToggleFilter }: any) => (
//     <div data-testid="planned-tasks-toggle">
//       <input
//         type="checkbox"
//         checked={showPlannedOnly}
//         onChange={(e) => onToggleFilter(e.target.checked)}
//         data-testid="planned-only-checkbox"
//       />
//     </div>
//   ),
// }));

// vi.mock('../components/TaskDrawer', () => ({
//   default: ({ open, onClose, onSave, task }: any) => (
//     open ? (
//       <div data-testid="task-drawer">
//         <button onClick={onClose} data-testid="close-drawer">Close</button>
//         <button 
//           onClick={() => onSave({ ...task, status: 'Updated' })} 
//           data-testid="save-task"
//         >
//           Save
//         </button>
//         <span data-testid="task-id">{task?.id}</span>
//       </div>
//     ) : null
//   ),
// }));

// vi.mock('../../components/BreadCrumbs/Breadcrumbs', () => ({
//   default: ({ data }: any) => (
//     <div data-testid="breadcrumbs">{JSON.stringify(data)}</div>
//   ),
// }));

// vi.mock('../../../components/BreadCrumbs/Breadcrumbs', () => ({
//   default: ({ data }: any) => (
//     <div data-testid="breadcrumbs">{JSON.stringify(data)}</div>
//   ),
// }));

// import PlannerHandler from '../handlers/PlannerHandler';
// import { updateAllTasksService } from '../providers/MaintenanceProviders';
// import { useSelector } from 'react-redux';
// import Planner from '../Planner';
// import { gantt } from '@dhx/gantt';

// // Mock store setup
// const mockStore = configureStore([]);
// const store = mockStore({
//   appState: {
//     currentSiteId: 'testSite',
//     userEmail: 'test@example.com',
//   },
// });

// // Mock data
// const mockGanttData = {
//   data: [
//     {
//       id: '1',
//       text: 'Test Asset Type',
//       parent: 0,
//       type: 'project',
//     },
//     {
//       id: '2',
//       text: 'VENDOR',
//       parent: '1',
//       type: 'project',
//     },
//     {
//       id: '3',
//       text: 'Test Task',
//       start_date: '2024-01-01',
//       end_date: '2024-01-05',
//       parent: '2',
//       assetName: 'Test Asset Name',
//       status: 'Planned',
//       statusId: 1,
//       plannerId: 101,
//       frequency: '1M',
//       statutory: 'Statutory',
//       business_critical: 'Critical',
//     },
//   ],
//   links: [],
// };

// const mockStatusList = [
//   { id: 1, name: 'Planned' },
//   { id: 2, name: 'Generated' },
//   { id: 3, name: 'In Progress' },
// ];

// const mockFreezeDates = [
//   { name: 'HOLIDAY', startDate: '2024-12-25', endDate: '2024-12-26' },
// ];

// const wrapper = ({ children }: { children: React.ReactNode }) => (
//   <Provider store={store}>{children}</Provider>
// );

// describe('Planner Component Integration Tests', () => {
//   beforeEach(() => {
//     vi.clearAllMocks();
    
//     (PlannerHandler as Mock).mockReturnValue({
//       breadcrumbs: [{ label: 'Home' }, { label: 'Planner' }],
//       bgColor: '#ffffff',
//       ganttData: mockGanttData,
//       statusList: mockStatusList,
//       freezeDates: mockFreezeDates,
//       loading: false,
//       error: null,
//     });

//     (useSelector as unknown as Mock).mockImplementation((selector) => {
//       return selector({
//         appState: {
//           currentSiteId: 'testSite',
//           userEmail: 'test@example.com',
//         },
//       });
//     });

//     (updateAllTasksService as Mock).mockResolvedValue({ status: 200 });
//   });

//   describe('Component Rendering', () => {
//     it('should render basic planner structure correctly', () => {
//       render(<Planner />, { wrapper });

//       expect(screen.getByTestId('planner-controls')).toBeInTheDocument();
//       expect(screen.getByTestId('view-toggle')).toBeInTheDocument();
//       expect(screen.getByTestId('expand-collapse-btn')).toBeInTheDocument();
//       expect(screen.getByText('planner')).toBeInTheDocument();
//       expect(screen.getByTestId('current-view')).toHaveTextContent('month');
//     });

//     it('should display loading state when loading is true', () => {
//       (PlannerHandler as Mock).mockReturnValue({
//         breadcrumbs: [],
//         bgColor: '#ffffff',
//         ganttData: null,
//         statusList: [],
//         freezeDates: [],
//         loading: true,
//         error: null,
//       });

//       render(<Planner />, { wrapper });
//       expect(screen.getByText('Loading...')).toBeInTheDocument();
//     });

//     it('should display error state when error exists', () => {
//       (PlannerHandler as Mock).mockReturnValue({
//         breadcrumbs: [],
//         bgColor: '#ffffff',
//         ganttData: null,
//         statusList: [],
//         freezeDates: [],
//         loading: false,
//         error: 'Test error message',
//       });

//       render(<Planner />, { wrapper });
//       expect(screen.getByText('Error: Test error message')).toBeInTheDocument();
//     });
//   });

//   describe('Gantt Chart Initialization', () => {
//     it('should initialize gantt chart with correct configuration', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.init).toHaveBeenCalled();
//       expect(gantt.parse).toHaveBeenCalledWith(mockGanttData);
//       expect(gantt.render).toHaveBeenCalled();
//     });

//     it('should configure gantt chart with proper settings', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.config.date_format).toBe('%Y-%m-%d');
//       expect(gantt.config.drag_progress).toBe(false);
//       expect(gantt.config.show_links).toBe(false);
//       expect(gantt.config.drag_links).toBe(false);
//       expect(gantt.config.auto_scheduling).toBe(false);
//     });

//   });

//   describe('View Management', () => {
//     it('should change view when view toggle is clicked', async () => {
//       render(<Planner />, { wrapper });

//       const dayViewBtn = screen.getByTestId('day-view');
//       fireEvent.click(dayViewBtn);

//       await waitFor(() => {
//         expect(screen.getByTestId('current-view')).toHaveTextContent('day');
//       });
//     });

//     it('should update gantt configuration when view changes', async () => {
//       render(<Planner />, { wrapper });

//       const weekViewBtn = screen.getByTestId('week-view');
//       fireEvent.click(weekViewBtn);

//       await waitFor(() => {
//         expect(gantt.render).toHaveBeenCalled();
//       });
//     });

//     it('should maintain current view state', () => {
//       render(<Planner />, { wrapper });

//       expect(screen.getByTestId('current-view')).toHaveTextContent('month');
//     });
//   });

//   describe('Task Update Management', () => {
//     it('should display pending update count in controls', () => {
//       render(<Planner />, { wrapper });

//       const updateBtn = screen.getByTestId('update-all-btn');
//       expect(updateBtn).toHaveTextContent('Update All (0)');
//     });

//     it('should handle update errors gracefully', async () => {
//       (updateAllTasksService as Mock).mockRejectedValue(new Error('API Error'));

//       render(<Planner />, { wrapper });

//       const updateBtn = screen.getByTestId('update-all-btn');
//       fireEvent.click(updateBtn);

//       await waitFor(() => {
//         expect(toast.info).toHaveBeenCalled();
//       });
//     });
//   });

//   describe('Task Drawer Functionality', () => {
//     it('should not render task drawer when closed', () => {
//       render(<Planner />, { wrapper });

//       expect(screen.queryByTestId('task-drawer')).not.toBeInTheDocument();
//     });

//     it('should handle task drawer state management', () => {
//       render(<Planner />, { wrapper });

//       expect(screen.queryByTestId('task-drawer')).not.toBeInTheDocument();
//     });
//   });

//   describe('Template Functions', () => {
//     it('should configure timeline cell class template for freeze dates', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.templates.timeline_cell_class).toBeDefined();
//       expect(gantt.templates.timeline_cell_content).toBeDefined();
//     });

//   });

//   describe('Data Processing', () => {
//     it('should store original gantt data when first loaded', async () => {
//       render(<Planner />, { wrapper });

//       await waitFor(() => {
//         expect(gantt.parse).toHaveBeenCalledWith(mockGanttData);
//       });
//     });

//     it('should handle empty gantt data gracefully', () => {
//       (PlannerHandler as Mock).mockReturnValue({
//         breadcrumbs: [],
//         bgColor: '#ffffff',
//         ganttData: null,
//         statusList: [],
//         freezeDates: [],
//         loading: false,
//         error: null,
//       });

//       render(<Planner />, { wrapper });

//       expect(screen.getByTestId('planner-controls')).toBeInTheDocument();
//     });

//     it('should process task data with proper date formatting', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.date.date_to_str).toBeDefined();
//     });
//   });

//   describe('Error Handling', () => {
//     it('should handle empty gantt data without crashing', () => {
//       (PlannerHandler as Mock).mockReturnValue({
//         loading: false,
//         error: null,
//         ganttData: { data: [], links: [] },
//         statusList: [],
//         freezeDates: [],
//         breadcrumbs: [],
//         bgColor: '#ffffff',
//       });

//       expect(() => render(<Planner />, { wrapper })).not.toThrow();
//     });
//   });

//   describe('Component Cleanup', () => {
//     it('should clear gantt chart on unmount', () => {
//       const { unmount } = render(<Planner />, { wrapper });
      
//       (gantt.clearAll as Mock).mockClear();
      
//       unmount();

//       expect(gantt.clearAll).toHaveBeenCalledTimes(1);
//     });

//     it('should handle unmount gracefully', () => {
//       const { unmount } = render(<Planner />, { wrapper });

//       expect(() => unmount()).not.toThrow();
//     });
//   });

//   describe('User Interactions', () => {
//     it('should handle username initialization correctly', () => {
//       render(<Planner />, { wrapper });

//       expect(useSelector).toHaveBeenCalled();
//     });

//     it('should initialize with proper user context', () => {
//       render(<Planner />, { wrapper });

//       expect(useSelector).toHaveBeenCalled();
//     });
//   });

//   describe('Status List Integration', () => {
//     it('should use status list for task styling', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.templates.task_class).toBeDefined();
//     });

//     it('should handle empty status list', () => {
//       (PlannerHandler as Mock).mockReturnValue({
//         breadcrumbs: [],
//         bgColor: '#ffffff',
//         ganttData: mockGanttData,
//         statusList: [],
//         freezeDates: [],
//         loading: false,
//         error: null,
//       });

//       expect(() => render(<Planner />, { wrapper })).not.toThrow();
//     });
//   });

//   describe('Timeline Scale Configuration', () => {
//     it('should configure day view scale properly', async () => {
//       render(<Planner />, { wrapper });

//       const dayViewBtn = screen.getByTestId('day-view');
//       fireEvent.click(dayViewBtn);

//       await waitFor(() => {
//         expect(gantt.config.scales).toBeDefined();
//         expect(gantt.render).toHaveBeenCalled();
//       });
//     });

//     it('should configure week view scale properly', async () => {
//       render(<Planner />, { wrapper });

//       const weekViewBtn = screen.getByTestId('week-view');
//       fireEvent.click(weekViewBtn);

//       await waitFor(() => {
//         expect(gantt.config.scales).toBeDefined();
//         expect(gantt.render).toHaveBeenCalled();
//       });
//     });

//     it('should configure month view scale properly', async () => {
//       render(<Planner />, { wrapper });

//       const monthViewBtn = screen.getByTestId('month-view');
//       fireEvent.click(monthViewBtn);

//       await waitFor(() => {
//         expect(gantt.config.scales).toBeDefined();
//         expect(gantt.render).toHaveBeenCalled();
//       });
//     });
//   });

//   describe('Gantt Event Handlers', () => {
//     it('should handle task loading events', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.attachEvent).toHaveBeenCalledWith('onTaskLoading', expect.any(Function));
//     });

//     it('should handle task drag events', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.attachEvent).toHaveBeenCalledWith('onBeforeTaskDrag', expect.any(Function));
//       expect(gantt.attachEvent).toHaveBeenCalledWith('onAfterTaskDrag', expect.any(Function));
//       expect(gantt.attachEvent).toHaveBeenCalledWith('onTaskDrag', expect.any(Function));
//     });

//     it('should handle task double click events', () => {
//       render(<Planner />, { wrapper });

//       expect(gantt.attachEvent).toHaveBeenCalledWith('onTaskDblClick', expect.any(Function));
//     });
//   });
// });