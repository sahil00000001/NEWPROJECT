import React, { memo, useRef, useEffect, useState } from "react";
import {
  Handle,
  Position,
  NodeProps,
  NodeResizer,
  useReactFlow,
  useUpdateNodeInternals,
  useStore,
} from "@xyflow/react";
import "./BaseNode.scss";
import Tooltip from "@mui/material/Tooltip";
import { DeviceUnknown } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getShapeStyle, NodeShape } from "../ShapeTypes";
import RotationHandle from "./RotationHandle";
import { useTranslation } from "react-i18next";

const BaseNode = ({ data, id, selected }: NodeProps<any>) => {
  const { t } = useTranslation(["floorPlan"]);
  const Icon = data.icon || DeviceUnknown;
  const navigate = useNavigate();
  const nodeRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 180, height: 80 });
  const { setNodes } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const rotation = data.rotation || 0;

  // ✅ Get current zoom level to calculate true dimensions
  const zoom = useStore((state) => state.transform[2]);

  const nodeShape = data.shape || NodeShape.RECTANGLE;
  const shapeStyle = getShapeStyle(nodeShape);

  const needsContentTransform = [
    NodeShape.DIAMOND,
    NodeShape.PARALLELOGRAM,
  ].includes(nodeShape);

  // Monitor node size changes with ResizeObserver
  useEffect(() => {
    if (!nodeRef.current) return;

    const updateDimensions = () => {
      if (nodeRef.current) {
        const rect = nodeRef.current.getBoundingClientRect();
        // ✅ CRITICAL: Divide by zoom to get actual logical dimensions
        setDimensions({
          width: rect.width / zoom,
          height: rect.height / zoom,
        });
      }
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });

    resizeObserver.observe(nodeRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [zoom]);

  // ✅ FIXED: Font sizes now purely proportional to box dimensions
  // No minimum constraints - font scales directly with box size
  const baseFontSize = dimensions.width / 12; // Static label font
  const iconSize = dimensions.width / 7; // Icon size
  const displayNameSize = dimensions.width / 13; // Display name font (reduced from /10 to /13)

  const contentStyle: React.CSSProperties = needsContentTransform
    ? {
        transform:
          nodeShape === NodeShape.DIAMOND ? "rotate(-45deg)" : "skew(20deg)",
        display: "flex",
        flexDirection: "column",
        width: "100%",
      }
    : {};

  const handleContextMenu = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    // ✅ FIXED: Use data attribute instead of title for i18n compatibility
    if (target.closest('[data-rotation-handle="true"]')) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    event.preventDefault();
    const customEvent = new CustomEvent("nodeContextMenu", {
      detail: {
        nodeId: id,
        x: event.clientX,
        y: event.clientY,
      },
    });
    window.dispatchEvent(customEvent);
  };

  const handleDisplayNameClick = (event: React.MouseEvent) => {
    event.stopPropagation();

    const url = data?.customUrl?.trim();
    if (url) {
      const finalUrl = url.match(/^https?:\/\//i) ? url : `https://${url}`;

      window.open(finalUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (data.detailsRoute) {
      navigate(data.detailsRoute);
    } else {
      const siteId = data.siteId || "";
      navigate(`${siteId}/assets/assetDetails/${id}`);
    }
  };

  const handleRotationChange = (nodeId: string, newRotation: number) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              rotation: newRotation,
            },
          };
        }
        return node;
      })
    );

    // Force immediate recalculation of edges
    requestAnimationFrame(() => {
      updateNodeInternals(nodeId);
    });
  };

  // Force React Flow to recalculate handle positions when rotation changes
  useEffect(() => {
    updateNodeInternals(id);
  }, [rotation, id, updateNodeInternals]);

  return (
    <div
      ref={nodeRef}
      className="custom-node"
      onContextMenu={handleContextMenu}
      style={{
        backgroundColor: data.bgColor || "#fff",
        padding: "12px 10px",
        border: selected ? "2px solid #FA4616" : "2px solid #bbbbbbff", 
        borderRadius: "4px", 
        width: "100%",
        height: "100%",
        minWidth: "120px",
        minHeight: "80px",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        transform: `rotate(${rotation}deg)`,
        transformOrigin: "center center",
        ...shapeStyle.container,
      }}
    >
      {/* Rotation Handle */}
      <RotationHandle
        nodeId={id}
        currentRotation={rotation}
        onRotationChange={handleRotationChange}
        isVisible={selected}
      />

      {/* Node Resizer */}
      <NodeResizer
        isVisible={selected}
        minWidth={120}
        minHeight={80}
        handleStyle={{
          width: "8px",
          height: "8px",
          borderRadius: "50%",
          backgroundColor: "#FA4616",
          border: "2px solid white",
        }}
        lineStyle={{
          borderColor: "#FA4616",
          borderWidth: "2px",
        }}
      />

      {/* Handles rotate with the node */}
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: "#555",
          width: "10px",
          height: "10px",
        }}
      />
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: "#555",
          width: "10px",
          height: "10px",
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: "#555",
          width: "10px",
          height: "10px",
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: "#555",
          width: "10px",
          height: "10px",
        }}
      />

      <div className="node-content" style={contentStyle}>
        <div className="node-header" style={{ marginBottom: "8px" }}>
          <div
            className="icon-label-group"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              justifyContent: "center",
            }}
          >
            <div className="node-icon">
              <Icon style={{ fontSize: `${iconSize}px` }} />
            </div>
            <Tooltip title={data.staticLabel}>
              <div
                className="static-label"
                style={{
                  fontSize: `${baseFontSize}px`,
                  fontWeight: "600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: "80%",
                }}
              >
                {data.staticLabel}
              </div>
            </Tooltip>
          </div>
        </div>
        <div className="node-footer" style={{ marginTop: "4px" }}>
          <Tooltip
            title={
              data.customUrl
                ? `${t("clickToOpen", { ns: ["floorPlan"] })}: ${
                    data.customUrl
                  }`
                : t("clickForDetails", { ns: ["floorPlan"] })
            }
          >
            <div
              className="display-name clickable"
              onClick={handleDisplayNameClick}
              style={{
                cursor: "pointer",
                color: data.customUrl ? "#1976d2" : "#000000",
                fontSize: `${displayNameSize}px`,
                fontWeight: "600",
                textAlign: "center",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {data.displayName}
            </div>
          </Tooltip>
        </div>
      </div>
    </div>
  );
};

export default memo(BaseNode);
