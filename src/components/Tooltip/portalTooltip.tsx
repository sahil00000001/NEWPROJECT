import { useState, useRef } from "react";
import { createPortal } from "react-dom";

interface CustomTooltipProps {
  value: React.ReactNode;
  children: any;
  isText?: boolean;
  alwaysShow?: boolean;
  disabled?: boolean;
  position?: "left" | "right" | "top" | "bottom" | "auto";
  [key: string]: any;
}

const TOOLTIP_MAX_HEIGHT = 125;
const TOOLTIP_MAX_WIDTH = 200;

const CustomTooltip = ({
  value,
  children,
  isText = true,
  alwaysShow = false,
  disabled = false,
  position = "auto",
  ...props
}: CustomTooltipProps) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const childRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  // Check if child content is truncated
  const isContentTruncated = () => {
    if (alwaysShow) return true;

    if (childRef && childRef.current) {
      const element = childRef.current;

      // First check the container itself
      if (element.scrollWidth > element.clientWidth) {
        return true;
      }

      // Search for any p or span elements within the container
      const textElements = element.querySelectorAll("p, span");

      for (let i = 0; i < textElements.length; i++) {
        const textElement = textElements[i] as HTMLElement;
        if (textElement.scrollWidth > textElement.clientWidth) {
          return true;
        }
      }

      // Also check direct text content in any child elements
      const allElements = element.querySelectorAll("*");
      for (let i = 0; i < allElements.length; i++) {
        const el = allElements[i] as HTMLElement;
        if (el.scrollWidth > el.clientWidth) {
          return true;
        }
      }
    }
    return false;
  };
  const handleMouseEnter = (event: React.MouseEvent) => {
    if (!disabled && isContentTruncated()) {
      setShowTooltip(true);
      setMousePosition({ x: event.clientX, y: event.clientY });
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (showTooltip) {
      setMousePosition((prev) => ({ x: event.clientX, y: prev.y }));
    }
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  const handleClick = () => {
    setShowTooltip(false);
  };

  // Calculate tooltip position
  const getTooltipPosition = () => {
    const arrowPosition: { x: string | number; y: string } = {
      x: "left",
      y: "top",
    };

    if (!containerRef.current || !tooltipRef.current) {
      return {
        left: mousePosition.x,
        top: mousePosition.y + 20,
        arrowPosition,
      };
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const tooltipWidth = tooltipRef.current?.scrollWidth ?? 0;
    const tooltipHeight = tooltipRef.current?.scrollHeight ?? 0;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let top = containerRect.bottom + 0;
    // For non-text tooltips (like icons), anchor to container center instead of following mouse
    let left = isText
      ? mousePosition.x - 10
      : containerRect.left + containerRect.width / 2 - tooltipWidth / 2;

    // For non-text tooltips, center the arrow on the container
    if (!isText) {
      arrowPosition.x = containerRect.left + containerRect.width / 2 - left;
    }

    // Handle left position for sticky action
    if (position === "left") {
      left = containerRect.left - tooltipWidth - 10;
      arrowPosition.x = "right";
      arrowPosition.y = "center";

      if (left < 0) {
        left = containerRect.right + 10;
        arrowPosition.x = "left";
      }

      top = containerRect.top + containerRect.height / 2 - tooltipHeight / 2;

      if (top + tooltipHeight > viewportHeight) {
        top = viewportHeight - tooltipHeight - 10;
      }
      if (top < 0) {
        top = 10;
      }

      return {
        left: Math.max(0, left),
        top: Math.max(0, top),
        arrowPosition: arrowPosition,
      };
    }

    // Default behavior for other positions
    if (left + tooltipWidth > viewportWidth) {
      left = viewportWidth - tooltipWidth;
      // For non-text tooltips, center arrow on container; for text tooltips, use mouse position
      const arrowX = isText
        ? mousePosition.x - left
        : containerRect.left + containerRect.width / 2 - left;
      arrowPosition.x = `${Math.max(0, arrowX)}`;
    }

    // Handle left edge overflow
    if (left < 0) {
      left = 0;
      // Recalculate arrow position when tooltip is clamped to left edge
      if (!isText) {
        arrowPosition.x = containerRect.left + containerRect.width / 2;
      }
    }

    if (top + tooltipHeight > viewportHeight) {
      top = containerRect.top - tooltipHeight - 0;
      arrowPosition.y = "bottom";
    }

    return {
      left: Math.max(0, left),
      top: Math.max(0, top),
      arrowPosition: arrowPosition,
    };
  };

  const tooltipPosition = getTooltipPosition();

  const tooltipContent = showTooltip && (
    <div
      ref={tooltipRef}
      style={{
        position: "fixed",
        left: `${tooltipPosition.left}px`,
        top: `${tooltipPosition.top}px`,
        zIndex: 99999,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        {/* Tooltip Arrow Container */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            visibility: "visible",
            order: tooltipPosition.arrowPosition.y === "top" ? 1 : 3,
          }}
        >
          <div
            style={{
              position: "relative",
              visibility: "visible",
              width: 0,
              height: 0,
              zIndex: 1,
              borderLeft:"9px solid transparent",
              borderRight:"9px solid transparent",
              borderBottom:
                tooltipPosition.arrowPosition.y === "top"
                  ? "8px solid white"
                  : "0px solid white",
              borderTop:
                tooltipPosition.arrowPosition.y === "bottom"
                  ? "8px solid white"
                  : "0px solid white",
              left:
                tooltipPosition.arrowPosition.x === "left"
                  ? "15px"
                  : tooltipPosition.arrowPosition.x === "right"
                  ? "calc(100% - 24px)"
                  : tooltipPosition.arrowPosition.x + "px",
            }}
          ></div>
        </div>

        {/* Task Card */}
        <div
          style={{
            order: 2,
            background: "white",
            borderRadius: "6px",
            boxShadow: "0px 0px 6px 5px rgba(0, 0, 0, 0.1)",
            padding: "6px 10px",
            position: "relative",
            visibility: "visible",
          }}
        >
          <div style={{ gap: "2px", marginBottom: "3px" }}>
            <div
              style={{
                color: "#333",
                fontSize: "12px",
                fontWeight: 400,
                maxWidth: TOOLTIP_MAX_WIDTH,
                maxHeight: TOOLTIP_MAX_HEIGHT,
                wordWrap: "break-word",
                overflow: "auto",
                overflowWrap: "break-word",
                paddingRight: "2px",
              }}
            >
              {value ? value : ""}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div
      {...props}
      ref={containerRef}
      style={
        isText
          ? {
              position: "relative",
              display: "inline",
              width: "100%",
              minWidth: 0,
              ...props?.style,
            }
          : {}
      }
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={childRef}
        style={{
          display: "inline",
          ...(isText
            ? {
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                width: "100%",
                minWidth: 0,
              }
            : {}),
        }}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onClick={handleClick}
      >
        {children}
      </div>
      {tooltipContent && createPortal(tooltipContent, document.body)}
    </div>
  );
};

export default CustomTooltip;
