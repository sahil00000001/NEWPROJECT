import { useCallback, useState, useEffect } from "react";
import { useDnD } from "../components/DndContext";
import { EditFloorPlan, GetAssetTypesById } from "../providers/FloorPlanProviders";
import { showToast } from "../../../../components/toast/Toast";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import * as MuiIcons from "@mui/icons-material";
import { Category } from "@mui/icons-material";
import { NODE_TYPES, NODE_GROUPS } from "../components/customNodes/NodeTypes";

const SidebarHandlers = ({ 
  floorPlan, 
  floorPlanData, 
  layers, 
  backgroundImage 
}: any) => {
  const [_, setType] = useDnD();
  const { t } = useTranslation(["common", "floorPlan"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const [dynamicAssetTypes, setDynamicAssetTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (defaultSite?.defaultSiteID > 0) {
      getAssetTypes();
    }
  }, [defaultSite?.defaultSiteID]);

  const getAssetTypes = () => {
    setIsLoading(true);
    GetAssetTypesById(defaultSite?.defaultSiteID)
      .then((res: any) => {
        if (res?.data && Array.isArray(res.data)) {
          setDynamicAssetTypes(res.data);
          updateNodeTypes(res.data);
        }
      })
      .catch((error) => {
        console.error("Error fetching asset types:", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const getIconByName = (iconName: string) => {
    if (
      iconName &&
      typeof iconName === "string" &&
      MuiIcons[iconName as keyof typeof MuiIcons]
    ) {
      return MuiIcons[iconName as keyof typeof MuiIcons];
    }

    return Category;
  };

  const updateNodeTypes = (assetTypes: any[]) => {
    Object.keys(NODE_TYPES).forEach((key) => {
      if (!key.startsWith("Text")) {
        delete NODE_TYPES[key];
      }
    });

    NODE_GROUPS.assetTypes.types = [];

    const usedKeys = new Set();

    assetTypes.forEach((asset, _index: number) => {
      let baseKey = `Asset_${asset.name.replace(/\s+/g, "_")}`;

      let nodeType = baseKey;
      let counter = 1;

      while (usedKeys.has(nodeType)) {
        nodeType = `${baseKey}_${counter}`;
        counter++;
      }

      usedKeys.add(nodeType);

      NODE_TYPES[nodeType] = {
        type: "BaseNode",
        label: asset.name,
        icon: getIconByName(asset.icon),
        originalData: asset,
      };

      NODE_GROUPS.assetTypes.types.push(nodeType);
    });
  };

  const onDragStart = (event: any, nodeType: any) => {
    setType(nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleSave = useCallback(() => {
    if (floorPlan) {
      // ✅ CRITICAL: Don't save blob URLs to database
      const currentBgImage = backgroundImage || "";
      
      // Check if it's a blob URL
      if (currentBgImage.startsWith("blob:")) {
        showToast(
          "Please wait for the background image to finish uploading before saving.",
          "warning"
        );
        console.warn("⚠️ Attempted to save with blob URL:", currentBgImage);
        return;
      }

      

      const processedNodes = floorPlan.nodes.map((node: any) => {
        const nodeCopy = { ...node };

        if (nodeCopy.style) {
          nodeCopy.width = nodeCopy.style.width;
          nodeCopy.height = nodeCopy.style.height;
        }

        if (nodeCopy.data && nodeCopy.data.icon) {
          if (nodeCopy.data.icon.displayName) {
            nodeCopy.data.iconName = nodeCopy.data.icon.displayName;
          } else if (
            nodeCopy.data.originalData &&
            nodeCopy.data.originalData.icon
          ) {
            nodeCopy.data.iconName = nodeCopy.data.originalData.icon;
          }

          delete nodeCopy.data.icon;
        }

        return nodeCopy;
      });

      const layerData = layers && layers.length > 0 
        ? layers.map((layer: any) => ({
            id: layer.id,
            name: layer.name,
            nodes: processedNodes.filter(
              (node: any) => node.data.layerId === layer.id
            ),
            edges: floorPlan.edges.filter((edge: any) => {
              const sourceNode = floorPlan.nodes.find(
                (n: any) => n.id === edge.source
              );
              const targetNode = floorPlan.nodes.find(
                (n: any) => n.id === edge.target
              );

              return (
                sourceNode?.data.layerId === layer.id ||
                targetNode?.data.layerId === layer.id
              );
            }),
          })) 
        : [];

      const floorPlanToSave = {
        layers: layerData,
        nodes: processedNodes,
        edges: floorPlan.edges,
        // ✅ Save background image at floor plan level (only if not blob URL)
        backgroundImage: currentBgImage,
        crossLayerEdges: floorPlan.edges.filter((edge: any) => {
          const sourceNode = floorPlan.nodes.find(
            (n: any) => n.id === edge.source
          );
          const targetNode = floorPlan.nodes.find(
            (n: any) => n.id === edge.target
          );
          return sourceNode?.data.layerId !== targetNode?.data.layerId;
        }),
      };

      const payload = {
        id: floorPlanData?.id,
        siteName: floorPlanData?.siteName,
        name: floorPlanData?.name,
        description: floorPlanData?.description,
        floorData: JSON.stringify(floorPlanToSave),
      };

      EditFloorPlan(payload).then((res: any) => {
        if (res) {
          showToast(t("floorplanUpdated", { ns: ["floorPlan"] }), "success");
        }
      });
    }
  }, [floorPlan, layers, floorPlanData, backgroundImage, t]);

  return {
    handleSave,
    onDragStart,
    dynamicAssetTypes,
    isLoading,
  };
};

export default SidebarHandlers;