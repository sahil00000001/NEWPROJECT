import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Controller } from "react-hook-form";
import LoginOTPViewHandlers from "../handlers/LoginOTPViewHandlers";
import Toast from "../../components/toast/Toast";
import { useThemeContext } from "../../theme/ThemeProvider";
import { palette } from "../../theme/palette";
import ErrorMessage from "../../components/ErrorMessage";
import { useTranslation } from "react-i18next";

const LoginOTPView = () => {
  const {
    showOtpScreen,
    timer,
    isResendDisabled,
    currentEmail,
    sendOtpLoading,
    verifyOtpLoading,
    resendOtpLoading,
    emailForm,
    otpForm,
    formatTime,
    handleSendOTP,
    handleVerifyOTP,
    handleResendOTP,
    handleChangeEmail,
  } = LoginOTPViewHandlers();

  const colors = palette();
  const { mode } = useThemeContext();
  const loginTheme = colors.Login[mode] || colors.Login.default;
  const { t } = useTranslation("login");
  return (
    <>
      <Toast />

      {!showOtpScreen ? (
        // Email Input Screen
        <Box className="form-section loginForm otp-section" >

          <Box
            component="form"
            onSubmit={emailForm.handleSubmit(handleSendOTP)}
            className="form-fields"
          >

            <Controller
              name="email"
              control={emailForm.control}
              render={({ field, fieldState: { error } }) => (
                <Box>
                  <Box
                    className="input-label"
                    component="label"
                    htmlFor="email"
                  >
                    {t("email", { ns: "login" })}
                  </Box>
                  <TextField
                    {...field}
                    fullWidth
                    variant="outlined"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#fff !important',
                        borderRadius: '8px',
                        '&:focus, &:focus-within, &:focus-visible': {
                          outline: 'none !important',
                          boxShadow: 'none !important',
                        },
                      },
                      '& .MuiInputBase-input': {
                        padding: '12px 14px',
                        fontSize: '14px',
                        backgroundColor: '#fff !important',
                        '&:focus, &:focus-within, &:focus-visible': {
                          outline: 'none !important',
                          boxShadow: 'none !important',
                        },
                      },
                    }}
                    placeholder={t("enterEmail")}
                    className="login-input"
                    error={!!error}
                    />
                  <ErrorMessage msg={error?.message} />
                </Box>
              )}
            />

            <Button
              type="submit"
              sx={{
                borderRadius: "8px",
                fontWeight: "400",
                padding: ".6em 1.2em",
                textTransform: "unset",
                color: loginTheme.sso.button.text,
                backgroundColor: loginTheme.sso.button.background,
                "&:hover": {
                  backgroundColor: loginTheme.sso.button.hover.background,
                },
              }}
              fullWidth
              variant="contained"
              className="send-otp-btn"
              disabled={!emailForm.formState.isValid || sendOtpLoading}
              startIcon={
                sendOtpLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
            >
              {sendOtpLoading ? t("sending") : t("sendOTP")}
            </Button>
          </Box>
        </Box>
      ) : (
        // OTP Verification Screen
        <Box className="form-section loginForm otp-section" key="otp-form">
          <Typography
            variant="body1"
            className="otp-message"
            sx={{ color: "#2E4C4C" }}
          >
            {t("otpSentMessage")} <span className="user-email">{currentEmail}</span>
          </Typography>

          <Box
            component="form"
            onSubmit={otpForm.handleSubmit(handleVerifyOTP)}
            className="form-fields"
            key="otp-form-fields"
          >

            <Controller
              name="otp"
              control={otpForm.control}
              key="otp-controller"
              render={({ field, fieldState: { error } }) => (
                <Box>
                  <Box
                    className="input-label"
                    component="label"
                    htmlFor="otp"
                  >
                    {t("enterOTP")}
                  </Box>
                  <TextField
                    {...field}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#fff !important',
                        borderRadius: '8px',
                       
                       
                       
                        '&:focus, &:focus-within, &:focus-visible': {
                          outline: 'none !important',
                          boxShadow: 'none !important',
                        },
                      },
                      '& .MuiInputBase-input': {
                        padding: '12px 14px',
                        fontSize: '14px',
                        backgroundColor: '#fff !important',
                        '&:focus, &:focus-within, &:focus-visible': {
                          outline: 'none !important',
                          boxShadow: 'none !important',
                        },
                      },
                    }}
                    fullWidth
                    variant="outlined"
                    placeholder={t("enter6DigitOTP")}
                    className="email-input"
                    inputProps={{ maxLength: 6 }}
                    error={!!error}
                    autoComplete="off"
                    type="text"
                  />
                  <ErrorMessage msg={error?.message} />
                </Box>
              )}
            />

            <Button
              fullWidth
              type="submit"
              sx={{
                mt: '.5em',
                borderRadius: "8px",
                fontWeight: "400",
                padding: ".6em 1.2em",
                textTransform: "unset",
                color: loginTheme.sso.button.text,
                backgroundColor: loginTheme.sso.button.background,
                "&:hover": {
                  backgroundColor: loginTheme.sso.button.hover.background,
                },
              }}

              variant="contained"
              className="send-otp-btn"
              disabled={
                !otpForm.formState.isValid ||
                timer === 0 ||
                verifyOtpLoading
              }
              startIcon={
                verifyOtpLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
            >
              {verifyOtpLoading ? t("verifying") : t("verifyOTP")}
            </Button>

            <Button

              sx={{
                mt: '.5em',
                borderRadius: "8px",
                fontWeight: "400",
                padding: ".6em 1.2em",
                textTransform: "unset",
                color: loginTheme.sso.button.text,
                backgroundColor: loginTheme.sso.button.background,
                "&:hover": {
                  backgroundColor: loginTheme.sso.button.hover.background,
                },
              }}
              className="resend-otp-btn"
              onClick={handleResendOTP}
              disabled={isResendDisabled || resendOtpLoading}
              startIcon={
                resendOtpLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
            >
              {resendOtpLoading ? t("resending") : t("resendOTP")}
            </Button>

            <Box className="otp-footer">
              <Button
                startIcon={<ArrowBackIcon fontSize="small" />}
                className="change-email-btn"
                onClick={handleChangeEmail}
              >
                {t("changeEmail")}
              </Button>
              <Typography variant="body2" className="timer-text">
                {t("resendOTPIn")} {formatTime(timer)}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

export default LoginOTPView;
