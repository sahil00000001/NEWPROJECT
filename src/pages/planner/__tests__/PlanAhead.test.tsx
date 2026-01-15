import {render} from '@testing-library/react';
import {screen, fireEvent, waitFor} from '@testing-library/dom';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import configureStore from 'redux-mock-store';

// Mock store setup
const mockStore = configureStore([]);
const store = mockStore({
  appState: {
    defaultSite: 'testSite',
    currentSiteId: 'testSiteId123',
  },
  PlannerState: {
    history: [
      {
        id: '1',
        action: 'Plan Generated',
        timestamp: '2024-01-01T10:00:00Z',
        user: 'test-user',
      },
    ],
  },
});

// Mock API responses
const mockPlanAheadResponse = {
  status: 200,
  data: {
    message: 'Plan ahead completed successfully',
    planId: 'plan-123',
  },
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
vi.mock('../providers/MaintenanceProviders', () => ({
  planAheadService: vi.fn(),
  cleanPlannerService: vi.fn(),
  downloadServiceList: vi.fn(),
  generatePlanService: vi.fn(),
}));

// Mock Material-UI components
vi.mock('@mui/material/Button', () => ({
  default: ({ children, onClick, ...props }: any) => (
    <button onClick={onClick} {...props}>
      {children}
    </button>
  ),
}));

vi.mock('@mui/material/Tooltip', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@mui/material/Badge', () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

vi.mock('@mui/material/Drawer', () => ({
  Drawer: ({ children, open }: any) => open ? <div data-testid="drawer">{children}</div> : null,
  styled: (component: any) => component,
}));

vi.mock('@mui/icons-material/Info', () => ({
  default: () => <div data-testid="info-icon">InfoIcon</div>,
}));

vi.mock('@mui/icons-material/Update', () => ({
  default: () => <div data-testid="update-icon">UpdateIcon</div>,
}));

// Mock the PlannerHistoryModal component
vi.mock('./PlannerHistoryDrawer', () => ({
  default: ({ open, onClose }: any) => 
    open ? (
      <div data-testid="planner-history-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null,
}));

// Import the component and providers after setting up mocks
import PlannerControls from '../components/PlannerControls';
import { planAheadService } from '../providers/MaintenanceProviders';

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('PlannerControls', () => {
  const mockSetRecallData = vi.fn();
  const mockSetPossibleUpdates = vi.fn();
  const mockSetTaskUpdateList = vi.fn();
  const mockOnUpdateAll = vi.fn();

  const defaultProps = {
    onUpdateAll: mockOnUpdateAll,
    pendingUpdateCount: 0,
    setRecallData: mockSetRecallData,
    setPossibleUpdates: mockSetPossibleUpdates,
    setTaskUpdateList: mockSetTaskUpdateList,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mock implementations using the imported mocked functions
    (planAheadService as Mock).mockResolvedValue(mockPlanAheadResponse);
  });

  it('should render plan ahead button correctly', () => {
    render(<PlannerControls {...defaultProps} />, { wrapper });
    
    const planAheadButton = screen.getByText('planAhead');
    expect(planAheadButton).toBeInTheDocument();
    expect(planAheadButton).toHaveClass('plan-ahead-button');
  });

  it('should call planAheadService with correct siteId when plan ahead button is clicked', async () => {
    render(<PlannerControls {...defaultProps} />, { wrapper });
    
    const planAheadButton = screen.getByText('planAhead');
    
    fireEvent.click(planAheadButton);

    await waitFor(() => {
      expect(planAheadService).toHaveBeenCalledWith('testSiteId123');
    });
  });

  it('should toggle recallData state after successful plan ahead operation', async () => {
    render(<PlannerControls {...defaultProps} />, { wrapper });
    
    const planAheadButton = screen.getByText('planAhead');
    
    fireEvent.click(planAheadButton);

    await waitFor(() => {
      expect(planAheadService).toHaveBeenCalledWith('testSiteId123');
      expect(mockSetRecallData).toHaveBeenCalledWith(expect.any(Function));
    });

    // Test the callback function that toggles the state
    const setRecallDataCallback = mockSetRecallData.mock.calls[0][0];
    expect(setRecallDataCallback(false)).toBe(true);
    expect(setRecallDataCallback(true)).toBe(false);
  });

  it('should handle multiple consecutive plan ahead operations', async () => {
    render(<PlannerControls {...defaultProps} />, { wrapper });
    
    const planAheadButton = screen.getByText('planAhead');
    
    // First click
    fireEvent.click(planAheadButton);
    await waitFor(() => {
      expect(planAheadService).toHaveBeenCalledTimes(1);
    });

    // Second click
    fireEvent.click(planAheadButton);
    await waitFor(() => {
      expect(planAheadService).toHaveBeenCalledTimes(2);
    });

    expect(mockSetRecallData).toHaveBeenCalledTimes(2);
  });
});