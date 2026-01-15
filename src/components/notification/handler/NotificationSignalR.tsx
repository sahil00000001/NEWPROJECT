import { useEffect, useState, useCallback, useRef } from "react";
import { HubConnection, HubConnectionBuilder } from "@microsoft/signalr";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import { NotificationData } from "../model/constants";

// GLOBAL SHARED CONNECTION FOR NOTIFICATIONS
let sharedNotificationConnection: HubConnection | null = null;
const notificationSubscribers = new Map<
  string,
  (data: NotificationData) => void
>();
let isCreatingConnection = false;
let connectionPromise: Promise<void> | null = null;
let lastNotificationData: NotificationData | null = null;

const createSharedNotificationConnection =
  async (): Promise<HubConnection | null> => {
    // Skip for certain app types
    if (
      import.meta.env.VITE_APP_NAME === "ClientPortal" ||
      import.meta.env.VITE_APP_NAME === "Global"
    ) {
      return null;
    }

    if (isCreatingConnection) {
      return null;
    }

    isCreatingConnection = true;

    try {
      const url = import.meta.env.VITE_API_URL;
      const HUB_URL = url.replace(/\/api\//, "/");

      const newConnection = new HubConnectionBuilder()
        .withUrl(HUB_URL + "widgetHub", {
          accessTokenFactory: (): string => localStorage.getItem("token") || "",
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .build();

      await newConnection.start();

      // Set up global notification data handler
      newConnection.on(
        "ReceiveWidgetData",
        (receivedData: NotificationData) => {
          lastNotificationData = receivedData;
          notificationSubscribers.forEach((callback) => {
            callback(receivedData);
          });
        }
      );

      sharedNotificationConnection = newConnection;
      return newConnection;
    } catch (error) {
      throw error;
    } finally {
      isCreatingConnection = false;
    }
  };

const NotificationSignalR = ({ type, payload = null }: any) => {
  const [data, setData] = useState<NotificationData | null>(
    lastNotificationData || null
  );
  const [showConnectionOut, setShowConnectionOut] = useState<boolean>(false);
  const [currentPayload, setCurrentPayload] = useState<any>(payload);
  const hasInitialized = useRef(false);
  const subscriberId = useRef(
    `notification-${Math.random().toString(36).substr(2, 9)}`
  );

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const handleReceivedData = useCallback((receivedData: NotificationData) => {
    if (receivedData) {
      setData(receivedData);
      setShowConnectionOut(false);
    }
  }, []);

  const initializeNotificationConnection = useCallback(
    async (customPayload: any = null) => {
      // Skip for certain app types
      if (
        import.meta.env.VITE_APP_NAME === "ClientPortal" ||
        import.meta.env.VITE_APP_NAME === "Global"
      ) {
        return;
      }

      // Add subscriber first
      notificationSubscribers.set(subscriberId.current, handleReceivedData);

      // If shared connection exists and is connected, just register the widget
      if (sharedNotificationConnection?.state === "Connected") {
        try {
          const payloadObject = {
            WidgetType: type,
            ...(customPayload || payload || {}),
          };

          await sharedNotificationConnection.invoke("RegisterWidgets", {
            Sitename: defaultSite,
            WidgetConfigs: [payloadObject],
          });

          setCurrentPayload(payloadObject);
          setShowConnectionOut(false);
          hasInitialized.current = true;

          // Set initial data if available
          if (lastNotificationData) {
            setData(lastNotificationData);
          }

          return;
        } catch (err) {
          console.error(`Error registering notification subscriber:`, err);
        }
      }

      // Create connection if it doesn't exist
      if (
        !sharedNotificationConnection ||
        sharedNotificationConnection.state !== "Connected"
      ) {
        // If connection is already being created, wait for it
        if (connectionPromise) {
          await connectionPromise;
        } else {
          // Create new connection
          connectionPromise = createSharedNotificationConnection().then(() => {
            connectionPromise = null;
          });
          await connectionPromise;
        }
      }

      // Register widget with the shared connection
      if (sharedNotificationConnection?.state === "Connected") {
        try {
          const payloadObject = {
            WidgetType: type,
            ...(customPayload || payload || {}),
          };

          await sharedNotificationConnection.invoke("RegisterWidgets", {
            Sitename: defaultSite,
            WidgetConfigs: [payloadObject],
          });

          setCurrentPayload(payloadObject);
          setShowConnectionOut(false);
          hasInitialized.current = true;

          // Set initial data if available
          if (lastNotificationData) {
            setData(lastNotificationData);
          }
        } catch (err) {
          console.error(`Error initializing notification subscriber:`, err);
          setShowConnectionOut(true);
        }
      }
    },
    [defaultSite, type, payload, handleReceivedData]
  );

  const handleSignalRPayload = async (newPayload: any) => {
    if (JSON.stringify(newPayload) === JSON.stringify(currentPayload)) {
      return;
    }
    if (sharedNotificationConnection?.state === "Connected") {
      const payloadObject = {
        WidgetType: type,
        ...newPayload,
      };

      try {
        await sharedNotificationConnection.invoke("RegisterWidgets", {
          Sitename: defaultSite,
          WidgetConfigs: [payloadObject],
        });

        setCurrentPayload(payloadObject);
      } catch (err) {
        await initializeNotificationConnection(newPayload);
      }
    } else {
      await initializeNotificationConnection(newPayload);
    }
  };

  const cleanup = useCallback(() => {
    // Remove subscriber
    notificationSubscribers.delete(subscriberId.current);

    // DELAY cleanup of shared connection to prevent rapid mount/unmount issues
    if (notificationSubscribers.size === 0 && sharedNotificationConnection) {
      setTimeout(() => {
        // Double-check that there are still no subscribers after delay
        if (
          notificationSubscribers.size === 0 &&
          sharedNotificationConnection
        ) {
          sharedNotificationConnection.stop().catch(console.error);
          sharedNotificationConnection = null;
          lastNotificationData = null;
        }
      }, 2000); // 2 second delay for notifications (longer than widgets)
    }
  }, []);

  // Initialize connection
  useEffect(() => {
    if (!hasInitialized.current) {
      initializeNotificationConnection();
    }

    return () => {
      cleanup();
      hasInitialized.current = false;
    };
  }, []); // Empty dependency array - only run once per instance

  // Handle network changes
  useEffect(() => {
    const handleNetworkChange = async () => {
      if (navigator.onLine) {
        if (
          !sharedNotificationConnection ||
          sharedNotificationConnection.state !== "Connected"
        ) {
          hasInitialized.current = false;
          await initializeNotificationConnection(currentPayload);
        }
      } else {
        setShowConnectionOut(true);
      }
    };

    const handleOffline = () => setShowConnectionOut(true);

    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("offline", handleOffline);
    };
  }, [initializeNotificationConnection, currentPayload]);

  // Return the latest available data
  const protectedData: NotificationData | null =
    data || lastNotificationData || null;

  return {
    data: protectedData,
    showConnectionOut,
    handleSignalRPayload,
  };
};

export default NotificationSignalR;
