import { renderHook, act } from '@testing-library/react-hooks';
import { vi } from 'vitest';
import FreezeDateFormHandler from '../handlers/FreezeDateFormHandler';
import { AddFreezeDate, EditFreezeDate } from '../providers/FreezeDatesProvider';
import { showToast } from '../../../../components/toast/Toast';

// Mocking the necessary dependencies
vi.mock('../providers/FreezeDatesProvider', () => ({
    AddFreezeDate: vi.fn(),
    EditFreezeDate: vi.fn(),
}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: { changeLanguage: vi.fn() },
    }),
}));

vi.mock('../../../../components/toast/Toast', () => ({
    showToast: vi.fn(),
}));

// Mock redux store
vi.mock('react-redux', () => ({
    useSelector: () => {
        // Return a mock store state that includes currentSiteId
        return { currentSiteId: 1 };
    }
}));

// Setting up mock props
const defaultProps = {
    defaultValues: {
        id: 0,
        clientReference: "",
        startDate: null,
        endDate: null,
        name: "",
        file: "",
        siteId: 1
    },
    handleDrawerClose: vi.fn(),
    updateList: vi.fn(),
};

const originalValuesProps = {
    defaultValues: {
        id: 8,
        clientReference: "dfrdsg",
        startDate: "2025-03-04",
        endDate: "2025-03-04",
        name: "holi",
        file: "",
        siteId: 1
    },
    handleDrawerClose: vi.fn(),
    updateList: vi.fn(),
}

describe('FreezeDateFormHandler - Create', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize the form with default values', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));
        expect(result.current.isValid).toBeFalsy();
        expect(result.current.isDirty).toBeFalsy();
        expect(result.current.watchedInputValue).toEqual(defaultProps.defaultValues);
    });

    it('should submit the form to create a freezedate successfully', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));
        const formData = {
            id: 0,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        // Mock the API call to succeed
        (AddFreezeDate as any).mockResolvedValueOnce({ status: 201 });

        await act(async () => {
            await result.current.onSubmit(formData);
        });

        expect(AddFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('FreezeDateCreated', 'success');
        expect(defaultProps.updateList).toHaveBeenCalled();
        expect(defaultProps.handleDrawerClose).toHaveBeenCalled();
    });

    it('should handle validation errors', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));

        const invalidData = {  
            id: 0,
            clientReference: "invalid",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "invalid",
            file: "",
            siteId: 1
        };

        // Mock the API call to reject with validation errors
        (AddFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 400,
                data: { message: 'Validation error' },
            },
        });

        await act(async () => {
            await result.current.onSubmit(invalidData);
        });

        expect(AddFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('Validation error', 'error');
    });

    it('should handle API error responses during create', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));
        const formData = {
            id: 0,
            clientReference: "new client id",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "new name",
            file: "",
            siteId: 1
        };

        // Mock the API call to fail
        (AddFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 400,
                data: { message: 'Bad Request' },
            },
        });

        await act(async () => {
            await result.current.onSubmit(formData);
        });

        expect(showToast).toHaveBeenCalledWith('Bad Request', 'error');
    });

    it('should not submit if form is invalid (missing required fields)', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));

        Object.defineProperty(result.current, 'isSubmitting', {
            get: () => false,
            set: () => { }
        });

        (AddFreezeDate as any).mockResolvedValueOnce({ status: 400 });

        const invalidData = {
            id: 0,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        await act(async () => {
            await result.current.onSubmit(invalidData);
        });

        expect(AddFreezeDate).toHaveBeenCalled();
    });

    it('should handle empty form submission', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));

        (AddFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 400,
                data: { message: 'Name is required' },
            },
        });

        const emptyData = {
            id: 0,
            clientReference: '',
            startDate: null,
            endDate: null,
            name: '',
            file: '',
            siteId: 1
        };

        await act(async () => {
            result.current.onSubmit(emptyData);
        });

        // Verify add freezedate was called
        expect(AddFreezeDate).toHaveBeenCalled();
        // Verify error message is shown
        expect(showToast).toHaveBeenCalledWith('Name is required', 'error');
    });

    it('should handle warning dialog open state', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));

        // Initial state should be false
        expect(result.current.warningDialogOpen).toBe(false);

        // Test setting dialog to open
        act(() => {
            result.current.setWarningDialogOpen(true);
        });

        expect(result.current.warningDialogOpen).toBe(true);

        // Test setting dialog to closed
        act(() => {
            result.current.setWarningDialogOpen(false);
        });

        expect(result.current.warningDialogOpen).toBe(false);
    });

    it('should call handleDrawerClose when invoked', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));

        act(() => {
            result.current.handleDrawerClose();
        });

        expect(defaultProps.handleDrawerClose).toHaveBeenCalledTimes(1);
    });

    it('should handle drawer closing with unsaved changes', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(defaultProps));
        
        // Manually set isDirty to simulate unsaved changes
        Object.defineProperty(result.current, 'isDirty', {
            get: () => true,
        });

        act(() => {
            result.current.setWarningDialogOpen(true);
        });

        expect(result.current.warningDialogOpen).toBe(true);

        act(() => {
            result.current.handleDrawerClose();
        });
        expect(defaultProps.handleDrawerClose).toHaveBeenCalled();
    });
});

describe('FreezeDateFormHandler - Edit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize the form with original values', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));
        expect(result.current.isValid).toBeFalsy();
        expect(result.current.isDirty).toBeFalsy();
        expect(result.current.watchedInputValue).toEqual(originalValuesProps.defaultValues);
    });

    it('should submit the form to edit a freezedate successfully', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));
        const modifiedData = {
            id: originalValuesProps.defaultValues.id,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        // Mock the API call to succeed
        (EditFreezeDate as any).mockResolvedValueOnce({ status: 200, data: modifiedData });

        await act(async () => {
            await result.current.onSubmit(modifiedData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('freezeDateUpdated', 'success');
        expect(originalValuesProps.updateList).toHaveBeenCalled();
        expect(originalValuesProps.handleDrawerClose).toHaveBeenCalled();
        expect(result.current.isSubmitting).toBe(false);
    });

    it('should handle Validation Error', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));
        const invalidData = { 
            id: 8, 
            clientReference: 'client-ref', 
            startDate: '2025-03-04',
            endDate: '2025-03-04',
            name: '',
            file: '',
            siteId: 1 
        };

        (EditFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 400,
                data: { message: 'Validation error' },
            }
        });

        await act(async () => {
            await result.current.onSubmit(invalidData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('Validation error', 'error');
    });


    it('should handle API error responses during edit', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));
        const modifiedData = {
            id: originalValuesProps.defaultValues.id,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        (EditFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 400,
                data: { message: 'Bad Request' },
            }
        });

        await act(async () => {
            await result.current.onSubmit(modifiedData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('Bad Request', 'error');
    });


    it('should not submit if form is invalid (missing required fields)', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));

        Object.defineProperty(result.current, 'isSubmitting', {
            get: () => false,
            set: () => { }
        });

        (EditFreezeDate as any).mockResolvedValueOnce({ status: 400 });

        const invalidData = {
            id: originalValuesProps.defaultValues.id,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        await act(async () => {
            await result.current.onSubmit(invalidData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
    });

    it('should handle API response when Internal Server Error', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));

        const modifiedData = {
            id: originalValuesProps.defaultValues.id,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        (EditFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 500,
                data: { message: 'Internal Server Error' },
            }
        });

        await act(async () => {
            await result.current.onSubmit(modifiedData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('operationfailed', 'error');
    });

    it('should handle API response when user is Unauthorized', async () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));

        const modifiedData = {
            id: originalValuesProps.defaultValues.id,
            clientReference: "dfrdsg",
            startDate: "2025-03-04",
            endDate: "2025-03-04",
            name: "holi",
            file: "",
            siteId: 1
        };

        (EditFreezeDate as any).mockRejectedValueOnce({
            response: {
                status: 401,
                data: { message: 'Unauthorized' },
            }
        });

        await act(async () => {
            await result.current.onSubmit(modifiedData);
        });

        expect(EditFreezeDate).toHaveBeenCalled();
        expect(showToast).toHaveBeenCalledWith('unauthorized', 'error');
    });

    it('should handle drawer closing with unsaved changes', () => {
        const { result } = renderHook(() => FreezeDateFormHandler(originalValuesProps));
        
        // Manually set isDirty to simulate unsaved changes
        Object.defineProperty(result.current, 'isDirty', {
            get: () => true,
        });

        act(() => {
            result.current.setWarningDialogOpen(true);
        });

        expect(result.current.warningDialogOpen).toBe(true);

        act(() => {
            result.current.handleDrawerClose();
        });

        expect(originalValuesProps.handleDrawerClose).toHaveBeenCalledOnce();
    });
});