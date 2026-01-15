import React, { useCallback, useRef } from "react";
import RotateRightIcon from "@mui/icons-material/RotateRight";
import { t } from "i18next";

interface RotationHandleProps {
  nodeId: string;
  currentRotation: number;
  onRotationChange: (nodeId: string, rotation: number) => void;
  isVisible: boolean;
}

const RotationHandle: React.FC<RotationHandleProps> = ({
  nodeId,
  currentRotation,
  onRotationChange,
  isVisible,
}) => {
  const isDraggingRef = useRef(false);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();

      isDraggingRef.current = true;
      const nodeElement = (e.target as HTMLElement).closest(".custom-node, .text-node");
      
      if (!nodeElement) return;

      const rect = nodeElement.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        if (!isDraggingRef.current) return;

        const deltaX = moveEvent.clientX - centerX;
        const deltaY = moveEvent.clientY - centerY;
        
        let angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
        angle = angle + 90;
        
        if (angle < 0) angle += 360;
        
        onRotationChange(nodeId, Math.round(angle));
      };

      const handleMouseUp = () => {
        isDraggingRef.current = false;
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [nodeId, onRotationChange]
  );

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className="rotation-handle"
      data-rotation-handle="true"
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
      style={{
        position: "absolute",
        top: "-45px",
        left: "50%",
        transform: "translateX(-50%)",
        cursor: "grab",
        width: "32px",
        height: "32px",
        backgroundColor: "#FA4616",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        zIndex: 10000,
        border: "2px solid white",
      }}
      title={t("dragToRotate", { ns: ["floors"] })}
    >
      <RotateRightIcon
        style={{
          fontSize: "20px",
          color: "white",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "36px",
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: "11px",
          color: "#FA4616",
          fontWeight: "600",
          whiteSpace: "nowrap",
          backgroundColor: "white",
          padding: "2px 6px",
          borderRadius: "4px",
          boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
        }}
      >
        {currentRotation}°
      </div>
    </div>
  );
};

export default RotationHandle;