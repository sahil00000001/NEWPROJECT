import RemoveIcon from "@mui/icons-material/Remove";
import { ResizableCellProps } from "../constants/TicketsConstants";
import { useEffect, useRef, useState } from "react";

export const ResizableCell = ({
  children,
  onResize,
  width,
  minWidth = 100,
}: ResizableCellProps) => {
  const cellRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(width);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsResizing(true);
    setStartX(e.clientX);
    setStartWidth(cellRef.current?.offsetWidth || width);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const diff = e.clientX - startX;
      const newWidth = Math.max(startWidth + diff, minWidth);
      onResize(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, startX, startWidth, onResize, minWidth]);

  return (
    <div
      ref={cellRef}
      style={{
        position: "relative",
        width: `${width}px`,
        height: "100%",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      <div
        style={{
          position: "absolute",
          right: "-6px",
          top: 0,
          bottom: 0,
          width: "12px",
          cursor: "col-resize",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
        }}
        onMouseDown={handleMouseDown}
      >
        <RemoveIcon
          fontSize="large"
          sx={{
            transform: "rotate(90deg)",
            color: isResizing || isHovered ? "#666" : "#ccc",
            transition: "color 0.2s",
          }}
        />
      </div>
    </div>
  );
};
