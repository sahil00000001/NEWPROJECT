import { useRef, useState, useMemo, useEffect } from "react";
import "./ViewFloorPlan.scss";
import { ViewFloorPlanPopupProps } from "../models/FloorPlanInterfaces";
import {
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlow,
  useStore,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import * as MuiIcons from "@mui/icons-material";
import { DeviceUnknown } from "@mui/icons-material";
import { viewNodeTypes } from "../constants/FloorPlanConstants";
import { useTranslation } from "react-i18next";

const getIconByName = (iconName: string) => {
  if (
    iconName &&
    typeof iconName === "string" &&
    MuiIcons[iconName as keyof typeof MuiIcons]
  ) {
    return MuiIcons[iconName as keyof typeof MuiIcons];
  }
  return DeviceUnknown;
};

const BackgroundImage = ({ imageUrl }: { imageUrl?: string }) => {
  const transform = useStore((state) => state.transform);
  const [x, y, zoom] = transform;

  if (!imageUrl) return null;

  const fullImageUrl = imageUrl.startsWith("blob:")
    ? imageUrl
    : imageUrl.startsWith("http")
    ? imageUrl
    : `${import.meta.env.VITE_API_URL.replace("api/", "")}Uploads/005_FloorPlan/${imageUrl}`;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "5000px",
        height: "5000px",
        backgroundImage: `url(${fullImageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
        opacity: 0.7,
        pointerEvents: "none",
        transform: `translate(${x}px, ${y}px) scale(${zoom})`,
        transformOrigin: "0 0",
        zIndex: 0,
      }}
    />
  );
};

function ViewFloorPlan({ floorPlan, onClose }: ViewFloorPlanPopupProps) {
  const { t } = useTranslation(["floorPlan"]);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [backgroundImage, setBackgroundImage] = useState<string | undefined>(undefined);

  const isValidJson = (jsonString: string) => {
    if (!jsonString) return false;
    try {
      JSON.parse(jsonString);
      return true;
    } catch (e) {
      return false;
    }
  };

  const parsedData = useMemo(() => {
    if (floorPlan?.floorData && isValidJson(floorPlan.floorData)) {
      return JSON.parse(floorPlan.floorData);
    }
    return null;
  }, [floorPlan?.floorData]);

  const floorPlanData = useMemo(() => {
    if (!parsedData || !parsedData.nodes) return { nodes: [], edges: [] };

    const processedNodes = parsedData.nodes.map((node: any) => {
      const nodeCopy = { ...node };
      if (nodeCopy.data) {
        if (nodeCopy.data.iconName) {
          nodeCopy.data.icon = getIconByName(nodeCopy.data.iconName);
        } else if (nodeCopy.data.originalData?.icon) {
          nodeCopy.data.icon = getIconByName(nodeCopy.data.originalData.icon);
        } else if (nodeCopy.type === "BaseNode") {
          nodeCopy.data.icon = DeviceUnknown;
        }
      }
      return nodeCopy;
    });

    return {
      nodes: processedNodes,
      edges: parsedData.edges || [],
    };
  }, [parsedData]);

  useEffect(() => {
    let bgImage = "";
    
    if (parsedData?.backgroundImage) {
      bgImage = parsedData.backgroundImage;
    }
    
    if (!bgImage && floorPlan?.layerFilePaths && Array.isArray(floorPlan.layerFilePaths)) {
      const backgroundPath = floorPlan.layerFilePaths.find(
        (item: any) => Array.isArray(item) && item[0] === "background"
      );
      if (backgroundPath && backgroundPath[1]) {
        bgImage = backgroundPath[1];
      }
    }
    
    if (!bgImage && parsedData?.layers?.length > 0) {
      const layerWithImage = parsedData.layers.find(
        (layer: any) => layer.backgroundImage
      );
      if (layerWithImage?.backgroundImage) {
        bgImage = layerWithImage.backgroundImage;
      }
    }
    
    setBackgroundImage(bgImage || undefined);
  }, [parsedData, floorPlan]);

  return (
    <div className="view-flow-overlay">
      <div className="view-flow-popup">
        <div className="popup-header">
          <h3>{floorPlan?.name}</h3>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <div className="popup-content">
          {floorPlanData?.nodes?.length !== 0 ? (
            <div
              className="reactflow-wrapper"
              ref={reactFlowWrapper}
              style={{ width: "100%", height: "100%" }}
            >
              <ReactFlow
                nodes={floorPlanData.nodes}
                edges={floorPlanData.edges}
                nodeTypes={viewNodeTypes}
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                defaultEdgeOptions={{
                  type: "smoothstep",
                  markerEnd: { type: MarkerType.ArrowClosed },
                }}
                defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                minZoom={0.1}
                maxZoom={4}
                fitView={false}
                proOptions={{ hideAttribution: true }}
                style={{ background: "#f8f8f8" }}
              >
                {backgroundImage && <BackgroundImage imageUrl={backgroundImage} />}
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={12}
                  size={1}
                  color="#ccc"
                />
              </ReactFlow>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontWeight: "bold",
                fontSize: "18px",
                height: "100%",
              }}
            >
              {t("noFloorPlan", { ns: ["floorPlan"] })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewFloorPlan;