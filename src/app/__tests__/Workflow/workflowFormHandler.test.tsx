import { renderHook, act } from '@testing-library/react-hooks';
import { vi } from 'vitest';
import WorkflowFormHandler from '../../../pages/workflow/handlers/WorkflowFormHandler';
import { AddWorkflow, EditWorkflow } from '../../../pages/workflow/providers/WorkflowProviders';


// Mocking API Responses
// const mockAddWorkflowResponse = {status: 201};
// const EditWorkflowResponse = {status: 200};

// const mockErrorResponse = {
//     response: {
//         status: 400,
//         data: {
//         message: 'Bad Request',
//         },
//     },
// }

// Mocking API providers 
vi.mock('../../../pages/workflow/providers/WorkflowProviders',() => ({
    AddWorkflow: vi.fn(),
    EditWorkflow: vi.fn(),
}))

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

//   Moccking toast
import { showToast } from '../../../components/toast/Toast';
vi.mock('../../../components/toast/Toast', () => ({
  showToast: vi.fn(),
}));

// Mocking file content
// const mockFileConent = '<?xml version="1.0" encoding="UTF-8"?><bpmn:definitions ...>';

// Setup for the testWrapper
const mockUpdateList = vi.fn();
const mockHandleDrawerClose = vi.fn();

// const defaultProps = {
//   defaultValue: {
//     id: 0,
//     name: '',
//     filePath: '',
//     file: null,
//   }
// }
const mockFileContent = '<?xml version="1.0" encoding="UTF-8"?><bpmn:definitions ...>';
const mockFile = new File([mockFileContent], 'mockWorkflow.bpmn', { type: 'application/xml' });

const defaultProps = {
  defaultValues: {
    id: 0,
    name: '',
    filePath: '',
    file: mockFile, // Include the mocked File object
  },
  handleDrawerClose: vi.fn(),
  updateList: vi.fn(),
};

const editProps = {
  defaultValues:{
    id: 1,
    name: 'Test Workflow',
    filePath: '/test/workflow.bpmn',
  },
  handleDrawerClose: mockHandleDrawerClose,
  updateList: mockUpdateList,
}

// Mock File API
global.File = class MockFile {
  name: string;
  conent: string;
  constructor(bits: any[], name:string){
    this.name = name;
    this.conent = bits[0];
  }
  text(){
    return Promise.resolve(this.conent);
  }
}as any;

// Mocking fetch for flie Conent
global.fetch = vi.fn(()=>
  Promise.resolve({
    text: () => Promise.resolve(mockFileContent),
  })
) as any;

describe('WorkflowFormHandler', ()=> {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset file input value
    (global.fetch as any).mockClear();
  })
  it('should intialize the form with default values',  () => {
    const {result} = renderHook(()=> WorkflowFormHandler(defaultProps));
    expect(result.current.isValid).toBeFalsy();
    expect(result.current.isDirty).toBeFalsy();
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.bpmnContent).toBe('');
  });
  it('should handle file upload', async () => {
    const {result} = renderHook(()=> WorkflowFormHandler(defaultProps));
    const mockFile = new File([mockFileContent], 'test.bpmn', {type: 'application/xml'});
    await act(async () => {
      await result.current.setUploadedFile(mockFile);
    });
    expect(result.current.uploadedFile).toBeTruthy();
    expect(result.current.uploadedFile?.name).toBe('test.bpmn');
    expect(result.current.bpmnContent).toBe(mockFileContent);
  });
  it('should handle edit workflow submission', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
    
    const updatedFormData = {
      id: 1,
      name: 'Updated Workflow',
      filePath: '/test/workflow.bpmn'
    };

    (EditWorkflow as any).mockResolvedValueOnce({ status: 200 });

    await act(async () => {
      await result.current.onSubmit(updatedFormData);
    });

    expect(EditWorkflow).toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith('workflowUpdated', 'success');
    expect(mockUpdateList).toHaveBeenCalled();
    expect(mockHandleDrawerClose).toHaveBeenCalled();
  });

  it('should handle API error responses', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
    
    const formData = {
      id: 0,
      name: 'New Workflow',
      file: mockFile
    };

    (AddWorkflow as any).mockRejectedValueOnce({
      response: {
        status: 500,
        data: { message: 'Server Error' }
      }
    });

    await act(async () => {
      await result.current.onSubmit(formData);
    });

    expect(showToast).toHaveBeenCalledWith('workflowError', 'error');
    expect(mockUpdateList).not.toHaveBeenCalled();
  });

  it('should handle file validation', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
    
    const invalidFile = new File(['invalid content'], 'test.txt', { type: 'text/plain' });
    
    await act(async () => {
      await result.current.setUploadedFile(invalidFile);
    });

    expect(result.current.errors.file).toBeDefined();
  });

  it('should handle warning dialog state', () => {
    const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
    
    act(() => {
      result.current.setWarningDialogOpen(true);
    });

    expect(result.current.warningDialogOpen).toBeTruthy();
  });

  it('should update form values correctly', () => {
    const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
    
    act(() => {
      result.current.setValue('name', 'New Name', { 
        shouldValidate: true,
        shouldDirty: true 
      });
    });

    expect(result.current.isDirty).toBeTruthy();
  });

  it('should handle unauthorized access', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
    
    const formData = {
      id: 0,
      name: 'New Workflow',
      file: mockFile
    };

    (AddWorkflow as any).mockRejectedValueOnce({
      response: {
        status: 401
      }
    });

    await act(async () => {
      await result.current.onSubmit(formData);
    });

    expect(showToast).toHaveBeenCalledWith('unauthorized', 'error');
  });

//   it('should show validation error for missing required fields', async () => {
//   const { result } = renderHook(() => WorkflowFormHandler(defaultProps));
//   const incompleteFormData = { id: 0, name: '', file: null };
  
//   await act(async () => {
//     await result.current.onSubmit(incompleteFormData);
//   });

//   expect(result.current.errors.name).toBeDefined();
//   expect(result.current.errors.file).toBeDefined();
// });
})


describe('WorkflowFormHandler - Edit Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (global.fetch as any).mockClear();
  });
 
  it('should load existing workflow data correctly', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
    
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
 
    expect(result.current.uploadedFile?.name).toBe('workflow.bpmn');
    expect(global.fetch).toHaveBeenCalledWith('/test/workflow.bpmn');
  });
 
  it('should handle edit submission with updated name only', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
 
    const updatedData = {
      id: 1,
      name: 'Updated Name',
      filePath: '/test/workflow.bpmn'
    };
 
    (EditWorkflow as any).mockResolvedValueOnce({ status: 200 });
 
    await act(async () => {
      await result.current.onSubmit(updatedData);
    });
 
    expect(EditWorkflow).toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith('workflowUpdated', 'success');
  });
 
  it('should handle edit submission with new file', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
    
    const newFile = new File(['new content'], 'new.bpmn', { type: 'application/xml' });
    
    await act(async () => {
      await result.current.setUploadedFile(newFile);
      await result.current.onSubmit({
        id: 1,
        name: 'Test Workflow',
        file: newFile
      });
    });
 
    expect(EditWorkflow).toHaveBeenCalled();
    const formDataSent = (EditWorkflow as any).mock.calls[0][0];
    expect(formDataSent.get('file')).toBeTruthy();
  });
 
  it('should handle 400 error during edit', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
 
    (EditWorkflow as any).mockRejectedValueOnce({
      response: {
        status: 400,
        data: { message: 'Duplicate name' }
      }
    });
 
    await act(async () => {
      await result.current.onSubmit({
        id: 1,
        name: 'Duplicate Name',
      });
    });
 
    expect(showToast).toHaveBeenCalledWith('Duplicate name', 'error');
  });
 
//   it('should validate name format during edit', async () => {
//     const { result } = renderHook(() => WorkflowFormHandler(editProps));
    
//     act(() => {
//       result.current.setValue('name', '@invalid-name', { 
//         shouldValidate: true 
//       });
//     });
 
//     expect(result.current.errors.name).toBeDefined();
//   });
 
  it('should preserve existing file if no new file uploaded', async () => {
    const { result } = renderHook(() => WorkflowFormHandler(editProps));
 
    await act(async () => {
      await result.current.onSubmit({
        id: 1,
        name: 'Test Workflow',
        filePath: '/test/workflow.bpmn'
      });
    });
 
    const formDataSent = (EditWorkflow as any).mock.calls[0][0];
    expect(formDataSent.get('filePath')).toBe('/test/workflow.bpmn');
  });
 });