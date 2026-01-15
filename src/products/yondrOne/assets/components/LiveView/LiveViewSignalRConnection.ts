import { useEffect, useRef } from "react";
import {
  HubConnection,
  HubConnectionBuilder
} from "@microsoft/signalr";

export interface EndpointDto {
  tag: string;
  realVal: number | null;
  recordedAt: string | null;
  rUnixTimeAt: number | null;
  isFocus: boolean;
}

interface LiveViewSignalRProps {
  assetId: number | null | undefined;
  siteId?: number;
  onLiveUpdateReceived: (data: EndpointDto) => void;
}

const LiveViewSignalRConnection = ({
  assetId,
  siteId,
  onLiveUpdateReceived,
}: LiveViewSignalRProps) => {
  const connectionRef = useRef<HubConnection | null>(null);
  const latestAssetIdRef = useRef(assetId);
  const onLiveUpdateRef = useRef(onLiveUpdateReceived);

  useEffect(() => {
    latestAssetIdRef.current = assetId;
    onLiveUpdateRef.current = onLiveUpdateReceived;
  }, [assetId, onLiveUpdateReceived]);

  useEffect(() => {
    if (!assetId) return;
    let baseUrl = import.meta.env.VITE_API_URL || window.location.origin;
    baseUrl = baseUrl.replace(/\/$/, '');
    baseUrl = baseUrl.replace(/\/api\/?$/i, '');
    
    const HUB_URL = `${baseUrl}/assetliveview`;

    const newConnection = new HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem("token") || "",
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    connectionRef.current = newConnection;

    const start = async () => {
      try {
        await newConnection.start();
        if (latestAssetIdRef.current) {
          await newConnection.invoke("SubscribeToAsset", latestAssetIdRef.current, siteId);
              
        }
      } catch (err) {
        console.error("SignalR Connection Error:", err);
      }
    };
    newConnection.on("ReceiveAssetData", (data: EndpointDto) => {
      if (onLiveUpdateRef.current) {
        onLiveUpdateRef.current(data);
      }
    });

    newConnection.onreconnecting((error) => {
      console.warn("SignalR Reconnecting...", error);
    });

    newConnection.onreconnected(() => {
      if (latestAssetIdRef.current) {
        newConnection.invoke("SubscribeToAsset", latestAssetIdRef.current, siteId)
          .then(() => console.log("Re-subscription successful"))
          .catch((err) => console.error("Re-subscription failed:", err));
      }
    });

    newConnection.onclose((error) => {
      console.error("SignalR Connection Closed", error);
    });

    start();

    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop()
          .then(() => console.log("Connection stopped cleanly"))
          .catch((err) => console.error("Error stopping connection:", err));
      }
      connectionRef.current = null;
    };
  }, [assetId, siteId]);

  return;
};

export default LiveViewSignalRConnection;