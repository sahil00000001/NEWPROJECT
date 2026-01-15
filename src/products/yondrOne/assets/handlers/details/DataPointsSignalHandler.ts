import { useState, useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";

const dataPointsSignalHandler = (assetId: number, siteId: number) => {
  const [dataPoints, setDataPoints] = useState<any[]>([]);
  const [connectionState, setConnectionState] = useState("disconnected");
  const connectionRef = useRef<any>(null);

  useEffect(() => {
    if (!assetId || !siteId) return;

    const url = import.meta.env.VITE_API_URL;
    const HUB_URL = url.replace(/\/api\//, "/");
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL + "assetdatapoints")
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connectionRef.current = connection;

    connection.on("ReceiveInitialAssetDataPointsData", (data) => {
      setDataPoints(
        data.map((row: any) => ({
          ...row,
          id: row.id,
          tag: row.tag,
          endPointName: row.tag,
          focus: row.isFocus,
        }))
      );
    });

    connection.on("ReceiveAssetData", (updatedPoint) => {
      setDataPoints((prev: any) =>
        prev.map((point: any) =>
          point.tag === updatedPoint.tag.split(":")[2]
            ? { ...point, currentValue: updatedPoint.currentValue }
            : point
        )
      );
    });

    connection.onreconnecting(() => setConnectionState("reconnecting"));
    connection.onreconnected(() => setConnectionState("connected"));
    connection.onclose(() => setConnectionState("disconnected"));

    const startConnection = async () => {
      try {
        setConnectionState("connecting");
        await connection.start();
        setConnectionState("connected");
        await connection.invoke("SubscribeToAsset", assetId, siteId);
      } catch (err) {
        console.error("Connection failed:", err);
        setConnectionState("error");
      }
    };

    startConnection();

    return () => {
      connection.stop();
    };
  }, [assetId, siteId]);

  return { dataPoints, connectionState };
};

export default dataPointsSignalHandler;
