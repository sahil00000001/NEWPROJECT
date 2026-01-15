import React, { useMemo } from "react";
// import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Divider,
  // Input,
  // Tooltip,
  // type TooltipProps,
  // tooltipClasses,
} from "@mui/material";
// import { styled } from "@mui/material/styles";
// import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
// import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { ICONS } from "../../assets/Icons";
import AppHandlers from "../handlers/AppHandlers";
// import { ILoginInput } from "../model/AppInterface";
import Toast from "../../components/toast/Toast";
// import ErrorMessage from "../../components/ErrorMessage";
import { palette } from "../../theme/palette";
import { useThemeContext } from "../../theme/ThemeProvider";
import LoginOTPView from "./LoginOTPView";
import { useConfig } from "../../config/ConfigProvider";
import "./Login.scss";

// Memoized styled component to prevent recreation on every render
// const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
//   <Tooltip {...props} arrow classes={{ popper: className }} />
// ))(({ theme }) => ({
//   [`& .${tooltipClasses.arrow}`]: {
//     color: theme.palette.common.black,
//   },
//   [`& .${tooltipClasses.tooltip}`]: {
//     backgroundColor: theme.palette.common.black,
//   },
// }));

const LoginView: React.FC = () => {
  const { config } = useConfig();
  const {
    // passwordValidation,
    // showPassword,
    // emailValidation,
    // togglePasswordVisibility,
    loginUser,
    // onSubmit,
    // isDisable,
  } = AppHandlers();
  // const {
  //   register,
  //   handleSubmit,
  //   formState: { errors },
  // } = useForm<ILoginInput>();
  const { t } = useTranslation("login");
  
  // Memoize theme and colors to prevent recalculation
  const colors = palette();
  const { mode } = useThemeContext();
  const loginTheme = useMemo(
    () => colors.Login[mode] || colors.Login.default,
    [colors.Login, mode]
  );
  
  const invalidUser = localStorage.getItem("InvalidUser");
  
  // Memoize style objects
  // const inputBoxShadow = useMemo(
  //   () => `0 0 0px 1000px ${colors.common.white} inset`,
  //   [colors.common.white]
  // );
  
  const buttonStyles = useMemo(
    () => ({
      borderRadius: "8px",
      fontWeight: "400",
      padding: ".6em 1.2em",
      textTransform: "unset" as const,
      color: loginTheme.sso.button.text,
      backgroundColor: loginTheme.sso.button.background,
      "&:hover": {
        backgroundColor: loginTheme.sso.button.hover.background,
      },
    }),
    [loginTheme.sso.button]
  );
  
  const showOtpLogin = config.otpLogin === "true";
  const showSsoLogin = config.ssoLogin !== "false";

  return (
    <>
      <Toast />
      <Box component="div" className="loginContainer native-login-container">
        <div className="login">
          <img
            src={ICONS.LOGO}
            alt="Logo"
            style={{ filter: loginTheme.logo.filter }}
          />
          
          {showOtpLogin ? (
            <LoginOTPView />
          ) : (null
            // <form className="loginForm" onSubmit={handleSubmit(onSubmit)}>
            //   <Box className="input-label" component="label" htmlFor="email">
            //     {t("email")}
            //   </Box>
            //   <Input
            //     disableUnderline
            //     sx={{ WebkitBoxShadow: inputBoxShadow }}
            //     className="login-input"
            //     type="email"
            //     {...register("userName", emailValidation)}
            //     placeholder={t("enterEmail")}
            //   />
            //   {errors.userName && <ErrorMessage msg={errors.userName.message} />}

            //   <Box className="input-label" component="label" htmlFor="password">
            //     {t("password")}
            //   </Box>
            //   <Input
            //     disableUnderline
            //     className="login-input"
            //     sx={{
            //       WebkitBoxShadow: inputBoxShadow,
            //       marginTop: "10px",
            //     }}
            //     type={showPassword ? "text" : "password"}
            //     {...register("password", passwordValidation)}
            //     placeholder={t("enterPassword")}
            //     endAdornment={
            //       <span
            //         className="password-toggle"
            //         onClick={togglePasswordVisibility}
            //       >
            //         {showPassword ? (
            //           <BootstrapTooltip title={t("hidePassword")}>
            //             <RemoveRedEyeIcon />
            //           </BootstrapTooltip>
            //         ) : (
            //           <BootstrapTooltip title={t("showPassword")}>
            //             <VisibilityOffIcon />
            //           </BootstrapTooltip>
            //         )}
            //       </span>
            //     }
            //   />
            //   {errors.password && <ErrorMessage msg={errors.password.message} />}

            //   <Box
            //     component="p"
            //     sx={{ color: colors.common.white }}
            //     className="errorMessage"
            //   />
              
            //   <Button
            //     sx={buttonStyles}
            //     className="submit-button"
            //     type="submit"
            //     disabled={isDisable}
            //   >
            //     {t("signIn")}
            //   </Button>
            // </form>
          )}
  {showOtpLogin && showSsoLogin  && (
          <Divider
            sx={{
              margin: "24px 0",
              "&::before, &::after": {
                borderColor: colors.grey[400],
                borderWidth: "1px",
              },
            }}
          >
          
              <Box
                component="span"
                sx={{
                  color: colors.grey[400],
                  padding: "0 16px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {t("or")}
              </Box>
           
          </Divider>
 )}
          {showSsoLogin && (
            <Box component="div" className="sso-login">
              <div className="cloud-image">
                <img src={ICONS.SSO} style={{ filter: loginTheme.sso.iconFilter }} alt="SSO" />
              </div>
              <div className="sso-button">
                <Button
                  sx={buttonStyles}
                  type="button"
                  onClick={loginUser}
                >
                  {t("singleSignOn")}
                </Button>
              </div>
              <Box component="p" sx={{ color: loginTheme.sso.text }}>
                {t("ssoDescription")}
              </Box>
            </Box>
          )}

          {invalidUser && (
            <Box
              component="p"
              sx={{ color: colors.error.dark }}
              className="user-permission"
            >
              {invalidUser}
            </Box>
          )}
        </div>
      </Box>
    </>
  );
};

export default LoginView;
