import "./App.scss";
import {
  AuthenticatedTemplate,
  UnauthenticatedTemplate,
} from "@azure/msal-react";
import AppRoutes from "../routes/AppRoutes";
import AppHandlers from "./handlers/AppHandlers";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import LoginView from "./components/LoginView";
// import Navigation from "../components/navigation/Navigation";
import Toast from "../components/toast/Toast";
import globalRouter from "./../core/globalRouter";
import Loader from "../components/loader/Loader";
import IdleTimer from "./components/IdleTimer";
import TokenRefresh from "./components/RefreshToken";

import { useDispatch } from "react-redux";
import { useEffect } from "react";
// import { setSiteName } from "./redux/AppRedux";
import { ROUTE_NAME } from "./constants/AppConstants";
import { setUserProfilePicture } from "./redux/AppRedux";

// Import Application Insights
import { AppInsightsContext } from "@microsoft/applicationinsights-react-js";
import { reactPlugin } from "../services/appInsights";
import MainLayout from "../components/navigation/MainLayout";

function App() {
  const {
    accounts,
    loginError,
    nativeUser,
    validateSSO,
    defaultSite,
    pathAfterCom,
  } = AppHandlers();
  const navigate = useNavigate();
  globalRouter.navigate = navigate;
  const location = useLocation();
  const locationPath = location.pathname === "/home";
  const dispatch = useDispatch();

  // Initialize profile picture from localStorage on app startup
  useEffect(() => {
    const storedProfilePicture = localStorage.getItem("userProfilePicture");
    if (storedProfilePicture) {
      dispatch(setUserProfilePicture(storedProfilePicture));
    }
  }, [dispatch]);

  useEffect(() => {
    const siteName = location?.pathname?.split("/")[1];
    if (!siteName || ROUTE_NAME.includes(siteName)) {
      return;
    }

    // dispatch(setSiteName(siteName));
  }, [location?.pathname, dispatch]);

  // Native user login
  if (nativeUser && nativeUser?.nativeLogin) {
    return (
      <AppInsightsContext.Provider value={reactPlugin}>
        <Loader />
        <Toast />
        <MainLayout>
          <AppRoutes />
        </MainLayout>
      </AppInsightsContext.Provider>
    );
  }

  return (
    <AppInsightsContext.Provider value={reactPlugin}>
      <AuthenticatedTemplate>
        {/* Show content only when SSO validation is complete and successful */}
        {validateSSO !== null &&
          loginError?.length === 0 &&
          defaultSite !== null && (
            <>
              {!locationPath && <Loader />}
              <Toast />
              <TokenRefresh />
              <IdleTimer />
              <MainLayout>
                <AppRoutes />
              </MainLayout>
            </>
          )}

        {/* Show login view if there's an error or no accounts */}
        {((accounts && accounts?.length === 0) || loginError?.length > 0) && (
          <LoginView />
        )}

        {/* Show loader while validating SSO */}
        {validateSSO === null &&
          loginError?.length === 0 &&
          accounts?.length > 0 && <Loader />}

      </AuthenticatedTemplate>

      <UnauthenticatedTemplate>
        <LoginView />
        <Routes>
          <Route path="/" element={<Navigate to={pathAfterCom || "/home"} />} />
          <Route path="*" element={<Navigate to={pathAfterCom || "/home"} />} />
        </Routes>
      </UnauthenticatedTemplate>
    </AppInsightsContext.Provider>
  );
}

export default App;
