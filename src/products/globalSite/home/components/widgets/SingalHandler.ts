import { useEffect, useState, useCallback, useRef } from "react";
import { HubConnection, HubConnectionBuilder } from "@microsoft/signalr";
import { useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";

const SignalRHandlers = ({ type, payload = null }: any) => {
  const [data, setData] = useState<any>([]);
  const [showConnectionOut, setShowConnectionOut] = useState<boolean>(false);
  const [connection, setConnection] = useState<HubConnection | null>(null);
  const [currentPayload, setCurrentPayload] = useState<any>(payload);
  const isConnecting = useRef(false);
  const hasInitialized = useRef(false);
  const dataTimeoutRef = useRef<any>(null);

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  const handleReceivedData = useCallback((receivedData: any) => {
    if (receivedData) {
      setData(receivedData);
      setShowConnectionOut(false);
    }
  }, []);

  const initializeConnection = useCallback(
    async (customPayload: any = null) => {
      if (isConnecting.current) {
        console.log("Connection in progress, skipping initialization");
        return;
      }

      if (connection?.state === "Connected") {
        try {
          const payloadObject = {
            WidgetType: type,

            ...(customPayload || payload || {}),
          };

          await connection.invoke("RegisterGlobalWidgets", {
            Sitename: defaultSite,
            WidgetConfigs: [payloadObject],
          });

          setCurrentPayload(payloadObject);
          return;
        } catch (err) {
          console.error("Error updating widget data:", err);
        }
      }

      isConnecting.current = true;
      console.log("Initializing connection...");

      isConnecting.current = true;
      console.log("Initializing connection...");
      const url = import.meta.env.VITE_API_URL;
      const baseUrl = url.replace(/\/api(\/)?$/, "");
      const newConnection = new HubConnectionBuilder()
        .withUrl(`${baseUrl}/global-widget-hub`, {
          accessTokenFactory: (): any => localStorage.getItem("token"),
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .build();

      try {
        await newConnection.start();

        let payloadObject = {
          WidgetType: type,
          ...(customPayload || payload || {}),
        };

        newConnection.on("ReceiveGlobalWidgetData", handleReceivedData);

        await newConnection.invoke("RegisterGlobalWidgets", {
          Sitename: defaultSite,
          WidgetConfigs: [payloadObject],
        });

        setCurrentPayload(payloadObject);
        setConnection(newConnection);
        setShowConnectionOut(false);
        hasInitialized.current = true;
      } catch (err) {
        console.error("SignalR connection error:", err);
        setShowConnectionOut(true);
      } finally {
        isConnecting.current = false;
      }
    },
    [defaultSite, type, payload, connection, handleReceivedData]
  );

  const handleSignalRPayload = async (newPayload: any) => {
    if (connection?.state === "Connected") {
      const payloadObject = {
        WidgetType: type,
        ...newPayload,
      };

      try {
        await connection.invoke("RegisterGlobalWidgets", {
          Sitename: defaultSite,
          WidgetConfigs: [payloadObject],
        });

        setCurrentPayload(payloadObject);
      } catch (err) {
        console.error("Error updating widget data:", err);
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

    if (connection) {
      try {
        connection.off("ReceiveGlobalWidgetData");
        connection.off("RegisterGlobalWidgets");
        connection.off("close");
        connection.off("reconnected");
        await connection.stop();
        setConnection(null);
      } catch (err) {
        console.error("Error stopping SignalR connection:", err);
      }
    }
  }, [connection]);

  useEffect(() => {
    if (!hasInitialized.current) {
      initializeConnection();
    }

    return () => {
      stopConnection();
      hasInitialized.current = false;
    };
  }, [type]);

  useEffect(() => {
    const handleNetworkChange = async () => {
      if (navigator.onLine && !isConnecting.current) {
        if (!connection || connection.state !== "Connected") {
          await initializeConnection(currentPayload);
        }
      } else {
        setShowConnectionOut(true);
      }
    };

    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", () => setShowConnectionOut(true));

    return () => {
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("offline", () => setShowConnectionOut(true));
    };
  }, [initializeConnection, connection, currentPayload]);

  return { data, showConnectionOut, handleSignalRPayload };
};

export default SignalRHandlers;
