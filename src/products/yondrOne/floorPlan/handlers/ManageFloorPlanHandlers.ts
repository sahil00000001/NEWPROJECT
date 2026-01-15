import {
  addEdge,
  MarkerType,
  useEdgesState,
  useNodesState,
  useReactFlow,
  OnNodesChange,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDnD } from "../components/DndContext";
import { NODE_TYPES } from "../components/customNodes/NodeTypes";
import { useParams } from "react-router-dom";
import {
  AddFloorPlanFile,
  GetFloorPlanById,
} from "../providers/FloorPlanProviders";
import { useTranslation } from "react-i18next";
import i18n from "../../../../core/i18n/i18n";
import { useSelector } from "react-redux";
import * as MuiIcons from "@mui/icons-material";
import { NodeShape } from "../components/ShapeTypes";

interface Layer {
  id: string;
  name: string;
  nodes?: any[];
  edges?: any[];
}

const ManageFloorPlanHandlers = () => {
  const { floorPlanId } = useParams<{ floorPlanId: any }>();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [id, setId] = useState(0);
  const [floorPlanData, setFloorPlanData] = useState<any>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  const { screenToFlowPosition } = useReactFlow();
  const [layers, setLayers] = useState<Layer[]>([]);
  const [activeLayer, setActiveLayer] = useState("all");
  const [selectedEdges, setSelectedEdges] = useState<string[]>([]);
  const [backgroundImage, setBackgroundImage] = useState<string>("");

  const [type] = useDnD();
  const { t } = useTranslation(["common", "floorPlan"]);
  const defaultSite = useSelector((store: any) => store.appState);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("maintenance", { ns: ["floorPlan"] }),
            path: `/${defaultSite?.defaultSite}/maintenance/floorplans`,
            isActive: true,
          },
          {
            value: t("managefloorplan", { ns: ["floorPlan"] }),
            path: "/maintenance/floorplans",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  // Node context menu state
  const [contextMenu, setContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    nodeId: string;
    nodeType?: string;
  }>({
    show: false,
    x: 0,
    y: 0,
    nodeId: "",
    nodeType: undefined,
  });

  // Edge context menu state
  const [edgeContextMenu, setEdgeContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    edgeId: string;
  }>({
    show: false,
    x: 0,
    y: 0,
    edgeId: "",
  });

  const getNextVersion = useCallback(
    (type: string) => {
      const searchType = type;

      const existingNodes = nodes.filter((node) => {
        if (node.type === "Text") {
          return false;
        }

        if (node.type === "BaseNode") {
          if (node.data?.baseType === searchType) {
            return true;
          }

          if (node.data?.displayName) {
            const displayNameBase = node.data.displayName.split(" ")[0];
            return displayNameBase === searchType;
          }

          if (
            node.data?.staticLabel === searchType ||
            node.data?.label === searchType
          ) {
            return true;
          }
        }

        return node.type === type;
      });

      let highestVersion = 0;
      existingNodes.forEach((node) => {
        if (node.data?.displayName) {
          const versionMatch = node.data.displayName.match(/(\d+)\.0$/);
          if (versionMatch && versionMatch[1]) {
            const version = parseInt(versionMatch[1], 10);
            if (version > highestVersion) {
              highestVersion = version;
            }
          }
        }
      });

      const nextVersion = highestVersion + 1;
      return `${searchType} ${nextVersion}.0`;
    },
    [nodes]
  );

  const getIconByName = (iconName: string) => {
    if (
      iconName &&
      typeof iconName === "string" &&
      MuiIcons[iconName as keyof typeof MuiIcons]
    ) {
      return MuiIcons[iconName as keyof typeof MuiIcons];
    }

    return MuiIcons.DeviceUnknown;
  };

  // Load floor plan data
  useEffect(() => {
    GetFloorPlanById(floorPlanId)
      .then((res: any) => {
        setFloorPlanData({
          id: res?.data?.id,
          siteName: res?.data?.siteName,
          name: res?.data?.name,
          description: res?.data?.description,
          floorData: "",
        });

        if (res?.data?.floorData) {
          const floorPlan = JSON.parse(res?.data?.floorData);

          let bgImage = "";

          if (floorPlan.backgroundImage) {
            bgImage = floorPlan.backgroundImage;
          }

          if (
            !bgImage &&
            res?.data?.layerFilePaths &&
            Array.isArray(res.data.layerFilePaths)
          ) {
            const backgroundPath = res.data.layerFilePaths.find(
              (item: any) => Array.isArray(item) && item[0] === "background"
            );
            if (backgroundPath && backgroundPath[1]) {
              bgImage = backgroundPath[1];
            }
          }

          setBackgroundImage(bgImage);

          if (floorPlan.layers) {
            setLayers(
              floorPlan.layers.map((layer: any) => ({
                id: layer.id,
                name: layer.name,
              }))
            );

            const allNodes = floorPlan.layers.flatMap((layer: any) =>
              layer.nodes.map((node: any) => {
                if (node.data) {
                  if (node.data.iconName) {
                    node.data.icon = getIconByName(node.data.iconName);
                  } else if (
                    node.data.originalData &&
                    node.data.originalData.icon
                  ) {
                    node.data.icon = getIconByName(node.data.originalData.icon);
                  } else if (node.type === "BaseNode") {
                    node.data.icon = MuiIcons.DeviceUnknown;
                  } else {
                    node.data.icon = NODE_TYPES[node.type]?.icon;
                  }

                  if (!node.data.shape) {
                    node.data.shape = NodeShape.RECTANGLE;
                  }
                }

                return {
                  ...node,
                  data: {
                    ...node.data,
                    layerId: layer.id,
                  },
                  style: {
                    ...node.style,
                    width: node.style?.width || node.width || 180,
                    height: node.style?.height || node.height || 80,
                  },
                };
              })
            );

            const allEdges = [
              ...floorPlan.layers.flatMap((layer: any) => layer.edges),
              ...(floorPlan.crossLayerEdges || []),
            ].map((edge) => {
              const sourceNode = allNodes.find(
                (n: any) => n.id === edge.source
              );
              const targetNode = allNodes.find(
                (n: any) => n.id === edge.target
              );
              const isCrossLayer =
                sourceNode?.data?.layerId !== targetNode?.data?.layerId;

              return {
                ...edge,
                id: `custom-edge-${edge.source}-${
                  edge.target
                }-${Date.now()}-${Math.random().toString(36).substring(7)}`,
                type: "smoothstep",
                animated: true,
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  width: 20,
                  height: 20,
                  color: isCrossLayer ? "#fa4616" : "#b1b1b7",
                },
                style: {
                  strokeWidth: 2,
                  stroke: isCrossLayer ? "#fa4616" : "#b1b1b7",
                  strokeDasharray: isCrossLayer ? "5,5" : "none",
                },
              };
            });

            setNodes(allNodes);
            setEdges(allEdges);

            const maxId = Math.max(
              ...allNodes.map(
                (node: any) => parseInt(node.id.replace(/\D/g, ""), 10) || 0
              ),
              0
            );
            setId(maxId + 1);
          } else {
            setLayers([]);

            const transformedNodes = floorPlan.nodes.map((node: any) => {
              if (node.data) {
                if (node.data.iconName) {
                  node.data.icon = getIconByName(node.data.iconName);
                } else if (
                  node.data.originalData &&
                  node.data.originalData.icon
                ) {
                  node.data.icon = getIconByName(node.data.originalData.icon);
                } else if (node.type === "BaseNode") {
                  node.data.icon = MuiIcons.DeviceUnknown;
                } else {
                  node.data.icon = NODE_TYPES[node.type]?.icon;
                }
              }

              return {
                ...node,
                data: {
                  ...node.data,
                  layerId: "layer-1",
                },
                style: {
                  ...node.style,
                  width: node.style?.width || node.width || 180,
                  height: node.style?.height || node.height || 80,
                },
              };
            });

            setNodes(transformedNodes);
            setEdges(
              floorPlan.edges.map((edge: any) => ({
                ...edge,
                type: "smoothstep",
                animated: true,
                markerEnd: {
                  type: MarkerType.ArrowClosed,
                  width: 20,
                  height: 20,
                },
                style: { strokeWidth: 2 },
              }))
            );

            const maxId = Math.max(
              ...transformedNodes.map(
                (node: any) => parseInt(node.id.replace(/\D/g, ""), 10) || 0
              ),
              0
            );
            setId(maxId + 1);
          }
        } else {
          setLayers([]);
          setNodes([]);
          setEdges([]);
          setBackgroundImage("");
        }
      })
      .catch((error) => {
        console.error("Error loading floor plan:", error);
        setLayers([]);
        setNodes([]);
        setEdges([]);
        setBackgroundImage("");
      });
  }, [floorPlanId]);

  useEffect(() => {
    setEdges((prevEdges) => {
      const uniqueCombos = new Set();
      const uniqueEdges: any = [];

      prevEdges.forEach((edge) => {
        const combo = `${edge.source}-${edge.target}`;
        if (!uniqueCombos.has(combo)) {
          uniqueCombos.add(combo);
          uniqueEdges.push(edge);
        }
      });

      return uniqueEdges;
    });
  }, []);

  useEffect(() => {
    cleanupDuplicateEdges();
  }, []);

  useEffect(() => {
    const hasRotatedNodes = nodes.some(
      (node) => node.data?.rotation && node.data.rotation !== 0
    );

    if (hasRotatedNodes) {
      setEdges((eds) => [...eds]);
    }
  }, [nodes, setEdges]);

  useEffect(() => {
    setEdges((eds) => [...eds]);
  }, [activeLayer, setEdges]);

  const handleNodesChange: OnNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);

      const hasPositionOrDimensionChange = changes.some(
        (change) =>
          change.type === "position" ||
          change.type === "dimensions" ||
          change.type === "remove"
      );

      if (hasPositionOrDimensionChange) {
        setEdges((eds) => [...eds]);
      }
    },
    [onNodesChange, setEdges]
  );

  const onNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: any) => {
      event.preventDefault();

      setContextMenu({
        show: true,
        x: event.clientX,
        y: event.clientY,
        nodeId: node.id,
        nodeType: node.type,
      });
    },
    []
  );

  // NEW: Edge context menu handler
  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: any) => {
      event.preventDefault();

      setEdgeContextMenu({
        show: true,
        x: event.clientX,
        y: event.clientY,
        edgeId: edge.id,
      });
    },
    []
  );

  const onNodeRename = useCallback(
    (nodeId: string, newName: string) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            if (node.type === "Text") {
              return {
                ...node,
                data: {
                  ...node.data,
                  text: newName,
                },
              };
            } else {
              return {
                ...node,
                data: {
                  ...node.data,
                  displayName: `${newName}`,
                },
              };
            }
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  const onNodeColorChange = useCallback(
    (nodeId: string, color: string) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                bgColor: color,
              },
            };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  const onNodeUrlChange = useCallback(
    (nodeId: string, url: string) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                customUrl: url,
              },
            };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  const onPaneClick = useCallback(() => {
    setContextMenu({
      show: false,
      x: 0,
      y: 0,
      nodeId: "",
      nodeType: undefined,
    });
    setEdgeContextMenu({
      show: false,
      x: 0,
      y: 0,
      edgeId: "",
    });
    setSelectedEdges([]);
  }, []);

  const isCrossLayerEdge = useCallback(
    (sourceId: string, targetId: string) => {
      const sourceNode = nodes.find((node) => node.id === sourceId);
      const targetNode = nodes.find((node) => node.id === targetId);
      return sourceNode?.data?.layerId !== targetNode?.data?.layerId;
    },
    [nodes]
  );

  const onConnect = useCallback(
    (params: any) => {
      const isCrossLayer = isCrossLayerEdge(params.source, params.target);

      if (!isCrossLayer || activeLayer === "all") {
        const connectionKey = `${params.source}-${params.target}`;

        const edgeExists = edges.some(
          (edge) => `${edge.source}-${edge.target}` === connectionKey
        );

        if (!edgeExists) {
          const newEdge = {
            ...params,
            id: `edge-${connectionKey}`,
            type: "smoothstep",
            animated: true,
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 20,
              height: 20,
              color: isCrossLayer ? "#fa4616" : "#b1b1b7",
            },
            style: {
              strokeWidth: 2,
              stroke: isCrossLayer ? "#fa4616" : "#b1b1b7",
              strokeDasharray: isCrossLayer ? "5,5" : "none",
            },
            data: {
              sourceLayerId: nodes.find((n) => n.id === params.source)?.data
                ?.layerId,
              targetLayerId: nodes.find((n) => n.id === params.target)?.data
                ?.layerId,
            },
          };
          setEdges((eds) => addEdge(newEdge, eds));
        }
      }
    },
    [nodes, activeLayer, isCrossLayerEdge, edges]
  );

  const onDragOver = useCallback((event: any) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: any) => {
      event.preventDefault();
      if (!type || activeLayer === "all") return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      let newNode;

      if (type === "Text") {
        newNode = {
          id: `text-${id + 1}`,
          type,
          position,
          data: {
            text: "Double-click to edit",
            bgColor: "#ffffff",
            layerId: activeLayer,
            rotation: 0,
          },
          style: {
            width: 120,
            height: 80,
          },
        };
      } else {
        const nodeConfig = NODE_TYPES[type];

        if (!nodeConfig) {
          console.error("Node type not found:", type);
          return;
        }

        let baseType = type;
        if (type.startsWith("Asset_")) {
          baseType = nodeConfig.label;
        }

        const versionName = getNextVersion(baseType);

        newNode = {
          id: `${id + 1}`,
          type: "BaseNode",
          position,
          data: {
            label: nodeConfig.label,
            icon: nodeConfig.icon,
            staticLabel: nodeConfig.label,
            displayName: versionName,
            layerId: activeLayer,
            assetTypeId: type,
            originalData: nodeConfig.originalData,
            baseType: baseType,
            bgColor: "#ffffff",
            rotation: 0,
            shape: NodeShape.RECTANGLE,
          },
          style: {
            width: 180,
            height: 80,
          },
        };
      }

      setNodes((nds) => [...nds, newNode]);
      setId((prevId) => prevId + 1);
    },
    [screenToFlowPosition, type, id, activeLayer, getNextVersion, NODE_TYPES]
  );

  const onDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nodes) => nodes.filter((node) => node.id !== nodeId));
      setEdges((edges) =>
        edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
    },
    [setNodes, setEdges]
  );

  // NEW: Delete single edge by ID
  const onDeleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((eds) => eds.filter((edge) => edge.id !== edgeId));
      setSelectedEdges([]);
    },
    [setEdges]
  );
  const onEdgeLabelChange = useCallback(
    (edgeId: string, label: string) => {
      setEdges((eds) =>
        eds.map((edge) => {
          if (edge.id === edgeId) {
            return {
              ...edge,
              label: label,
              labelStyle: {
                fill: "#1f2937",
                fontWeight: 500,
                fontSize: "12px",
              },
              labelBgStyle: {
                fill: "#ffffff",
                fillOpacity: 0.9,
              },
              labelBgPadding: [8, 4] as [number, number],
              labelBgBorderRadius: 4,
            };
          }
          return edge;
        })
      );
    },
    [setEdges]
  );

  const handleTask = (drawer: boolean) => {
    setDrawerOpen(drawer);
  };

  const getVisibleNodes = useCallback(() => {
    if (activeLayer === "all") {
      return nodes;
    }
    return nodes.filter((node) => node.data.layerId === activeLayer);
  }, [nodes, activeLayer]);

  const getVisibleEdges = useCallback(() => {
    if (activeLayer === "all") {
      return edges.map((edge) => {
        const isCrossLayer = isCrossLayerEdge(edge.source, edge.target);
        const isSelected = selectedEdges.includes(edge.id);
        const edgeColor = isSelected
          ? "#2563eb"
          : isCrossLayer
          ? "#fa4616"
          : "#b1b1b7";

        return {
          ...edge,
          type: "smoothstep",
          animated: true,
          style: {
            strokeWidth: isSelected ? 3 : 2,
            stroke: edgeColor,
            strokeDasharray: isCrossLayer ? "5,5" : "none",
            zIndex: isSelected ? 1000 : 0,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: edgeColor,
          },
          // Preserve label if it exists
          label: edge.label || undefined,
          labelStyle: edge.label
            ? {
                fill: "#1f2937",
                fontWeight: 500,
                fontSize: "12px",
              }
            : undefined,
          labelBgStyle: edge.label
            ? {
                fill: "#ffffff",
                fillOpacity: 0.9,
              }
            : undefined,
          labelBgPadding: edge.label ? ([8, 4] as [number, number]) : undefined,
          labelBgBorderRadius: edge.label ? 4 : undefined,
        };
      });
    }

    return edges
      .filter((edge) => {
        const sourceNode = nodes.find((node) => node.id === edge.source);
        const targetNode = nodes.find((node) => node.id === edge.target);

        const isInCurrentLayer =
          sourceNode?.data?.layerId === activeLayer &&
          targetNode?.data?.layerId === activeLayer;

        return isInCurrentLayer;
      })
      .map((edge) => {
        const isSelected = selectedEdges.includes(edge.id);
        const edgeColor = isSelected ? "#2563eb" : "#b1b1b7";

        return {
          ...edge,
          type: "smoothstep",
          animated: true,
          style: {
            strokeWidth: isSelected ? 3 : 2,
            stroke: edgeColor,
            zIndex: isSelected ? 1000 : 0,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: edgeColor,
          },
          // Preserve label if it exists
          label: edge.label || undefined,
          labelStyle: edge.label
            ? {
                fill: "#1f2937",
                fontWeight: 500,
                fontSize: "12px",
              }
            : undefined,
          labelBgStyle: edge.label
            ? {
                fill: "#ffffff",
                fillOpacity: 0.9,
              }
            : undefined,
          labelBgPadding: edge.label ? ([8, 4] as [number, number]) : undefined,
          labelBgBorderRadius: edge.label ? 4 : undefined,
        };
      });
  }, [edges, nodes, activeLayer, isCrossLayerEdge, selectedEdges]);

  const visibleNodes = getVisibleNodes();
  const visibleEdges = getVisibleEdges();

  const uploadBackgroundImage = (image: File) => {
    const formData = new FormData();
    formData.append("FloorPlanId", floorPlanId);
    formData.append("LayerId", "background");
    formData.append("FilePath", `${floorPlanId}/background/`);
    formData.append("File", image);

    const blobUrl = URL.createObjectURL(image);
    setBackgroundImage(blobUrl);

    AddFloorPlanFile(formData)
      .then(() => {
        return GetFloorPlanById(floorPlanId);
      })
      .then((res: any) => {
        let serverBgImage = "";

        if (
          res?.data?.layerFilePaths &&
          Array.isArray(res.data.layerFilePaths)
        ) {
          const backgroundPath = res.data.layerFilePaths.find(
            (item: any) => Array.isArray(item) && item[0] === "background"
          );

          if (backgroundPath && backgroundPath[1]) {
            serverBgImage = backgroundPath[1];
          }
        }

        if (serverBgImage) {
          URL.revokeObjectURL(blobUrl);
          setBackgroundImage(serverBgImage);
        }
      })
      .catch((error) => {
        console.error("Error uploading or fetching background image:", error);
      });
  };

  const addLayer = useCallback((name: string) => {
    const newLayer = {
      id: `layer-${Date.now()}`,
      name: name,
      nodes: [],
      edges: [],
    };
    setLayers((prev) => [...prev, newLayer]);
    setActiveLayer(newLayer.id);
  }, []);

  const deleteLayer = useCallback(
    (layerId: string) => {
      setLayers((prev) => prev.filter((layer) => layer.id !== layerId));
      setNodes((prev) => prev.filter((node) => node.data.layerId !== layerId));
      setEdges((prev) =>
        prev.filter((edge) => {
          const sourceNode = nodes.find((n) => n.id === edge.source);
          const targetNode = nodes.find((n) => n.id === edge.target);
          return (
            sourceNode?.data.layerId !== layerId &&
            targetNode?.data.layerId !== layerId
          );
        })
      );

      setActiveLayer((prev) => (prev === layerId ? "all" : prev));
    },
    [nodes, setNodes, setEdges]
  );

  const renameLayer = useCallback((layerId: string, newName: string) => {
    setLayers((prev) =>
      prev.map((layer) =>
        layer.id === layerId
          ? {
              ...layer,
              name: newName,
            }
          : layer
      )
    );
  }, []);

  const handleLayerChange = useCallback(
    (layerId: string) => {
      if (layerId === "all" || layers.some((layer) => layer.id === layerId)) {
        setActiveLayer(layerId);
      }
    },
    [layers]
  );

  const cleanupDuplicateEdges = useCallback(() => {
    setEdges((prevEdges) => {
      const uniqueEdges = new Map();

      prevEdges.forEach((edge) => {
        const key = `${edge.source}-${edge.target}`;
        if (!uniqueEdges.has(key)) {
          uniqueEdges.set(key, {
            ...edge,
            id: `edge-${key}`,
          });
        }
      });

      const cleanedEdges = Array.from(uniqueEdges.values());
      return cleanedEdges;
    });
  }, []);

  const onEdgesDelete = useCallback((edgesToDelete: any[]) => {
    setEdges((prevEdges) => {
      const edgeToDelete = edgesToDelete[0];
      const connectionKey = `${edgeToDelete.source}-${edgeToDelete.target}`;

      return prevEdges.filter(
        (edge) => `${edge.source}-${edge.target}` !== connectionKey
      );
    });

    setSelectedEdges([]);
  }, []);

  const onEdgeClick = useCallback(
    (event: React.MouseEvent, edge: any) => {
      event.preventDefault();

      if (activeLayer === "all") {
        setSelectedEdges([edge.id]);
        return;
      }

      const sourceNode = nodes.find((node) => node.id === edge.source);
      const targetNode = nodes.find((node) => node.id === edge.target);

      if (
        sourceNode?.data?.layerId === activeLayer &&
        targetNode?.data?.layerId === activeLayer
      ) {
        setSelectedEdges([edge.id]);
      }
    },
    [nodes, activeLayer]
  );

  const onNodeShapeChange = useCallback(
    (nodeId: string, shape: NodeShape) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                shape: shape,
              },
            };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  return {
    reactFlowWrapper,
    nodes: visibleNodes,
    edges: visibleEdges,
    contextMenu,
    edgeContextMenu,
    onEdgeLabelChange,
    floorPlanData,
    breadcrumbs,
    drawerOpen,
    layers,
    activeLayer,
    completeNodes: nodes,
    completeEdges: edges,
    backgroundImage,
    setActiveLayer: handleLayerChange,
    addLayer,
    deleteLayer,
    renameLayer,
    uploadBackgroundImage,
    handleTask,
    setEdges,
    onEdgesChange,
    setNodes,
    onNodesChange: handleNodesChange,
    onConnect,
    onDragOver,
    onDrop,
    onNodeContextMenu,
    onEdgeContextMenu,
    onNodeUrlChange,
    onNodeRename,
    onNodeColorChange,
    onPaneClick,
    setContextMenu,
    setEdgeContextMenu,
    onDeleteNode,
    onDeleteEdge,
    onEdgeClick,
    onEdgesDelete,
    onNodeShapeChange,
    
  };
};

export default ManageFloorPlanHandlers;
