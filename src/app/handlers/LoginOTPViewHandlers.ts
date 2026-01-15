import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  EmailFormData,
  LoginOTPHandlerReturn,
  OTPFormData,
} from "../model/AppInterface";
import { SendOTP, VerifyOTP } from "../providers/AppProviders";
import AppHandlers from "./AppHandlers";
import { showToast } from "../../components/toast/Toast";

// Form validation schema
const emailSchema = yup.object().shape({
  email: yup
    .string()
    .required("Email address is required.")
    .email("Please enter a valid email address.")
});

const otpSchema = yup.object().shape({
  otp: yup
    .string()
    .required("OTP is required")
    .length(6, "OTP must be exactly 6 digits")
    .matches(/^\d{6}$/, "OTP must contain only numbers"),
});

const LoginOTPViewHandlers = (): LoginOTPHandlerReturn => {
  const [showOtpScreen, setShowOtpScreen] = useState<boolean>(false);
  const [timer, setTimer] = useState<number>(300); // 3 minutes = 300 seconds
  const [isResendDisabled, setIsResendDisabled] = useState<boolean>(true);
  const [currentEmail, setCurrentEmail] = useState<string>("");
  const [sendOtpLoading, setSendOtpLoading] = useState<boolean>(false);
  const [verifyOtpLoading, setVerifyOtpLoading] = useState<boolean>(false);
  const [resendOtpLoading, setResendOtpLoading] = useState<boolean>(false);
  const { updateLoggedInUser } = AppHandlers();

  // Email form with validation
  const emailForm = useForm<EmailFormData>({
    resolver: yupResolver(emailSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  // OTP form with validation
  const otpForm = useForm<OTPFormData>({
    resolver: yupResolver(otpSchema),
    mode: "onChange",
    defaultValues: {
      otp: "",
    },
  });

  // Timer countdown effect
  useEffect(() => {
    if (showOtpScreen && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else if (timer === 0) {
      setIsResendDisabled(false);
    }
  }, [showOtpScreen, timer]);

  // Format timer display (mm:ss)
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleSendOTP = (data: EmailFormData): void => {
    console.log("Sending OTP to:", data.email);
    setSendOtpLoading(true);
    const payload = {
      email: data.email,
    };
    SendOTP(payload)
      .then((response:any) => {
        if (response && response.status === 200) {
          showToast(response?.data, "success");
          setCurrentEmail(data.email);
          setShowOtpScreen(true);
          setTimer(300);
          setIsResendDisabled(true);
          // Reset OTP form when switching to OTP screen
          otpForm.reset({ otp: "" });
        }
      })
      .catch(() => {})
      .finally(() => {
        setSendOtpLoading(false);
      });
  };

  const handleVerifyOTP = (data: OTPFormData): void => {
    setVerifyOtpLoading(true);
    const payload = {
      email: currentEmail,
      otpCode: data.otp,
    };
    VerifyOTP(payload)
      .then((response:any) => {
        if (response && response.status === 200) {
          updateLoggedInUser(response?.data?.token, true);
        } else if (response && response.status === 400) {
          showToast("Invalid OTP code.", "error");

          otpForm.setValue("otp", "");
          otpForm.clearErrors("otp");
          otpForm.reset({ otp: "" });
        }
      })
      .catch((error:any) => {
        console.log("error", error);
      })
      .finally(() => {
        setVerifyOtpLoading(false);
      });
  };

  const handleResendOTP = (): void => {
    setResendOtpLoading(true);
    const payload = {
      email: currentEmail,
    };
    SendOTP(payload)
      .then((response:any) => {
        if (response && response.status === 200) {
          showToast(response?.data, "success");

          setTimer(300);
          setIsResendDisabled(true);
          // Clear OTP input field completely
          otpForm.setValue("otp", "");
          otpForm.clearErrors("otp");
          otpForm.reset({ otp: "" });
        }
      })
      .catch(() => {})
      .finally(() => {
        setResendOtpLoading(false);
      });
  };

  const handleChangeEmail = (): void => {
    setShowOtpScreen(false);
    setTimer(300);
    setIsResendDisabled(true);
    setCurrentEmail("");
    // Reset both forms
    otpForm.reset({ otp: "" });
    emailForm.reset({ email: "" });
  };

  return {
    // State
    showOtpScreen,
    timer,
    isResendDisabled,
    currentEmail,
    sendOtpLoading,
    verifyOtpLoading,
    resendOtpLoading,

    // Form controls
    emailForm,
    otpForm,

    // Functions
    formatTime,
    handleSendOTP,
    handleVerifyOTP,
    handleResendOTP,
    handleChangeEmail,
  };
};

export default LoginOTPViewHandlers;
