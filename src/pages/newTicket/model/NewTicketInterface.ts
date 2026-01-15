export type FieldType =
  | "text"
  | "number"
  | "email"
  | "password"
  | "select"
  | "textarea"
  | "array"
  | "hidden";

export interface ValidationRule {
  type: string;
  params?: any;
  message: string;
  excludeEmptyString?: boolean;
}
export interface NestedFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: { label: string; value: string | number }[];
  validations?: ValidationRule[];
  fields?: NestedFieldConfig[];
}

export interface FieldConfig extends NestedFieldConfig {
  arrayConfig?: {
    initialFields: number;
    fields: NestedFieldConfig[];
  };
  readOnly?: boolean;
}
export interface FormConfig {
  id: any;
  fields: FieldConfig[];
  availableStatuses?: string[];
  bpmnFilePath?: string;
  statusConfigurations?: Record<
    string,
    { label: string; fields: FieldConfig[] }
  >;
}

export interface WorkflowOption {
  label: string;
  value: string;
  id: string;
  FileName: string;
}

export interface TicketFormData {
  id: number | null;
  title: string;
  workflowId: string;
}

export interface HeatmapData {
  count: number;
  intensity: number;
  taskName: string;
}
