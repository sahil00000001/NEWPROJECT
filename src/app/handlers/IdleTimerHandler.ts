import { useEffect, useState, useRef, useCallback } from "react";
import { useIdleTimer } from "react-idle-timer";
import { jwtDecode } from "jwt-decode";
import { ValidateSSOUser } from "../providers/AppProviders";
import { useMsal } from "@azure/msal-react";
import { CHECK_INTERVAL, IDLE_TIMEOUT, USER_ACTIVITY_TIMER, WARNING_TIMER } from "../constants/IdleTimerConstants";

const IdleTimerHandler = () => {
  const [isIdle, setIsIdle] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [remainingTime, setRemainingTime] = useState<number | null>(null);
  const checkingTokenRef = useRef(false);
  const warningTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const logoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTokenExpiryWarningRef = useRef(false);
  const userDismissedWarningRef = useRef(false);
  const currentTokenExpiryRef = useRef<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const silentRefreshAttemptedRef = useRef(false);
  const { accounts } = useMsal();

  const handleLogout = useCallback(() => {
    console.log("Logging out user");
    setShowWarning(false);
    setIsIdle(false);
    setRemainingTime(null);
    isTokenExpiryWarningRef.current = false;
    userDismissedWarningRef.current = false;
    currentTokenExpiryRef.current = null;
    silentRefreshAttemptedRef.current = false;

    // Clear all timeouts
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current);
      warningTimeoutRef.current = null;
    }
    if (logoutTimeoutRef.current) {
      clearTimeout(logoutTimeoutRef.current);
      logoutTimeoutRef.current = null;
    }

    localStorage.clear();
    sessionStorage.clear();
    window.location.href = "/";
  }, []);

  const refreshToken = useCallback(
    async (silent: boolean = false) => {
      try {
        if (!silent) {
          setIsRefreshing(true);
        }
        console.log(`Attempting to refresh token (silent: ${silent})`);

        // Get current user info
        const currentToken = localStorage.getItem("token");
        if (!currentToken) {
          console.error("No token found to refresh");
          return false;
        }

        const decodedToken: any = jwtDecode(currentToken);
        const siteName = localStorage.getItem("siteName") || "";

        // Prepare payload for token refresh
        const payload = {
          userName: decodedToken?.unique_name || accounts[0]?.username,
          siteName: siteName,
        };

        console.log("Refreshing token for user:", payload.userName);

        // Call the validate SSO endpoint to get a new token
        const response = await ValidateSSOUser(payload);

        if (response?.data?.token) {
          // Update token in localStorage
          localStorage.removeItem("token");
          localStorage.setItem("token", response.data.token);

          // Reset all warning states
          userDismissedWarningRef.current = false;
          currentTokenExpiryRef.current = null;
          silentRefreshAttemptedRef.current = false;
          setShowWarning(false);
          if (!silent) {
            setIsRefreshing(false);
          }

          // Clear existing timeouts
          if (warningTimeoutRef.current) {
            clearTimeout(warningTimeoutRef.current);
            warningTimeoutRef.current = null;
          }
          if (logoutTimeoutRef.current) {
            clearTimeout(logoutTimeoutRef.current);
            logoutTimeoutRef.current = null;
          }

          console.log("Token refreshed successfully");

          // Force a check to set up new timers for the new token
          setTimeout(() => {
            checkingTokenRef.current = false;
          }, 100);

          return true;
        } else {
          console.error("Failed to get new token from server");
          if (!silent) {
            setIsRefreshing(false);
          }
          return false;
        }
      } catch (error) {
        console.error("Error refreshing token:", error);
        if (!silent) {
          setIsRefreshing(false);
        }
        return false;
      }
    },
    [accounts]
  );

  const handleUserActivity = useCallback(async () => {
    // This will be called when user clicks "Continue Working" during token expiry warning
    if (showWarning && !isIdle && isTokenExpiryWarningRef.current) {
      console.log("User clicked Continue Working, attempting to refresh token");

      // Try to refresh the token
      const refreshed = await refreshToken(false);

      if (refreshed) {
        // Token refreshed successfully, warning will be hidden by refreshToken function
        console.log("Session extended successfully");
      } else {
        // Refresh failed, just hide the warning but keep the logout timer
        setShowWarning(false);
        userDismissedWarningRef.current = true;
        console.log(
          "Token refresh failed, hiding warning but logout timer continues"
        );
      }
    }
  }, [showWarning, isIdle, refreshToken]);

  const handleOnIdle = () => {
    console.log("User has been idle for 30 minutes");

    setIsIdle(true);
    isTokenExpiryWarningRef.current = false;
    userDismissedWarningRef.current = false;

    // Show idle warning with 2 minutes countdown
    if (!showWarning) {
      console.log("Showing idle warning with 2 minute countdown");
      setShowWarning(true);
      setRemainingTime(WARNING_TIMER);

      logoutTimeoutRef.current = setTimeout(() => {
        if (isIdle) {
          console.log("Idle timeout reached, logging out");
          handleLogout();
        }
      }, USER_ACTIVITY_TIMER);
    }
  };

  const handleOnActive = () => {
    // Reset idle state
    if (isIdle) {
      console.log("User is active again");
      setIsIdle(false);
      // Clear idle timeout and hide warning
      if (logoutTimeoutRef.current) {
        clearTimeout(logoutTimeoutRef.current);
        logoutTimeoutRef.current = null;
      }
      setShowWarning(false);
      setRemainingTime(null);
    }
  };

  const handleOnAction = () => {
    // If showing warning due to idle, clear it on any user action
    if (showWarning && isIdle) {
      setShowWarning(false);
      setIsIdle(false);
      setRemainingTime(null);
      if (logoutTimeoutRef.current) {
        clearTimeout(logoutTimeoutRef.current);
        logoutTimeoutRef.current = null;
      }
    }
  };

  //logout the user after user is still idle after timer is expired
  if(isIdle && showWarning && remainingTime !== null && remainingTime <= 0){
    setTimeout(() => {
      handleLogout();
    }, 500);
  }

  // Get idle state from react-idle-timer
  // 30 minutes idle timeout for all environments
  const idleTimeout = IDLE_TIMEOUT; // 30 minutes

  const { getRemainingTime, isIdle: isUserIdle } = useIdleTimer({
    timeout: idleTimeout,
    onIdle: handleOnIdle,
    onActive: handleOnActive,
    onAction: handleOnAction,
    debounce: 500,
    eventsThrottle: 500,
    events: ["mousemove", "keydown", "wheel", "touchstart", "touchmove"],
    startOnMount: true,
  });

  useEffect(() => {
    const checkNativeTokenExpiry = async () => {
      if (checkingTokenRef.current) return;

      const token = localStorage.getItem("token");
      if (!token) {
        console.log("No token found, redirecting to login");
        handleLogout();
        return;
      }

      checkingTokenRef.current = true;

      try {
        const decodedToken: any = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        // Check if token is already expired
        if (decodedToken.exp && decodedToken.exp < currentTime) {
          console.log("Native token expired, logging out immediately");
          handleLogout();
          return;
        }

        // Calculate time until expiry
        const timeUntilExpiry = (decodedToken.exp - currentTime) * 1000;

        // Warning: Always 2 minutes before expiry for all environments
        const warningTime = 2 * 60 * 1000; // 2 minutes

        // Silent refresh time: 5 minutes before expiry for all environments
        const silentRefreshTime = 5 * 60 * 1000; // 5 minutes

        console.log(
          `Token expires in ${Math.round(timeUntilExpiry / 1000)}s | ` +
            `User is ${isUserIdle() ? "IDLE" : "ACTIVE"} | ` +
            `Silent refresh at 5 min before expiry | ` +
            `Warning at 2 min before expiry`
        );

        // Reset silent refresh flag if this is a new token
        if (currentTokenExpiryRef.current !== decodedToken.exp) {
          currentTokenExpiryRef.current = decodedToken.exp;
          userDismissedWarningRef.current = false;
          silentRefreshAttemptedRef.current = false;
        }

        // Clear any existing timeouts only if setting new ones
        if (warningTimeoutRef.current) {
          clearTimeout(warningTimeoutRef.current);
          warningTimeoutRef.current = null;
        }

        // Case 1: Token is expiring very soon (within warning time)
        if (timeUntilExpiry <= warningTime && timeUntilExpiry > 0) {
          // Check if user already dismissed warning for this token
          if (
            currentTokenExpiryRef.current === decodedToken.exp &&
            userDismissedWarningRef.current
          ) {
            console.log("User already dismissed warning for this token expiry");
          } else if (!showWarning) {
            // Always show warning when token is about to expire (regardless of activity)
            console.log(
              `Token expiry warning: Token expires in ${Math.round(
                timeUntilExpiry / 1000
              )}s`
            );
            setShowWarning(true);
            isTokenExpiryWarningRef.current = true;
            setIsIdle(false); // Make sure isIdle is false for token expiry warning
            setRemainingTime(Math.round(timeUntilExpiry / 1000));
          }

          // Set logout timeout if not already set
          if (!logoutTimeoutRef.current) {
            logoutTimeoutRef.current = setTimeout(() => {
              console.log("Token expiry timeout reached, logging out");
              handleLogout();
            }, timeUntilExpiry);
          }
        }
        // Case 2: Token expiry is between warning time and silent refresh time
        else if (
          timeUntilExpiry > warningTime &&
          timeUntilExpiry <= silentRefreshTime
        ) {
          // Only attempt silent refresh if user is NOT idle and we haven't tried yet
          if (!silentRefreshAttemptedRef.current && !isUserIdle()) {
            console.log(
              "User is ACTIVE (not idle for 30 min), attempting silent token refresh"
            );
            silentRefreshAttemptedRef.current = true;

            const refreshed = await refreshToken(true);
            if (refreshed) {
              console.log(
                "Silent token refresh successful - no interruption to active user"
              );
              return; // Exit early, new token will be checked in next cycle
            } else {
              console.log(
                "Silent refresh failed, warning will show when token is closer to expiry"
              );
            }
          } else if (isUserIdle()) {
            console.log(
              "User is IDLE (no activity for 30 min), skipping silent refresh. Warning will show at 2 min mark"
            );
          } else if (silentRefreshAttemptedRef.current) {
            console.log("Silent refresh already attempted for this token");
          }
        }
        // Case 3: Token expiry is far away (> silent refresh time)
        else if (timeUntilExpiry > silentRefreshTime) {
          console.log(
            `Token safe for now. Next check in ${Math.round(
              checkInterval / 1000
            )}s`
          );
        }
      } catch (error) {
        console.error("Error checking native token:", error);
        handleLogout();
      } finally {
        checkingTokenRef.current = false;
      }
    };

    // Check after some time for all environments
    const checkInterval = CHECK_INTERVAL;

    // Log the configuration
    console.log(
      `Configuration: Check interval: ${
        checkInterval / 1000
      } seconds, Idle timeout: 30 minutes`
    );

    // Initial check after component mounts
    const initialCheckTimeout = setTimeout(checkNativeTokenExpiry, 1000);

    // Set up interval for periodic checks
    const intervalId = setInterval(checkNativeTokenExpiry, checkInterval);

    return () => {
      clearTimeout(initialCheckTimeout);
      clearInterval(intervalId);
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
    };
  }, [handleLogout, showWarning, refreshToken, isUserIdle]);

  // Separate useEffect for countdown
  useEffect(() => {
    if (!showWarning || remainingTime === null || remainingTime <= 0) return;

    const countdownInterval = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev && prev > 0) {
          return prev - 1;
        } else {
          return 0;
        }
      });
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [showWarning]);

  // Add global event listener for user activity during token expiry warning
  useEffect(() => {
    if (!showWarning || isIdle || !isTokenExpiryWarningRef.current) return;

    const handleGlobalUserActivity = (e: Event) => {
      // Prevent multiple rapid calls
      e.stopPropagation();
      handleUserActivity();
    };

    // Small delay to prevent immediate triggering
    const timer = setTimeout(() => {
      window.addEventListener("click", handleGlobalUserActivity, {
        once: true,
      });
      window.addEventListener("keydown", handleGlobalUserActivity, {
        once: true,
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("click", handleGlobalUserActivity);
      window.removeEventListener("keydown", handleGlobalUserActivity);
    };
  }, [showWarning, isIdle, handleUserActivity]);

  return {
    isIdle,
    showWarning,
    remainingTime,
    getRemainingTime,
    handleOnIdle,
    setShowWarning,
    handleUserActivity,
    isRefreshing,
  };
};

export default IdleTimerHandler;
