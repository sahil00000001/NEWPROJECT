import React, { memo, useState, useEffect, useRef } from "react";
import { NodeProps, useReactFlow, NodeResizer, useUpdateNodeInternals, Handle, Position, useStore } from "@xyflow/react";
import RotationHandle from "./RotationHandle";
import { useTranslation } from "react-i18next";

const TextNode = ({ data, id, selected }: NodeProps<any>) => {
  const { t } = useTranslation(["floorPlan"]);
  const [isEditing, setIsEditing] = useState(false);
  const [text, setText] = useState(data.text || t("doubleClickToEdit", { ns: ["floorPlan"] }));
  const textRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 120, height: 40 });
  const { setNodes } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const rotation = data.rotation || 0;
  
  // ✅ Get current zoom level to calculate true dimensions
  const zoom = useStore((state) => state.transform[2]);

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

  // ✅ FIXED: Font size purely proportional to box dimensions
  // Takes the smaller of width/height proportion to ensure text always fits
  const fontSize = Math.min(dimensions.width / 8, dimensions.height / 2.5);

  const handleContextMenu = (event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest('[data-rotation-handle="true"]') || target.classList.contains('rotation-handle')) {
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

  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);

    if (textRef.current) {
      const newText = textRef.current.textContent || "";
      setText(newText);

      setNodes((nodes) =>
        nodes.map((node) => {
          if (node.id === id) {
            return {
              ...node,
              data: {
                ...node.data,
                text: newText,
              },
            };
          }
          return node;
        })
      );
    }
  };

  useEffect(() => {
    if (data.text !== undefined && data.text !== text) {
      setText(data.text);
    }
  }, [data.text]);

  useEffect(() => {
    if (isEditing && textRef.current) {
      textRef.current.focus();
      const range = document.createRange();
      range.selectNodeContents(textRef.current);
      range.collapse(false);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }, [isEditing]);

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
    
    requestAnimationFrame(() => {
      updateNodeInternals(nodeId);
    });
  };

  useEffect(() => {
    updateNodeInternals(id);
  }, [rotation, id, updateNodeInternals]);

 return (
    <div
      ref={nodeRef}
      className="text-node"
      onContextMenu={handleContextMenu}
      onDoubleClick={handleDoubleClick}
      style={{
        backgroundColor: data.bgColor || "#fff",
        padding: "12px 10px",
        borderRadius: "0px",
        border: selected ? "2px solid #FA4616" : "2px solid #bbbbbbff",
        width: "100%",
        height: "100%",
        minWidth: "120px",
        minHeight: "80px",
        cursor: isEditing ? "text" : "move",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `rotate(${rotation}deg)`,
        transformOrigin: "center center",
      }}
    >
      <RotationHandle
        nodeId={id}
        currentRotation={rotation}
        onRotationChange={handleRotationChange}
        isVisible={selected && !isEditing}
      />

      <NodeResizer
        isVisible={selected}
        minWidth={120}
        minHeight={40}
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
      
      <div
        ref={textRef}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onBlur={handleBlur}
        style={{
          outline: "none",
          fontSize: `${fontSize}px`,
          color: "#1f2937",
          userSelect: isEditing ? "text" : "none",
          width: "100%",
          textAlign: "center",
          wordWrap: "break-word",
          overflow: "hidden",
          lineHeight: "1.4",
          padding: "4px",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export default memo(TextNode);