import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import configureStore from 'redux-mock-store';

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

// Mock API responses
const mockWorkflowListResponse = {
  data: {
    workflows: [
      {
        id: '1',
        name: 'Test Workflow',
        versionNumber: '1.0',
        normalisedName: 'test-workflow',
        createdBy: 'test-user',
        filePath: '/test/path',
      },
    ],
  },
};

const mockEmptyWorkflowListResponse = {
  data: {
    workflows: [],
  },
};

const mockWorkflowColumnResponse = {
  data: JSON.stringify({
    name: true,
    versionNumber: true,
    normalisedName: true,
    createdBy: true,
  }),
};

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      changeLanguage: vi.fn(),
    },
  }),
  initReactI18next: {
    type: 'backend',
    init: vi.fn(),
  },
}));

// Mock the providers - using direct module path
vi.mock('../../../pages/workflow/providers/WorkflowProviders', () => ({
  WorkFlowList: vi.fn(),
  DeleteWorkflow: vi.fn(),
  UpdateWorkflowColumn: vi.fn(),
  WorkflowColumn: vi.fn(),
  formatFilePathsInResponse: vi.fn()
}));

// Import the component and providers after setting up mocks
import WorkflowHandler from '../../../pages/workflow/handlers/WorkflowHandlers';
import { 
  WorkFlowList, 
  DeleteWorkflow, 
  UpdateWorkflowColumn, 
  WorkflowColumn, 
  // formatFilePathsInResponse
} from '../../../pages/workflow/providers/WorkflowProviders';

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('WorkflowHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mock implementations using the imported mocked functions
    (WorkFlowList as Mock).mockResolvedValue(mockWorkflowListResponse);
    (DeleteWorkflow as Mock).mockResolvedValue({ status: 204 });
    (UpdateWorkflowColumn as Mock).mockResolvedValue({ status: 200 });
    (WorkflowColumn as Mock).mockResolvedValue(mockWorkflowColumnResponse);
  });

  it('should fetch and update workflow list on initialization', async () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
    await act(async () => {
      await result.current.getWorkflowList();
    });

    expect(WorkFlowList).toHaveBeenCalledWith(
      expect.objectContaining({
        siteName: 'testSite',
      })
    );
    expect(result.current.tableInfo.data).toEqual(
      mockWorkflowListResponse.data.workflows
    );
  });

  it('should handle delete workflow operation', async () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });

    const workflowToDelete = { id: '1' };
    act(() => {
      result.current.handleDelete(workflowToDelete);
    });

    expect(result.current.deleteDialogOpen).toBe(true);

    // Mock the WorkFlowList response to return an empty list after deletion
    (WorkFlowList as Mock).mockResolvedValueOnce(mockEmptyWorkflowListResponse);

    await act(async () => {
      await result.current.handleDeleteSite();
    });

    expect(DeleteWorkflow).toHaveBeenCalledWith('1');
    expect(result.current.deleteDialogOpen).toBe(false);
    expect(result.current.tableInfo.data).toEqual([]);
  });
  
  // it('should set initial value correctly when handleAdd is called', () => {
  //   const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
  //   const Intial_Value = { id: 0, name: '', filePath: 'ƒ' };
    
  //   act(() => {
  //     result.current.handleEdit(Intial_Value);
  //   });
  
  //   expect(result.current.initialValue).toEqual({
  //     id: 0,
  //     name: '',
  //     filePath: 'ƒ',
  //   });
  // });
  // it('should set initial value correctly when handleEdit is called', () => {
  //   const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
  //   const rowToEdit = { id: 0, name: '', filePath: 'ƒ' };
    
  //   act(() => {
  //     result.current.handleEdit(rowToEdit);
  //   });
  
  //   expect(result.current.initialValue).toEqual({
  //     id: 0,
  //     name: '',
  //     filePath: 'ƒ',
  //   });
  // });
  it('should update workflow column correctly when handleWorkflowColumn is called', async () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
    const newColumnData = {
      name: true,
      versionNumber: false,
      normalisedName: true,
      createdBy: true,
    };
  
    // Simulating the UpdateWorkflowColumn mock
    (UpdateWorkflowColumn as Mock).mockResolvedValueOnce({ status: 200 });
  
    await act(async () => {
      await result.current.handleWorkflowColumn(newColumnData);
    });
  
    // Verify API was called with correct payload
    expect(UpdateWorkflowColumn).toHaveBeenCalledWith(
      {
        type: 'Workflow',
        siteName: 'testSite',
        columnJson: JSON.stringify(newColumnData),
      },
      {
        showLoader: false,
        showToastOn404: false,
      }
    );
  
    // Verify the selectedColumn state is updated
    expect(result.current.selectedColumn).toEqual(newColumnData);
  });

  it('initializes and opens the drawer when handleAdd is called', () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
    act(() => {
      result.current.handleAdd(true);
    });
  
    // Verify that initialValue is set to INITIAL_WORKFLOW_DATA
    expect(result.current.initialValue).toEqual({
      id: 0,
      name: '',
      file: expect.any(Function),
    });
  
    // Verify that the drawer is open
    expect(result.current.drawerOpen).toBe(true);
  });

  it('should generate breadcrumbs correctly based on translations', () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
    // Expected breadcrumb structure
    const expectedBreadcrumbs = [
      {
        parent: 'Home',
        parentPath: '/home',
        isActive: true,
        children: [
          {
            value: 'Tickets',
            path: '#',
            isActive: false,
          },
          {
            value: 'name',
            path: '/administration/workflow',
            isActive: false,
          },
        ],
      },
    ];
  
    expect(result.current.breadcrumbs).toEqual(expectedBreadcrumbs);
  });
  // it('should display error when delete workflow operation fails', async () => {
  //   const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
  //   const workflowToDelete = { id: '1' };
  
  //   // Simulating a failed delete response
  //   (DeleteWorkflow as Mock).mockRejectedValueOnce({ status: 500 });
  
  //   act(() => {
  //     result.current.handleDelete(workflowToDelete);
  //   });
  
  //   expect(result.current.deleteDialogOpen).toBe(true);
  
  //   await act(async () => {
  //     await result.current.handleDeleteSite();
  //   });
  
  //   // Verify that DeleteWorkflow API was called
  //   expect(DeleteWorkflow).toHaveBeenCalledWith('1');
  
  //   // Verify that the delete dialog is still open due to failure
  //   expect(result.current.deleteDialogOpen).toBe(true);
  
  //   // Verify the error toast is displayed
  //   // expect(showToast).toHaveBeenCalledWith('common:wrong', 'error');
  // });

  it('should compute columnVisibilityModel correctly based on selectedColumn', async () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
    const mockSelectedColumn = {
      name: true,
      versionNumber: false,
      normalisedName: true,
      createdBy: false,
    };
  
    // Simulate setting selectedColumn
    await act(async () => {
      await result.current.handleWorkflowColumn(mockSelectedColumn);
    });
  
    // Verify that columnVisibilityModel is computed correctly
    expect(result.current.tableInfo.columnVisibilityModel).toEqual(mockSelectedColumn);
  });
  it('should close the drawer when setDrawerOpen is called with false', () => {
    const { result } = renderHook(() => WorkflowHandler(), { wrapper });
  
    // Initially set the drawer to open
    act(() => {
      result.current.setDrawerOpen(true);
    });
  
    expect(result.current.drawerOpen).toBe(true); // Verify that the drawer is open
  
    // Close the drawer
    act(() => {
      result.current.setDrawerOpen(false);
    });
  
    // Verify that the drawer is closed
    expect(result.current.drawerOpen).toBe(false);
  });
  
});
