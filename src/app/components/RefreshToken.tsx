import { useEffect, useRef } from "react";
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom";
import { InteractionRequiredAuthError } from "@azure/msal-browser";

const TokenRefresh = () => {
  const { instance, accounts } = useMsal();
  const Navigate = useNavigate();
  const refreshingRef = useRef(false);

  useEffect(() => {
    const account = accounts[0];
    const request = {
      scopes: [],
    };

    if (!account) {
      return;
    }

    const refreshToken = async () => {
      if (refreshingRef.current) return;

      refreshingRef.current = true;
      try {
        await instance.acquireTokenSilent({
          ...request,
          account,
        });
        refreshingRef.current = false;
      } catch (error: any) {
        refreshingRef.current = false;

        if (error instanceof InteractionRequiredAuthError) {
          // Token refresh requires user interaction
          console.log("Token refresh requires interaction");
          localStorage.clear();
          sessionStorage.clear();
          Navigate("/");
        } else {
          console.error("Token refresh error:", error);
          // Only clear and redirect for definitive auth errors
          const errorMessage = error?.message || error?.errorMessage || "";
          if (
            errorMessage.includes("invalid_grant") ||
            errorMessage.includes("token_expired") ||
            errorMessage.includes("unauthorized")
          ) {
            localStorage.clear();
            sessionStorage.clear();
            Navigate("/");
          }
        }
      }
    };

    // Set the interval for 23 hours (just under 24 hours to ensure refresh happens)
    const interval = setInterval(refreshToken, 23 * 60 * 60 * 1000);

    // Run the token refresh function immediately on mount
    refreshToken();

    // Cleanup interval on component unmount
    return () => {
      clearInterval(interval);
    };
  }, [instance, accounts, Navigate]);

  return null; // This component doesn't render anything
};

export default TokenRefresh;
