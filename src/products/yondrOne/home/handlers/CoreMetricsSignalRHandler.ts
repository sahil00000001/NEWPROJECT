import { useEffect, useState, useCallback, useRef } from "react";
import { HubConnection, HubConnectionBuilder } from "@microsoft/signalr";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";

// Global registry to track ALL widget connections
const globalWidgetConnections = new Map<string, HubConnection>();
let navigationDetectionSetup = false;

// Track which widgets are currently connecting to prevent duplicates
const connectingWidgets = new Set<string>();

const CoreMetricsSignalRHandler = ({
  type,
  payload = null,
  enableConnection = true,
}: {
  type: string;
  payload?: any;
  enableConnection?: boolean;
}) => {
  const [coreMetricsData, setCoreMetricsData] = useState<any>([]);
  const [showConnectionOut, setShowConnectionOut] = useState<boolean>(false);
  const [connection, setConnection] = useState<HubConnection | null>(null);
  const [currentPayload, setCurrentPayload] = useState<any>(payload);
  const isConnecting = useRef(false);
  const hasInitialized = useRef(false);
  const dataTimeoutRef = useRef<any>(null);
  const retryTimeoutRef = useRef<any>(null);
  const widgetId = useRef(`${type}-${Math.random().toString(36).substr(2, 9)}`);

  // Add a stable reference to prevent re-initialization
  const stableTypeRef = useRef(type);

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  // Handle enableConnection changes
  useEffect(() => {
    if (!enableConnection) {
      // Clear data when connection is disabled
      setCoreMetricsData([]);
      setShowConnectionOut(false);

      // Stop any existing connection
      if (connection) {
        stopConnection();
      }

      // Reset initialization flag
      hasInitialized.current = false;

      return;
    }
  }, [enableConnection]);

  // Early return and data clearing when siteName is null
  useEffect(() => {
    if (!defaultSite || defaultSite === null || defaultSite === undefined) {
      // Clear data when siteName is null
      setCoreMetricsData([]);
      setShowConnectionOut(false);

      // Stop any existing connection
      if (connection) {
        stopConnection();
      }

      return;
    }
  }, [defaultSite]);

  // Function to detect navigation - Remove from useEffect dependencies
  const setupNavigationDetection = useCallback(() => {
    if (navigationDetectionSetup) return;
    navigationDetectionSetup = true;

    // Detect route changes via history API
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      connectingWidgets.clear(); // Clear connecting widgets
      disconnectAllWidgetConnections();
      return originalPushState.apply(this, args);
    };

    history.replaceState = function (...args) {
      connectingWidgets.clear(); // Clear connecting widgets
      disconnectAllWidgetConnections();
      return originalReplaceState.apply(this, args);
    };

    // Detect back/forward button
    window.addEventListener("popstate", () => {
      connectingWidgets.clear();
      disconnectAllWidgetConnections();
    });

    // Detect page unload
    window.addEventListener("beforeunload", () => {
      connectingWidgets.clear();
      disconnectAllWidgetConnections();
    });
  }, []);

  // STEP 2: Function to disconnect ALL widget connections
  const disconnectAllWidgetConnections = useCallback(async () => {
    if (globalWidgetConnections.size === 0) {
      return;
    }

    const disconnectPromises: Promise<void>[] = [];

    for (const [widgetId, connection] of globalWidgetConnections) {
      disconnectPromises.push(
        (async () => {
          try {
            if (connection && connection.state === "Connected") {
              await connection.stop();
            }
          } catch (error) {
            console.error(`Error stopping connection ${widgetId}:`, error);
          }
        })()
      );
    }

    // Wait for all disconnections to complete
    await Promise.all(disconnectPromises);

    // Clear the registry
    globalWidgetConnections.clear();
  }, []);

  const handleReceivedData = useCallback((receivedData: any) => {
    if (receivedData) {
      setCoreMetricsData(receivedData);
      setShowConnectionOut(false);
    }
  }, []);

  // Enhanced initializeConnection with better duplicate prevention
  const initializeConnection = useCallback(
    async (customPayload: any = null) => {
      // Early return if connection is disabled
      if (!enableConnection) {
        return;
      }

      // Early return if defaultSite is null/undefined
      if (!defaultSite || defaultSite === null || defaultSite === undefined) {
        setCoreMetricsData([]);
        return;
      }

      const connectionKey = `${type}-${defaultSite}`;

      // Check if VITE_APP_NAME is "ClientPortal" and return early
      if (import.meta.env.VITE_APP_NAME === "ClientPortal") {
        return;
      }

      // Prevent duplicate connections for same widget type
      if (connectingWidgets.has(connectionKey)) {
        return;
      }

      if (isConnecting.current) {
        return;
      }

      if (connection?.state === "Connected") {
        try {
          const payloadObject = {
            WidgetType: type,
            ...(customPayload || payload || {}),
          };

          await connection.invoke("RegisterWidgets", {
            Sitename: defaultSite,
            WidgetConfigs: [payloadObject],
          });

          setCurrentPayload(payloadObject);
          return;
        } catch (err) {
          console.error(`${type}: Error updating widget data:`, err);
        }
      }

      // Mark this widget type as connecting
      connectingWidgets.add(connectionKey);
      isConnecting.current = true;
      const url = import.meta.env.VITE_API_URL;
      const HUB_URL = url.replace(/\/api\//, "/");
      try {
        // Ensure token exists before attempting connection
        const token = localStorage.getItem("token");
        if (!token) {
          console.warn(`[SignalR CoreMetrics ${type}] No token available, retrying in 1 second...`);
          setShowConnectionOut(true);
          isConnecting.current = false;
          connectingWidgets.delete(connectionKey);

          // Retry after 1 second if token isn't available yet
          retryTimeoutRef.current = setTimeout(() => {
            if (enableConnection && defaultSite) {
              initializeConnection(customPayload);
            }
          }, 1000);
          return;
        }


        const newConnection = new HubConnectionBuilder()
          .withUrl(HUB_URL + "dashboardHub", {
            accessTokenFactory: (): any => localStorage.getItem("token"),
          })
          .withAutomaticReconnect([0, 2000, 5000, 10000])
          .build();

        await newConnection.start();

        let payloadObject = {
          WidgetType: type,
          ...(customPayload || payload || {}),
        };

        newConnection.on("ReceiveWidgetData", handleReceivedData);

        await newConnection.invoke("RegisterWidgets", {
          Sitename: defaultSite,
          WidgetConfigs: [payloadObject],
        });

        setCurrentPayload(payloadObject);
        setConnection(newConnection);
        setShowConnectionOut(false);
        hasInitialized.current = true;

        // Register this connection in global registry
        globalWidgetConnections.set(widgetId.current, newConnection);
      } catch (err) {
        console.error(`[SignalR CoreMetrics ${type}] Connection error:`, err);
        console.error(`[SignalR CoreMetrics ${type}] Hub URL: ${HUB_URL}dashboardHub`);
        console.error(`[SignalR CoreMetrics ${type}] Site: ${defaultSite}, Payload:`, payload);
        setShowConnectionOut(true);
      } finally {
        isConnecting.current = false;
        connectingWidgets.delete(connectionKey);
      }
    },
    [
      defaultSite,
      type,
      payload,
      connection,
      handleReceivedData,
      enableConnection,
    ]
  );

  const handleSignalRPayload = async (newPayload: any) => {
    // Early return if connection is disabled
    if (!enableConnection) {
      return;
    }

    // Early return if defaultSite is null/undefined
    if (!defaultSite || defaultSite === null || defaultSite === undefined) {
      setCoreMetricsData([]);
      return;
    }

    if (connection?.state === "Connected") {
      const payloadObject = {
        WidgetType: type,
        ...newPayload,
      };

      try {
        await connection.invoke("RegisterWidgets", {
          Sitename: defaultSite,
          WidgetConfigs: [payloadObject],
        });

        setCurrentPayload(payloadObject);
      } catch (err) {
        await initializeConnection(newPayload);
      }
    } else {
      await initializeConnection(newPayload);
    }
  };

  const stopConnection = useCallback(async () => {
    if (dataTimeoutRef.current) {
      clearTimeout(dataTimeoutRef.current);
      dataTimeoutRef.current = null;
    }

    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    if (connection) {
      try {
        connection.off("ReceiveWidgetData");
        connection.off("RegisterWidgets");
        connection.off("close");
        connection.off("reconnected");
        await connection.stop();
        setConnection(null);
      } catch (err) {
        console.log(`${type}: Expected error stopping connection`);
      }
    }

    // Remove from global registry and connecting set
    globalWidgetConnections.delete(widgetId.current);
    connectingWidgets.delete(`${type}-${defaultSite}`);
  }, [connection, type, defaultSite]);

  // useEffect with minimal dependencies
  useEffect(() => {
    // Early return if connection is disabled
    if (!enableConnection) {
      return;
    }

    // Early return if defaultSite is null/undefined
    if (!defaultSite || defaultSite === null || defaultSite === undefined) {
      return;
    }

    // Setup navigation detection once
    setupNavigationDetection();

    // Initialize connection if not already done
    if (!hasInitialized.current) {
      initializeConnection();
    }

    return () => {
      stopConnection();
      hasInitialized.current = false;
    };
  }, [stableTypeRef.current, defaultSite, enableConnection]); // Added enableConnection to dependencies

  useEffect(() => {
    // Early return if connection is disabled
    if (!enableConnection) {
      return;
    }

    // Early return if defaultSite is null/undefined
    if (!defaultSite || defaultSite === null || defaultSite === undefined) {
      return;
    }

    const handleNetworkChange = async () => {
      if (navigator.onLine && !isConnecting.current) {
        if (!connection || connection.state !== "Connected") {
          await initializeConnection(currentPayload);
        }
      } else {
        setShowConnectionOut(true);
      }
    };

    const handleOffline = () => {
      setShowConnectionOut(true);
    };

    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("offline", handleOffline);
    };
  }, [type, currentPayload, defaultSite, enableConnection]); // Added enableConnection to dependencies

  return { coreMetricsData, showConnectionOut, handleSignalRPayload };
};

export default CoreMetricsSignalRHandler;
