export interface ILoginInput {
    userName: string;
    password: string;
}

// Form data types
export interface EmailFormData {
  email: string;
}

export interface OTPFormData {
  otp: string;
}

export interface LoginOTPHandlerReturn {
  // State
  showOtpScreen: boolean;
  timer: number;
  isResendDisabled: boolean;
  currentEmail: string;
  sendOtpLoading: boolean;
  verifyOtpLoading: boolean;
  resendOtpLoading: boolean;

  // Form controls
  emailForm: any;
  otpForm: any;

  // Functions
  formatTime: (seconds: number) => string;
  handleSendOTP: (data: EmailFormData) => void;
  handleVerifyOTP: (data: OTPFormData) => void;
  handleResendOTP: () => void;
  handleChangeEmail: () => void;
}
