import React from "react";
import ReactDOM from "react-dom/client";
import { MsalProvider } from "@azure/msal-react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { InitMsal } from "./core/providers/authProviders/AuthProviders";
import "./fonts.css";
import "./index.css";
import App from "./app/App";
import { CssBaseline } from "@mui/material";
// import theme from "./theme";
// import ThemeProvider from "./theme";
import { Store } from "./store/Store";
import "./core/i18n/i18n";
import { IntlProvider } from "react-intl";
import ThemeProvider from "./theme/ThemeProvider";

import "@fortawesome/fontawesome-free/css/all.min.css";
import "leaflet/dist/leaflet.css";
import "flag-icons/css/flag-icons.min.css";
import { ConfigProvider } from "./config/ConfigProvider";

const MsalInstance = InitMsal();
const userLocale = navigator.language;
// Cleanup existing service workers and caches on app load
const cleanupServiceWorkerAndCache = async () => {
  try {
    // Unregister all service workers
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        registrations.map(registration => {
          console.log('Service worker unregistered:', registration.scope);
          return registration.unregister();
        })
      );
    }

    // Clear all caches
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map(cacheName => {
          console.log('Cache deleted:', cacheName);
          return caches.delete(cacheName);
        })
      );
    }
  } catch (error) {
    console.error('Error during service worker and cache cleanup:', error);
  }
};

// Execute cleanup immediately
cleanupServiceWorkerAndCache();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfigProvider>
      <MsalProvider instance={MsalInstance}>
        <BrowserRouter>
          <Provider store={Store}>
            <ThemeProvider>
              <IntlProvider locale={userLocale}>
                <CssBaseline />
                <App />
              </IntlProvider>
            </ThemeProvider>
          </Provider>
        </BrowserRouter>
      </MsalProvider>
    </ConfigProvider>
  </React.StrictMode>
);
