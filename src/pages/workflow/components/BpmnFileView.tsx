import React, { useRef, useState, useEffect } from "react";
import { Box, IconButton, Paper, Typography } from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import FitScreenIcon from "@mui/icons-material/FitScreen";
import BpmnViewer from "bpmn-js/lib/NavigatedViewer";
import { useTranslation } from "react-i18next";

interface TaskStatus {
  id: number;
  type: string;
  taskName: string;
  assignee: string;
  open: string;
  resolved: string | null;
  status: "Pending" | "Resolved";
}

interface HeatMapData {
  taskName: string;
  intensity: number; // 0-100, where 100 is highest intensity (red/hot)
  count?: number; // Optional: number of times executed or tickets raised
}

interface BpmnFileViewProps {
  bpmnXML: string | null;
  filePath?: string;
  height?: string | number;
  taskStatusData?: TaskStatus[] | null; // New prop for task status data
  showTaskStatus?: boolean; // New prop to control display
  heatMapData?: HeatMapData[] | null; // Heat map data
  showHeatMap?: boolean; // Toggle heat map visualization
}

const BpmnFileView: React.FC<BpmnFileViewProps> = ({
  bpmnXML,
  height = "700px",
  taskStatusData = null,
  showTaskStatus = true,
  heatMapData = null,
  showHeatMap = false,
}) => {
  const { t } = useTranslation(["common", "workflow"]);
  const [currentZoom, setCurrentZoom] = useState<number>(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);

  // Hide watermark function
  const hideWatermark = () => {
    if (containerRef.current) {
      const watermark = containerRef.current.querySelector(".bjs-powered-by");
      if (watermark) {
        (watermark as HTMLElement).style.display = "none";
      }
    }
  };

  // Add task status styles if needed
  useEffect(() => {
    // Only add styles if task status highlighting is enabled and data exists
    if (taskStatusData && showTaskStatus) {
      const styleId = "bpmn-task-styles";
      // Check if styles already exist
      if (!document.getElementById(styleId)) {
        const styleElement = document.createElement("style");
        styleElement.id = styleId;
        styleElement.innerHTML = `
          .completed-task .djs-visual > :nth-child(1) {
            fill: rgba(0, 200, 0, 0.2) !important;
            stroke: green !important;
          }
          
          .pending-task .djs-visual > :nth-child(1) {
            fill: rgba(255, 200, 0, 0.2) !important;
            stroke: #ed6c02 !important;
          }
        `;
        document.head.appendChild(styleElement);
      }

      // fill: rgba(237, 108, 2, 0.2) !important;
      // stroke: #ed6c02 !important;

      return () => {
        // Only remove styles if no other instances are using them
        const allViewers = document.querySelectorAll("[data-bpmn-viewer]");
        if (allViewers.length <= 1) {
          const styleElement = document.getElementById(styleId);
          if (styleElement) {
            document.head.removeChild(styleElement);
          }
        }
      };
    }
  }, [taskStatusData, showTaskStatus]);

  // Add heat map styles if needed
  useEffect(() => {
    if (heatMapData && showHeatMap) {
      const styleId = "bpmn-heatmap-styles";
      if (!document.getElementById(styleId)) {
        const styleElement = document.createElement("style");
        styleElement.id = styleId;
        styleElement.innerHTML = `
          .bpmn-heatmap-overlay {
            pointer-events: none;
            border-radius: 50%;
          }
          
          .heat-intensity-blue {
            background: radial-gradient(circle, 
              rgba(0, 100, 255, 1) 0%,
              rgba(0, 100, 255, 1) 30%,
              rgba(0, 100, 255, 0.8) 50%,
              rgba(0, 100, 255, 0.4) 70%,
              rgba(0, 100, 255, 0.1) 85%,
              rgba(0, 100, 255, 0) 100%
            );
            filter: blur(2px);
            box-shadow: 0 0 20px rgba(0, 100, 255, 0.5);
          }
          
          .heat-intensity-green {
            background: 
              radial-gradient(circle,
                rgba(0, 255, 0, 1) 0%,
                rgba(0, 255, 0, 1) 25%,
                rgba(0, 255, 0, 0.8) 45%,
                rgba(0, 255, 0, 0.4) 65%,
                rgba(0, 255, 0, 0.1) 80%,
                rgba(0, 255, 0, 0) 100%
              ),
              radial-gradient(circle, 
                rgba(0, 100, 255, 0.6) 0%,
                rgba(0, 100, 255, 0.6) 40%,
                rgba(0, 100, 255, 0.4) 60%,
                rgba(0, 100, 255, 0.2) 80%,
                rgba(0, 100, 255, 0) 100%
              );
            filter: blur(2px);
            box-shadow: 0 0 25px rgba(0, 255, 0, 0.6);
          }
          
          .heat-intensity-red {
            background: 
              radial-gradient(circle,
                rgba(255, 0, 0, 1) 0%,
                rgba(255, 0, 0, 1) 20%,
                rgba(255, 0, 0, 0.8) 40%,
                rgba(255, 0, 0, 0.4) 60%,
                rgba(255, 0, 0, 0.1) 80%,
                rgba(255, 0, 0, 0) 100%
              ),
              radial-gradient(circle, 
                rgba(0, 255, 0, 0.7) 0%,
                rgba(0, 255, 0, 0.7) 35%,
                rgba(0, 255, 0, 0.5) 55%,
                rgba(0, 255, 0, 0.2) 75%,
                rgba(0, 255, 0, 0) 100%
              ),
              radial-gradient(circle, 
                rgba(0, 100, 255, 0.5) 0%,
                rgba(0, 100, 255, 0.5) 50%,
                rgba(0, 100, 255, 0.3) 70%,
                rgba(0, 100, 255, 0.1) 85%,
                rgba(0, 100, 255, 0) 100%
              );
            filter: blur(2px);
            box-shadow: 0 0 30px rgba(255, 0, 0, 0.7);
          }
        `;
        document.head.appendChild(styleElement);
      }

      return () => {
        const allViewers = document.querySelectorAll("[data-bpmn-viewer]");
        if (allViewers.length <= 1) {
          const styleElement = document.getElementById(styleId);
          if (styleElement) {
            document.head.removeChild(styleElement);
          }
        }
      };
    }
  }, [heatMapData, showHeatMap]);

  // Main BPMN viewer initialization
  useEffect(() => {
    if (!containerRef.current || !bpmnXML) return;
    if (viewerRef.current) {
      viewerRef.current.destroy();
    }
    const viewer = new BpmnViewer({
      container: containerRef.current,
    });
    viewerRef.current = viewer;
    hideWatermark();
    const canvas: any = viewer.get("canvas");
    if (!canvas) {
      console.error("Canvas not found");
      return;
    }

    // Setup panning functionality
    let isPanning = false;
    let lastX: number, lastY: number;

    const startPan = (e: MouseEvent) => {
      if (e.button === 0) {
        isPanning = true;
        lastX = e.clientX;
        lastY = e.clientY;
        containerRef.current!.style.cursor = "grabbing";
      }
    };

    const endPan = () => {
      isPanning = false;
      containerRef.current!.style.cursor = "grab";
    };

    const move = (e: MouseEvent) => {
      if (!isPanning) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      canvas.scroll({ dx, dy });
      lastX = e.clientX;
      lastY = e.clientY;
    };

    containerRef.current!.addEventListener("mousedown", startPan);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", endPan);

    viewer
      .importXML(bpmnXML)
      .then(() => {
        canvas.zoom("fit-viewport");
        centerDiagram(canvas);
        setCurrentZoom(canvas.zoom());

        // Apply task status highlighting if enabled and data is available
        if (taskStatusData && showTaskStatus) {
          applyTaskStatus(viewer, taskStatusData);
        }

        if (heatMapData && showHeatMap) {
          applyHeatMap(viewer, heatMapData);
        } else {
          console.warn("⚠️ Heat map not applied:", {
            reason: !heatMapData
              ? "No heat map data provided"
              : "showHeatMap is false",
            heatMapData,
            showHeatMap,
          });
        }

        // Hide watermark again after import
        hideWatermark();
      })
      .catch((err: any) => {
        console.error("Error rendering BPMN:", err);
      });

    return () => {
      if (viewerRef.current) viewerRef.current.destroy();
      containerRef.current?.removeEventListener("mousedown", startPan);
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", endPan);
    };
  }, [bpmnXML, taskStatusData, showTaskStatus, heatMapData, showHeatMap]);

  // Apply task status styling and overlays
  const applyTaskStatus = (viewer: any, taskData: TaskStatus[]) => {
    const canvas = viewer.get("canvas");

    const elementRegistry = viewer.get("elementRegistry");

    taskData.forEach((task) => {
      // Find the element by name
      const element = findElementByName(elementRegistry, task.taskName);

      if (element) {
        // Apply marker based on status - keep only this part
        if (task.status === "Resolved") {
          canvas.addMarker(element.id, "completed-task");
        } else if (task.status === "Pending" || task.status === "Draft") {
          canvas.addMarker(element.id, "pending-task");
        }
      }
    });
  };

  // Apply heat map visualization
  const applyHeatMap = (viewer: any, heatData: HeatMapData[]) => {
    console.log("🔥 Applying heat map with data:", heatData);
    const overlays = viewer.get("overlays");
    const elementRegistry = viewer.get("elementRegistry");

    heatData.forEach((data) => {
      const element = findElementByName(elementRegistry, data.taskName);

      if (element) {
        // Determine heat map layers based on count value
        const size = 250; // Uniform size for all gradients
        const count = data.count || 0;

        // Create wrapper for heat map overlay
        const heatWrapper = document.createElement("div");
        heatWrapper.style.position = "absolute";
        heatWrapper.style.width = `${size}px`;
        heatWrapper.style.height = `${size}px`;
        heatWrapper.style.pointerEvents = "none";
        heatWrapper.style.transform = "translate(-50%, -50%)";
        heatWrapper.style.display = "flex";
        heatWrapper.style.alignItems = "center";
        heatWrapper.style.justifyContent = "center";
        heatWrapper.title = data.taskName; // Add tooltip with task name

        // Create separate circles for each layer
        if (count > 100) {
          // Blue circle (outermost) - added first so it's behind
          const blueCircle = document.createElement("div");
          blueCircle.style.width = "180px";
          blueCircle.style.height = "180px";
          blueCircle.style.borderRadius = "50%";
          blueCircle.style.backgroundColor = "rgba(199, 199, 255, 0.4)";
          blueCircle.style.position = "absolute";
          blueCircle.style.filter = "blur(3px)";
          blueCircle.style.boxShadow = "0 0 25px rgba(199, 199, 255, 0.3)";
          heatWrapper.appendChild(blueCircle);

          // Green circle (middle) - added second
          const greenCircle = document.createElement("div");
          greenCircle.style.width = "120px";
          greenCircle.style.height = "120px";
          greenCircle.style.borderRadius = "50%";
          greenCircle.style.backgroundColor = "rgba(146, 255, 87, 0.6)";
          greenCircle.style.position = "absolute";
          greenCircle.style.filter = "blur(3px)";
          greenCircle.style.boxShadow = "0 0 20px rgba(146, 255, 87, 0.4)";
          heatWrapper.appendChild(greenCircle);

          // Yellow circle (between green and red) - added third
          const yellowCircle = document.createElement("div");
          yellowCircle.style.width = "80px";
          yellowCircle.style.height = "80px";
          yellowCircle.style.borderRadius = "50%";
          yellowCircle.style.backgroundColor = "rgba(254, 230, 34, 0.7)";
          yellowCircle.style.position = "absolute";
          yellowCircle.style.filter = "blur(3px)";
          yellowCircle.style.boxShadow = "0 0 18px rgba(254, 230, 34, 0.5)";
          heatWrapper.appendChild(yellowCircle);

          // Red circle (innermost) - added last so it's on top
          const redCircle = document.createElement("div");
          redCircle.style.width = "50px";
          redCircle.style.height = "50px";
          redCircle.style.borderRadius = "50%";
          redCircle.style.backgroundColor = "rgba(255, 3, 0, 0.7)";
          redCircle.style.position = "absolute";
          redCircle.style.filter = "blur(3px)";
          redCircle.style.boxShadow = "0 0 15px rgba(255, 3, 0, 0.5)";
          heatWrapper.appendChild(redCircle);
        } else if (count >= 20) {
          // Green circle (inner)
          const greenCircle = document.createElement("div");
          greenCircle.style.width = "100px";
          greenCircle.style.height = "100px";
          greenCircle.style.borderRadius = "50%";
          greenCircle.style.backgroundColor = "rgba(146, 255, 87, 0.6)";
          greenCircle.style.position = "absolute";
          greenCircle.style.filter = "blur(3px)";
          greenCircle.style.boxShadow = "0 0 20px rgba(146, 255, 87, 0.4)";
          heatWrapper.appendChild(greenCircle);

          // Blue circle (outer)
          const blueCircle = document.createElement("div");
          blueCircle.style.width = "180px";
          blueCircle.style.height = "180px";
          blueCircle.style.borderRadius = "50%";
          blueCircle.style.backgroundColor = "rgba(199, 199, 255, 0.4)";
          blueCircle.style.position = "absolute";
          blueCircle.style.filter = "blur(3px)";
          blueCircle.style.boxShadow = "0 0 25px rgba(199, 199, 255, 0.3)";
          heatWrapper.appendChild(blueCircle);
        } else {
          // Blue circle only
          const blueCircle = document.createElement("div");
          blueCircle.style.width = "180px";
          blueCircle.style.height = "180px";
          blueCircle.style.borderRadius = "50%";
          blueCircle.style.backgroundColor = "rgba(199, 199, 255, 0.5)";
          blueCircle.style.position = "absolute";
          blueCircle.style.filter = "blur(3px)";
          blueCircle.style.boxShadow = "0 0 25px rgba(199, 199, 255, 0.4)";
          heatWrapper.appendChild(blueCircle);
        }

        // Add overlay to BPMN element
        try {
          overlays.add(element.id, {
            position: {
              top: element.height / 2,
              left: element.width / 2,
            },
            html: heatWrapper,
          });
        } catch (error) {
          console.error("Error adding heat map overlay:", error);
        }
      }
    });
  };

  // Helper function to find elements by name
  const findElementByName = (elementRegistry: any, taskName: string) => {
    const normalizeString = (str: string) =>
      str.toLowerCase().trim().replace(/\s+/g, " ");

    const normalizedTaskName = normalizeString(taskName);

    // First try: exact match (case-insensitive)
    let element = elementRegistry.find((el: any) => {
      return (
        (el.type.includes("Task") ||
          el.type.includes("Event") ||
          el.type.includes("Gateway")) &&
        el.businessObject &&
        el.businessObject.name &&
        normalizeString(el.businessObject.name) === normalizedTaskName
      );
    });

    // Second try: partial match (contains)
    if (!element) {
      element = elementRegistry.find((el: any) => {
        return (
          (el.type.includes("Task") ||
            el.type.includes("Event") ||
            el.type.includes("Gateway")) &&
          el.businessObject &&
          el.businessObject.name &&
          normalizeString(el.businessObject.name).includes(normalizedTaskName)
        );
      });
    }

    // Third try: reverse partial match (taskName contains element name)
    if (!element) {
      element = elementRegistry.find((el: any) => {
        return (
          (el.type.includes("Task") ||
            el.type.includes("Event") ||
            el.type.includes("Gateway")) &&
          el.businessObject &&
          el.businessObject.name &&
          normalizedTaskName.includes(normalizeString(el.businessObject.name))
        );
      });
    }

    return element;
  };

  // Function Center Diagram
  const centerDiagram = (canvas: any) => {
    if (!canvas) return;
    const viewbox = canvas.viewbox();
    const viewportWidth = containerRef.current?.clientWidth || 0;
    const viewportHeight = containerRef.current?.clientHeight || 0;
    const elementRegistry = viewerRef.current.get("elementRegistry");
    const allElements = elementRegistry.getAll();

    if (allElements.length === 0) return;
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    allElements.forEach((element: any) => {
      if (
        element.x !== undefined &&
        element.y !== undefined &&
        element.width !== undefined &&
        element.height !== undefined
      ) {
        minX = Math.min(minX, element.x);
        minY = Math.min(minY, element.y);
        maxX = Math.max(maxX, element.x + element.width);
        maxY = Math.max(maxY, element.y + element.height);
      }
    });
    if (minX === Infinity) return;
    // Diagram Center
    const diagramWidth = maxX - minX;
    const diagramHeight = maxY - minY;
    const diagramCenterX = minX + diagramWidth / 2;
    const diagramCenterY = minY + diagramHeight / 2;
    // viewport center
    const viewportCenterX = viewportWidth / 2;
    const viewportCenterY = viewportHeight / 2;
    // Adjust the viewbox to center the diagram
    const newViewbox = {
      x: diagramCenterX - viewportCenterX / viewbox.scale,
      y: diagramCenterY - viewportCenterY / viewbox.scale,
      width: viewbox.width,
      height: viewbox.height,
      scale: viewbox.scale,
    };

    canvas.viewbox(newViewbox);
  };

  const handleZoom = (type: "in" | "out" | "fit") => {
    if (!viewerRef.current) return;
    const canvas: any = viewerRef.current.get("canvas");
    if (!canvas) {
      console.error("Canvas not found");
      return;
    }
    let newZoom = currentZoom;

    switch (type) {
      case "in":
        newZoom = Math.min(currentZoom + 0.1, 2);
        canvas.zoom(newZoom);
        break;
      case "out":
        newZoom = Math.max(currentZoom - 0.1, 0.2);
        canvas.zoom(newZoom);
        break;
      case "fit":
        canvas.zoom("fit-viewport");
        // Center the diagram after fitting
        centerDiagram(canvas);
        newZoom = canvas.zoom();
        break;
    }

    setCurrentZoom(newZoom);
  };

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const delta = event.deltaY > 0 ? -0.1 : 0.1;
        const canvas: any = viewerRef.current.get("canvas");
        if (!canvas) {
          console.error("Canvas not found");
          return;
        }
        const newZoom = Math.min(Math.max(currentZoom + delta, 0.2), 2);
        canvas.zoom(newZoom);
        setCurrentZoom(newZoom);
      }
    };

    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case "+":
          case "=":
            event.preventDefault();
            handleZoom("in");
            break;
          case "-":
            event.preventDefault();
            handleZoom("out");
            break;
          case "0":
            event.preventDefault();
            handleZoom("fit");
            break;
        }
      }
    };

    document.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("keydown", handleKeyboard);

    return () => {
      document.removeEventListener("wheel", handleWheel);
      document.removeEventListener("keydown", handleKeyboard);
    };
  }, [currentZoom]);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          flexWrap: "nowrap",
        }}
      >
        <Typography
          sx={{
            ml: 0.3,
            fontSize: "10.5px",
            flex: "1 1 auto",
            whiteSpace: "wrap",
          }}
        >
          {t("ZoomCtrl", { ns: ["workflow"] })}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flex: "1 1 auto",
            justifyContent: "flex-end",
          }}
        >
          <IconButton
            sx={{ mr: -1 }}
            onClick={() => handleZoom("out")}
            disabled={currentZoom <= 0.2}
          >
            <ZoomOutIcon fontSize="small" />
          </IconButton>
          <Typography sx={{ fontSize: "10.5px", mx: 1, whiteSpace: "nowrap" }}>
            {t("zoom", { ns: ["workflow"] })} {Math.round(currentZoom * 100)}%
          </Typography>
          <IconButton
            onClick={() => handleZoom("in")}
            disabled={currentZoom >= 2}
          >
            <ZoomInIcon fontSize="small" />
          </IconButton>
          <IconButton onClick={() => handleZoom("fit")}>
            <FitScreenIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>
      <Paper
        ref={containerRef}
        data-bpmn-viewer="true" // Add this for style cleanup detection
        sx={{
          height: height,
          width: "100%",
          border: "1px solid #ccc",
          overflow: "hidden",
          cursor: "grab",
          "&:active": { cursor: "grabbing" },
        }}
      />
    </Box>
  );
};

export default BpmnFileView;
