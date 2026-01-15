import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, beforeEach, vi, expect, it, Mock } from 'vitest';
import { INITIAL_VENDOR_DATA } from '../constants/VendorsConstant'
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
const mockVendorsListResponse = {
  data:{
    vendorManagement:[
      {
        id: 276,
        name: "rrr5555",
        address: "rrr",
        phone: "123123123",
        email: "eee@podtech.com",
      },
    ]}
};

const mockEmptyVendorsListResponse = {
  data: {vendorManagement:[]}
};

const mockVendorsColumnResponse = {
  data: JSON.stringify({
    companyName: true,
    vendorAddress: true,
    phone: true,
    email: true,
  }),
};

// Mock react-i18next
const tMock = vi.fn((key:string) => key);
const i18nMock = { changeLanguage: vi.fn() };

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: tMock,
    i18n: i18nMock,
  }),
  initReactI18next: {
    type: 'backend',
    init: vi.fn(),
  },
}));

// Mock the providers - using direct module path
vi.mock('../providers/VendorsProvider', () => ({
  VendorsList: vi.fn(),
  DeleteVendors: vi.fn(),
  VendorsColumn: vi.fn(),
}));

// Import the component and providers after setting up mocks
import VendorsHandler from '../handlers/VendorsHandler';
import { 
  VendorsList, 
  DeleteVendors,
  VendorsColumn,
} from '../providers/VendorsProvider';

// Test wrapper component
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('VendorsHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default mock implementations using the imported mocked functions
    (VendorsList as Mock).mockResolvedValue(mockVendorsListResponse);
    (DeleteVendors as Mock).mockResolvedValue({ status: 200 });
    (VendorsColumn as Mock).mockResolvedValue(mockVendorsColumnResponse);
  });

  it('should fetch and update Vendors list on initialization', async () => {
    const { result } = renderHook(() => VendorsHandler(), { wrapper });
    await act(async () => {
      await result.current.getVendorsList();
    });
    let expectedResult = mockVendorsListResponse.data.vendorManagement.map((item:any,index:number) => ({
      ...item,
      fieldId: index+1,
    }))
    expect(VendorsList).toHaveBeenCalledTimes(2);
    expect(result.current.tableInfo.data).toEqual(expectedResult);
  });

  it('should handle empty VendorsList response correctly', async () => {
    const { result } = renderHook(() => VendorsHandler(), { wrapper });

    (VendorsList as Mock).mockResolvedValueOnce(mockEmptyVendorsListResponse);

    await act(async () => {
      await result.current.getVendorsList();
    });


    expect(VendorsList).toHaveBeenCalled();
    expect(result.current.tableInfo.data).toEqual([]);
  });

  it('should handle delete Vendors after successfully deletion of Vendor', async () => {
    const { result } = renderHook(() => VendorsHandler(), { wrapper });

    const VendorsToDelete = { id: '1' };
    act(() => {
      result.current.handleDelete(VendorsToDelete);
    });

    expect(result.current.deleteDialogOpen).toBe(true);

    // Mock the VendorsList response to return an empty list after deletion
    (VendorsList as Mock).mockResolvedValueOnce(mockEmptyVendorsListResponse);

    await act(async () => {
      await result.current.handleDeleteVendor();
    });

    expect(DeleteVendors).toHaveBeenCalledWith('1');
    expect(VendorsList).toHaveBeenCalledTimes(2);
    expect(result.current.deleteDialogOpen).toBe(false);
    expect(result.current.tableInfo.data).toEqual([]);
  });

  it('should handle delete Vendor when Vendor deletion is unsuccessful' , async() => {
    const { result } = renderHook(() => VendorsHandler(), { wrapper });

    const VendorToDelete = { id:"-1" };
    act(() => {
      result.current.handleDelete(VendorToDelete);
    });
    
    expect(result.current.deleteDialogOpen).toBe(true);

    (DeleteVendors as Mock).mockResolvedValueOnce({ status: 404 });

    await act(async ()=>{
      await result.current.handleDeleteVendor();
    });

    expect(DeleteVendors).toHaveBeenCalledWith('-1');
    expect(result.current.deleteDialogOpen).toBe(true);
    expect(VendorsList).toHaveBeenCalledTimes(1);
    
  })

  it('should handle add Vendor by expanding form drawer and setting initial value',async() =>{
    const { result } = renderHook(() => VendorsHandler(), { wrapper });

    act(() => {
      result.current.handleAdd(true);
    })

    expect(result.current.initialValue).toBe(INITIAL_VENDOR_DATA);
    expect(result.current.drawerOpen).toBe(true);
  })

  it('should handle edit Vendor by opening form and initializing old values', async() =>{
    const { result } = renderHook(() => VendorsHandler(), { wrapper });

    let rowToEdit = mockVendorsListResponse.data.vendorManagement[0];

    await act( async() =>{
      await result.current.handleEdit(rowToEdit);
    });

    expect(result.current.drawerOpen).toBe(true);
    expect(result.current.initialValue).toStrictEqual(rowToEdit);
  })

});