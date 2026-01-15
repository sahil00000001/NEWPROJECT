import { SxProps, Theme } from "@mui/system";
import { ButtonProps } from "@mui/material";

export interface Option {
  id: string;
  name: string;
}
export interface MultiSelectWithCheckboxProps {
  selectedSites?: any;
  setPrimarySite?: any;
  handleDropdown?: any;
  options: Option[];
  label: string;
  handlePrimarySite: any;
  onChange: (selected: string[], options: any) => void;
  primarySite: any;
  showText: boolean;
  name: string;
  control: any;
  formData: any;
}
export interface CustomButtonProps extends ButtonProps {
  customStyle?: SxProps<Theme>;
  label: string;
  datatestid?: string;
}

export interface DropdownProps {
  name: string;
  disabled?: boolean;
  backGroundColor?: string;
  datatestid?: string;
  handleDropdown?: any;
  errorMessage: string;
  control: any;
  formData?: any;
  errors?: any;
  options: { id: string | number; name: string }[];
  label: string;
  isMultiple: boolean;
  onChange?: (value: any) => void;
}

export interface ICheckboxProps {
  options: any;
  name: string;
  control: any;
  formData?: any;
  label: string;
  setHandleDropdown?: any;
  disabled?: boolean;
  errors: any;
}

export interface InputProps {
  name: string;
  hideLabel?:boolean;
  customSX?:any;
  rows?: number;
  backGroundColor?: string;
  disabled?: boolean;
  control: any;
  formData: any;
  errors: any;
  label: string;
  placeholder: string;
  maxLength?: number;
  type?: string;
  minLength?: number;
  multiline?: boolean;
  showAdornment?: boolean;
  currencySymbol?: boolean;
  datatestid?: string;
  size?: any;
  height?: any;
  isRequired?:boolean;
}
export interface DropdownProps {
  name: string;
  backGroundColor?: string;
  handleDropdown?: any;
  errorMessage: string;
  control: any;
  formData?: any;
  errors?: any;
  options: { id: string | number; name: string }[];
  label: string;
  isMultiple: boolean;
  onChange?: (value: any) => void;
}

export interface InputProps {
  name: string;
  rows?: number;
  backGroundColor?: string;
  disabled?: boolean;
  control: any;
  formData: any;
  errors: any;
  label: string;
  placeholder: string;
  maxLength?: number;
  type?: string;
  minLength?: number;
}

export interface TextAreaInputProps {
  name: string;
  disabled?: boolean;
  control: any;
  formData: any;
  errors: any;
  label: string;
  placeholder: string;
  maxLength: number;
  rows: number;
  datatestid?: string;
  backGroundColor?: string;
}

export interface DatePickerProps {
  name: string;
  autoClearCondition?: boolean;
  views?: any;
  control: any;
  defaultValue?: Date | null;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  format?: string;
  errorMessage?: string;
  formData: any;
  errors?: any;
  backgroundColor?: string;
  minDate?: any;
  maxDate?:any;
  datatestid?: string;
  height?: any;
  size?: any;
  hideLabel?: boolean;
  rules?: any;
  isRequired?: boolean;
}

export interface DateTimePickerProps {
  name: string;
  autoClearCondition?: boolean;
  views?: any;
  control: any;
  defaultValue?: Date | null;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  format?: string;
  errorMessage?: string;
  ampm?: boolean;
  timezone?: string;
  formData: any;
  errors?: any;
  backgroundColor?: string;
  minDate?: any;
  maxDate?:any;
  datatestid?: string;
  height?: any;
  size?: any;
  hideLabel?: boolean;
  isRequired?: boolean;
}

export interface ConfigureDateFormData {
  warrantyStartDate: Date | null;
  warrantyEndDate: Date | null;
  installDate: Date | null;
  deactivedDate: Date | null;
}
export interface CNumberProps {
  name: string;
  currencySymbol?: string;
  control: any;
  formData: any;
  backgroundColor?: string;
  label: string;
  min?: number;
  maxLength?: number;
  step?: number;
  showAdornment?: boolean;
}
