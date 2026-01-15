import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import "./NodeContextMenu.scss";
import { NodeShape } from "../ShapeTypes";

interface NodeContextMenuProps {
  x: number;
  y: number;
  nodeId: string;
  nodeType?: string;
  currentName: string;
  versionNumber: string;
  currentColor: string;
  currentShape: NodeShape;
  currentUrl: string;
  onRename: (nodeId: string, newName: string) => void;
  onChangeColor: (nodeId: string, color: string) => void;
  onChangeShape: (nodeId: string, shape: NodeShape) => void;
  onChangeUrl: (nodeId: string, url: string) => void;
  onDelete: (nodeId: string) => void;
  onClose: () => void;
}

const NodeContextMenu: React.FC<NodeContextMenuProps> = ({
  x,
  y,
  nodeId,
  nodeType,
  currentName,
  currentColor,
  currentShape,
  currentUrl,
  onRename,
  onChangeColor,
  onChangeShape,
  onChangeUrl,
  onDelete,
  onClose,
}) => {
  const { t } = useTranslation(["floorPlan"]);
  const [name, setName] = useState(currentName);
  const [color, setColor] = useState(currentColor);
  const [shape, setShape] = useState(currentShape);
  const [url, setUrl] = useState(currentUrl);
  const [adjustedPosition, setAdjustedPosition] = useState({ x, y });
  const menuRef = useRef<HTMLDivElement>(null);

  const isTextNode = nodeType === "Text";

  const defaultColors = [
    "#ffffff",
    "#f3f4f6",
    "#dbeafe",
    "#fef3c7",
    "#fecaca",
    "#d1fae5",
    "#e9d5ff",
    "#fed7aa",
  ];

  const shapeOptions = [
    {
      value: NodeShape.RECTANGLE,
      label: t("rectangle", { ns: ["floorPlan"] }),
    },
    { value: NodeShape.ROUNDED, label: t("rounded", { ns: ["floorPlan"] }) },
    { value: NodeShape.CIRCLE, label: t("circle", { ns: ["floorPlan"] }) },
    { value: NodeShape.DIAMOND, label: t("diamond", { ns: ["floorPlan"] }) },
    { value: NodeShape.HEXAGON, label: t("hexagon", { ns: ["floorPlan"] }) },
    {
      value: NodeShape.PARALLELOGRAM,
      label: t("parallelogram", { ns: ["floorPlan"] }),
    },
  ];

  useEffect(() => {
    setName(currentName);
    setColor(currentColor);
    setShape(currentShape);
    setUrl(currentUrl);
  }, [currentName, currentColor, currentShape, currentUrl]);
  useEffect(() => {
    if (menuRef.current) {
      const menuRect = menuRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let adjustedX = x;
      let adjustedY = y;

      // Check if menu overflows bottom
      if (y + menuRect.height > viewportHeight) {
        adjustedY = viewportHeight - menuRect.height - 10; // 10px padding from bottom
      }

      // Check if menu overflows right
      if (x + menuRect.width > viewportWidth) {
        adjustedX = viewportWidth - menuRect.width - 10; // 10px padding from right
      }

      // Check if menu overflows left
      if (adjustedX < 10) {
        adjustedX = 10; // 10px padding from left
      }

      // Check if menu overflows top
      if (adjustedY < 10) {
        adjustedY = 10; // 10px padding from top
      }

      setAdjustedPosition({ x: adjustedX, y: adjustedY });
    }
  }, [x, y]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRename(nodeId, name);
    onChangeColor(nodeId, color);
    onChangeShape(nodeId, shape);
    onChangeUrl(nodeId, url);
    onClose();
  };

  const handleColorSelect = (selectedColor: string) => {
    setColor(selectedColor);
  };

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 999,
        }}
        onClick={onClose}
      />
      <div
        ref={menuRef}
        className="node-context-menu"
        style={{
          position: "fixed",
          top: `${adjustedPosition.y}px`,
          left: `${adjustedPosition.x}px`,
          zIndex: 1000,
          background: "white",
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          minWidth: "280px",
          maxWidth: "320px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          
          <div style={{ marginBottom: "12px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "13px",
                fontWeight: "500",
                color: "#374151",
              }}
            >
              {isTextNode
                ? t("textName", { ns: ["floorPlan"] })
                : t("nodeName", { ns: ["floorPlan"] })}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "80%",
                padding: "6px 8px",
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                fontSize: "14px",
              }}
              autoFocus
            />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "13px",
                fontWeight: "500",
                color: "#374151",
              }}
            >
              {t("backgroundColor", { ns: ["floorPlan"] })}
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {defaultColors.map((defaultColor) => (
                <button
                  key={defaultColor}
                  type="button"
                  onClick={() => handleColorSelect(defaultColor)}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "4px",
                    border:
                      color === defaultColor
                        ? "2px solid #FA4616"
                        : "1px solid #d1d5db",
                    background: defaultColor,
                    cursor: "pointer",
                  }}
                  title={defaultColor}
                />
              ))}
            </div>
          </div>

          {!isTextNode && (
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#374151",
                }}
              >
                {t("nodeShape", { ns: ["floorPlan"] })}
              </label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as NodeShape)}
                style={{
                  color: "black",
                  width: "100%",
                  padding: "6px 8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                  background: "white",
                }}
              >
                {shapeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isTextNode && (
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "4px",
                  fontSize: "13px",
                  fontWeight: "500",
                  color: "#374151",
                }}
              >
                {t("customUrl", { ns: ["floorPlan"] })}
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  border: "1px solid #d1d5db",
                  borderRadius: "4px",
                  fontSize: "14px",
                }}
              />
              <span
                style={{
                  display: "block",
                  marginTop: "4px",
                  fontSize: "11px",
                  color: "#6b7280",
                }}
              >
                {t("clickNodeToOpenUrl", { ns: ["floorPlan"] })}
              </span>
            </div>
          )}

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                onDelete(nodeId);
                onClose();
              }}
              style={{
                flex: 1,
                padding: "6px 12px",
                border: "1px solid #ef4444",
                borderRadius: "4px",
                background: "#ef4444",
                color: "white",
                cursor: "pointer",
              }}
            >
              {t("deleteNode", { ns: ["floorPlan"] })}
            </button>
            <button
              type="button"
              onClick={onClose}
              style={{
                color: "black",
                padding: "4px 12px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                background: "#fff",
              }}
            >
              {t("cancel", { ns: ["floorPlan"] })}
            </button>
            <button
              type="submit"
              style={{
                padding: "4px 12px",
                border: "1px solid #0066cc",
                borderRadius: "4px",
                background: "#0066cc",
                color: "white",
              }}
            >
              {t("apply", { ns: ["floorPlan"] })}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default NodeContextMenu;
