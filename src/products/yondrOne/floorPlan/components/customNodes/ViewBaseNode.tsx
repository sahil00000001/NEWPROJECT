import React, { useRef, useEffect, useState } from "react";
import { Handle, Position, NodeProps, useStore } from "@xyflow/react";
import { DeviceUnknown } from "@mui/icons-material";
import { getShapeStyle, NodeShape } from "../ShapeTypes";

const ViewBaseNode: React.FC<NodeProps<any>> = ({ data }) => {
  const Icon = data.icon || DeviceUnknown;
  const nodeRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 180, height: 80 });
  const rotation = data.rotation || 0;
  
  // ✅ Get current zoom level to calculate true dimensions
  const zoom = useStore((state) => state.transform[2]);

  const nodeShape = data.shape || NodeShape.RECTANGLE;
  const shapeStyle = getShapeStyle(nodeShape);

  const needsContentTransform = [
    NodeShape.DIAMOND,
    NodeShape.PARALLELOGRAM,
  ].includes(nodeShape);

  // Monitor node size changes
  useEffect(() => {
    if (!nodeRef.current) return;

    const updateDimensions = () => {
      if (nodeRef.current) {
        const rect = nodeRef.current.getBoundingClientRect();
        // ✅ CRITICAL: Divide by zoom to get actual logical dimensions
        setDimensions({ 
          width: rect.width / zoom, 
          height: rect.height / zoom 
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

  // ✅ FIXED: Font sizes purely proportional to box dimensions
  const baseFontSize = dimensions.width / 12;  // Label font
  const iconSize = dimensions.width / 7;        // Icon size

  const contentStyle: React.CSSProperties = needsContentTransform
    ? {
        transform:
          nodeShape === NodeShape.DIAMOND ? "rotate(-45deg)" : "skew(20deg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }
    : {};

  return (
    <div
      ref={nodeRef}
      className="custom-node"
      style={{
        backgroundColor: data.bgColor || "#fff",
        padding: "12px 10px",
        border: "1px solid #ccc",
        minWidth: "120px",
        minHeight: "80px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        transform: `rotate(${rotation}deg)`,
        ...shapeStyle.container,
      }}
    >
      <Handle type="target" position={Position.Top} />
      <div className="custom-node-content" style={contentStyle}>
        <div className="node-icon" style={{ marginBottom: "8px" }}>
          <Icon style={{ fontSize: `${iconSize}px` }} />
        </div>

        <div 
          className="node-label" 
          style={{
            fontSize: `${baseFontSize}px`,
            fontWeight: "600",
            textAlign: "center",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: "100%",
          }}
        >
          {data.displayName || data.text || data.label}
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

export default ViewBaseNode;