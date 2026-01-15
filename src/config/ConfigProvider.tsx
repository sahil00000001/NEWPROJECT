// config/ConfigProvider.tsx
import React, {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";

// Default fallback
const defaultConfig: any = {
  apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3000",
  appName: import.meta.env.VITE_APP_NAME || "Default App",
  environment: "",
  ticketURL: "",
  assetURL: "",
  assetLiveViewUrl: "",
  otpLogin: "false",
  ssoLogin: "true",
  ticketURLV1: "",
  assetLiveViewUrlV2: "",
};

// Context
const ConfigContext = createContext<{ config: any }>({
  config: defaultConfig,
});

// Hook
export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within ConfigProvider");
  }
  return context;
};

// Provider with JSON loading
interface ConfigProviderProps {
  children: ReactNode;
}

export const ConfigProvider: React.FC<ConfigProviderProps> = ({ children }) => {
  const [config, setConfig] = useState<any>(defaultConfig);

  useEffect(() => {
    // JSON call happens here
    const loadConfig = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_AZURE_REDIRECT}config.json`,
          {
            cache: "no-cache",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (response.ok) {
          const loadedConfig = await response.json();

          // Merge with defaults (only non-empty values)
          const finalConfig: any = {
            apiUrl:
              (loadedConfig.apiUrl && loadedConfig.apiUrl.trim()) ||
              defaultConfig.apiUrl,
            appName:
              (loadedConfig.appName && loadedConfig.appName.trim()) ||
              defaultConfig.appName,
            environment:
              (loadedConfig.environment && loadedConfig.environment.trim()) ||
              defaultConfig.environment,
            ticketURL:
              (loadedConfig.ticketURL && loadedConfig.ticketURL.trim()) ||
              defaultConfig.ticketURL,
            assetURL:
              (loadedConfig.assetURL && loadedConfig.assetURL.trim()) ||
              defaultConfig.assetURL,
            assetLiveViewUrl:
              (loadedConfig.assetLiveViewUrl &&
                loadedConfig.assetLiveViewUrl.trim()) ||
              defaultConfig.assetLiveViewUrl,
            assetLiveViewUrlV2:
              (loadedConfig.assetLiveViewUrlV2 &&
                loadedConfig.assetLiveViewUrlV2.trim()) ||
              defaultConfig.assetLiveViewUrlV2,
            otpLogin:
              (loadedConfig.otpLogin && loadedConfig.otpLogin.trim()) ||
              defaultConfig.otpLogin,
            ssoLogin:
              (loadedConfig.ssoLogin && loadedConfig.ssoLogin.trim()) ||
              defaultConfig.ssoLogin,
            ticketURLV1:
              (loadedConfig.ticketURLV1 && loadedConfig.ticketURLV1.trim()) ||
              defaultConfig.ticketURLV1,
          };

          setConfig(finalConfig);

          // Store globally
          (window as any).__APP_CONFIG__ = finalConfig;
        }
      } catch (error) {
        console.warn("Config loading failed:", error);
        console.log("Using default config:", defaultConfig);
      }
    };

    loadConfig();
  }, []);

  return (
    <ConfigContext.Provider value={{ config }}>
      {children}
    </ConfigContext.Provider>
  );
};
