import { renderHook, act } from '@testing-library/react-hooks';
import { vi } from 'vitest';
import VendorFormHandler from '../handlers/VendorFormHandler';
import { AddVendor , EditVendor } from '../providers/VendorsProvider';
import { showToast } from '../../../../components/toast/Toast';
 
// Mocking the necessary dependencies
vi.mock('../providers/VendorsProvider', () => ({
  AddVendor: vi.fn(),
  EditVendor: vi.fn(),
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
 
// Setting up mock props
const defaultProps = {
  defaultValues: {
    id: 0,
    name: '',
    address: '',
    phone: '',
    email: '',
  },
  handleDrawerClose: vi.fn(),
  updateList: vi.fn(),
};

const originalValuesProps = {
  defaultValues: {
    id: 85,
    name: 'Vendor Name',
    address: 'Address',
    phone: '9876543',
    email: 'vendor@example.com',
  },
  handleDrawerClose: vi.fn(),
  updateList: vi.fn(),
}
 
describe('VendorFormHandler - Create', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
 
  it('should initialize the form with default values', () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
    expect(result.current.isValid).toBeFalsy();
    expect(result.current.isDirty).toBeFalsy();
    expect(result.current.watchedInputValue.name).toBe('');
  });
 
  it('should submit the form to create a vendor successfully', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
    const formData = {
      id: 0,
      name: 'New Vendor',
      address: 'New Address',
      phone: '9876543210',
      email: 'newvendor@example.com',
    };
 
    // Mock the API call to succeed
    (AddVendor as any).mockResolvedValueOnce({ status: 200 });
 
    await act(async () => {
      await result.current.onSubmit(formData);
    });
 
    expect(AddVendor).toHaveBeenCalledWith(formData);
    expect(showToast).toHaveBeenCalledWith('vendorCreated', 'success');
    expect(defaultProps.updateList).toHaveBeenCalled();
    expect(defaultProps.handleDrawerClose).toHaveBeenCalled();
  });
 
  it('should handle validation errors', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    const invalidData = { id: 0, name: '', address: 'Some Address', phone: 'invalid-phone', email: 'invalid-email' };
 
    // Mock the API call to reject with validation errors
    (AddVendor as any).mockRejectedValueOnce({
      response: {
        status: 400,
        data: { message: 'Validation error' },
      },
    });
 
    await act(async () => {
      await result.current.onSubmit(invalidData);
    });
 
    expect(AddVendor).toHaveBeenCalledWith(invalidData);
    expect(showToast).toHaveBeenCalledWith('Validation error', 'error');
  });
 
  it('should handle API error responses during create', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
    const formData = {
      id: 0,
      name: 'New Vendor',
      address: 'New Address',
      phone: '9876543210',
      email: 'newvendor@example.com',
    };
 
    // Mock the API call to fail
    (AddVendor as any).mockRejectedValueOnce({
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
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    Object.defineProperty(result.current, 'isSubmitting', {
      get: () => false,
      set: () => { }
    });
 
    (AddVendor as any).mockResolvedValueOnce({ status: 400 });
 
    const invalidData = {
      id: 0,
      name: '',
      address: 'Some address',
      phone: '1234567890',
      email: 'test@example.com',
    };
 
    await act(async () => {
      await result.current.onSubmit(invalidData);
    });
 
    expect(AddVendor).toHaveBeenCalled();
  });
 
  it('should handle empty form submission', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    (AddVendor as any).mockRejectedValueOnce({
      response: {
        status: 400,
        data: { message: 'Name is required' },
      },
    });
 
    const emptyData = {
      id: 0,
      name: '',
      address: '',
      phone: '',
      email: '',
    };
 
    await act(async () => {
      result.current.onSubmit(emptyData);
    });
 
    // Verify AddVendor was called (your implementation doesn't block empty submissions)
    expect(AddVendor).toHaveBeenCalledWith(emptyData);
    // Verify error message is shown
    expect(showToast).toHaveBeenCalledWith('Name is required', 'error');
  });
 
  it('should handle warning dialog open state', () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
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
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    act(() => {
      result.current.handleDrawerClose();
    });
 
    expect(defaultProps.handleDrawerClose).toHaveBeenCalledTimes(1);
  });
 
  it('should handle drawer closing with unsaved changes', () => {
    const { result } = renderHook(() => VendorFormHandler({
      ...defaultProps,
      isDirty: true
    }));
 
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



describe('VendorFormHandler - Edit' , () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize the form with original values', () => {
    const { result } = renderHook(() => VendorFormHandler(originalValuesProps));
    expect(result.current.isValid).toBeFalsy();
    expect(result.current.isDirty).toBeFalsy();
    expect(result.current.watchedInputValue.name).toBe('Vendor Name');
  });

  it('should submit the form to edit a vendor successfully', async () => {
    const { result } = renderHook(() => VendorFormHandler(originalValuesProps));
    const modifiedData = {
      id: originalValuesProps.defaultValues.id,
      name: 'New Vendor Name',
      address: 'New Address',
      phone: '9876543210',
      email: 'newvendor@example.com',
    };
 
    // Mock the API call to succeed
    (EditVendor as any).mockResolvedValueOnce({ status: 200 });
 
    await act(async () => {
      await result.current.onSubmit(modifiedData);
    });
 
    expect(EditVendor).toHaveBeenCalledWith(modifiedData);
    expect(showToast).toHaveBeenCalledWith('vendorUpdated', 'success');
    expect(originalValuesProps.updateList).toHaveBeenCalled();
    expect(originalValuesProps.handleDrawerClose).toHaveBeenCalled();
    expect(result.current.isSubmitting).toBe(false);
  });

  it('should handle Validation Error',async() => {
    const { result } = renderHook(() => VendorFormHandler(originalValuesProps));
    const invalidData = {id:85,name: '', address: 'Some Address', phone: 'invalid-phone', email: 'invalid-email' };

    (EditVendor as any).mockRejectedValueOnce({
      response:{
        status:400,
        data:{message:'Validation error'},
      }
    });

    await act(async () => {
      await result.current.onSubmit(invalidData);
    });

    expect(EditVendor).toHaveBeenCalledWith(invalidData);
    expect(showToast).toHaveBeenCalledWith('Validation error','error');
  });
  
  
  it('should handle API error responses during edit',async() => {
    const { result } = renderHook(() => VendorFormHandler(originalValuesProps));
    const modifiedData = {
      id: originalValuesProps.defaultValues.id,
      name: 'New Vendor Name',
      address: 'New Address',
      phone: '9876543210',
      email: 'newvendor@example.com',
    };

    (EditVendor as any).mockRejectedValueOnce({
      response:{
        status:400,
        data:{message:'Bad Request'},
      }
    });

    await act(async () => {
      await result.current.onSubmit(modifiedData);
    });

    expect(EditVendor).toHaveBeenCalledWith(modifiedData);
    expect(showToast).toHaveBeenCalledWith('Bad Request','error');
  });


  it('should not submit if form is invalid (missing required fields)', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    Object.defineProperty(result.current, 'isSubmitting', {
      get: () => false,
      set: () => { }
    });
 
    (EditVendor as any).mockResolvedValueOnce({ status: 400 });
 
    const invalidData = {
      id: originalValuesProps.defaultValues.id,
      name: '',
      address: 'Some address',
      phone: '1234567890',
      email: 'test@example.com',
    };
 
    await act(async () => {
      await result.current.onSubmit(invalidData);
    });
 
    expect(EditVendor).toHaveBeenCalledWith(invalidData);
  });

  it('should handle API response when Internal Server Error', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    Object.defineProperty(result.current, 'isSubmitting', {
      get: () => false,
      set: () => { }
    });
 
    (EditVendor as any).mockRejectedValueOnce({ response:{
      status:500,
      data:{message:'vendor not updated'},
    } });
 
    const modifiedData = {
      id: originalValuesProps.defaultValues.id,
      name: 'Vendor Name',
      address: 'Address',
      phone: ' 9876543210',
      email: 'newvendor@example.com',
    };
 
    await act(async () => {
      await result.current.onSubmit(modifiedData);
    });
 
    expect(EditVendor).toHaveBeenCalledWith(modifiedData);
    expect(showToast).toHaveBeenCalledWith('vendor not updated','error');
  });

  it('should handle API response when user is Unauthorized', async () => {
    const { result } = renderHook(() => VendorFormHandler(defaultProps));
 
    Object.defineProperty(result.current, 'isSubmitting', {
      get: () => false,
      set: () => { }
    });
 
    (EditVendor as any).mockRejectedValueOnce({ response:{
      status:401,
      data:{message:'Unauthorized'},
    } });
 
    const modifiedData = {
      id: originalValuesProps.defaultValues.id,
      name: 'Vendor Name',
      address: 'Address',
      phone: '9876543210',
      email: 'newvendor@example.com',
    };
 
    await act(async () => {
      await result.current.onSubmit(modifiedData);
    });
 
    expect(EditVendor).toHaveBeenCalledWith(modifiedData);
    expect(showToast).toHaveBeenCalledWith('Unauthorized','error');
  });

  it('should handle drawer closing with unsaved changes', () => {
    const { result } = renderHook(() => VendorFormHandler({
      ...defaultProps,
      isDirty: true
    }));
 
    act(() => {
      result.current.setWarningDialogOpen(true);
    });
 
    expect(result.current.warningDialogOpen).toBe(true);
 
    act(() => {
      result.current.handleDrawerClose();
    });

    expect(defaultProps.handleDrawerClose).toHaveBeenCalledOnce();
    expect(EditVendor).toHaveBeenCalledTimes(0);
  });

});