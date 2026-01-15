import { useState, useEffect, useRef } from "react";
import SidebarHandlers from "../handlers/SidebarHandlers";
import {
  NODE_GROUPS,
  BASIC_NODE_TYPES,
  NODE_TYPES,
} from "./customNodes/NodeTypes";
import { Search, ExpandMore, ExpandLess } from "@mui/icons-material";
import "./Sidebar.scss";
import LayerSelector from "./LayerSelector";
import {
  CircularProgress,
  Typography,
  InputBase,
  Paper,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
} from "@mui/material";
import Button from "../../../../components/formComponents/Button";
import { t } from "i18next";

type GroupId = "basic" | "assetTypes";

type ExpandedGroups = {
  [key in GroupId]: boolean;
};

const Sidebar = ({
  floorPlan,
  floorPlanData,
  activeLayer,
  layers,
  backgroundImage,
  onLayerChange,
  onAddLayer,
  onDeleteLayer,
  onRenameLayer,
  onUploadBackground,
}: any) => {
  const { handleSave, onDragStart, isLoading } = SidebarHandlers({
    floorPlan,
    floorPlanData,
    layers,
    backgroundImage,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<ExpandedGroups>({
    basic: true,
    assetTypes: false,
  });
  const [hasChanges, setHasChanges] = useState(false);
  const initialLayersRef = useRef<any[]>([]);
  const initialFloorPlanRef = useRef<any>(null);
  const initialBackgroundImageRef = useRef<string>("");
  const hasInitializedRef = useRef(false);

  const isSpecificLayerSelected = activeLayer !== "all" && layers?.length > 0;

  useEffect(() => {
    if (!hasInitializedRef.current && floorPlan && layers !== undefined) {
      initialFloorPlanRef.current = JSON.stringify(floorPlan);
      initialLayersRef.current = JSON.parse(JSON.stringify(layers));
      initialBackgroundImageRef.current = backgroundImage || "";
      hasInitializedRef.current = true;
      setHasChanges(false);
    }
  }, [floorPlan, layers, backgroundImage]);

  useEffect(() => {
    if (!hasInitializedRef.current) {
      return;
    }

    if (!floorPlan || layers === undefined) {
      return;
    }

    const currentLayersLength = layers?.length || 0;
    const initialLayersLength = initialLayersRef.current?.length || 0;

    const currentBgImage = backgroundImage || "";
    const initialBgImage = initialBackgroundImageRef.current || "";

    const bgImageChanged =
      !currentBgImage.startsWith("blob:") &&
      !initialBgImage.startsWith("blob:") &&
      currentBgImage !== initialBgImage;

    if (bgImageChanged) {
      setHasChanges(true);
      return;
    }

    if (currentLayersLength !== initialLayersLength) {
      setHasChanges(true);
      return;
    }

    const currentFloorPlanStr = JSON.stringify(floorPlan);
    if (currentFloorPlanStr !== initialFloorPlanRef.current) {
      setHasChanges(true);
      return;
    }

    setHasChanges(false);
  }, [floorPlan, layers, backgroundImage]);

  const toggleGroup = (groupId: GroupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const getFilteredNodes = () => {
    if (!searchTerm) return null;

    const allNodes = {
      ...BASIC_NODE_TYPES,
      ...NODE_TYPES,
    };

    return Object.entries(allNodes)
      .filter(([_, config]) =>
        config.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a[1].label.localeCompare(b[1].label));
  };

  const filteredNodes = getFilteredNodes();

  const renderNodeItem = (key: string, config: any) => {
    const Icon = config.icon;
    return (
      <Paper
        key={key}
        className="dndnode"
        onDragStart={(event) => onDragStart(event, key)}
        draggable
        elevation={0}
      >
        <div className="node-icon">
          {typeof Icon === "function" && typeof Icon() === "string" ? (
            <span dangerouslySetInnerHTML={{ __html: Icon() }} />
          ) : (
            <Icon />
          )}
        </div>
        <Typography variant="body2">{config.label}</Typography>
      </Paper>
    );
  };

  const handleSaveAndReset = () => {
    handleSave();
    if (floorPlan) {
      initialFloorPlanRef.current = JSON.stringify(floorPlan);
    }
    if (layers) {
      initialLayersRef.current = JSON.parse(JSON.stringify(layers));
    }
    if (backgroundImage !== undefined) {
      initialBackgroundImageRef.current = backgroundImage;
    }
    setHasChanges(false);
  };

  const handleLayerDelete = (layerId: string) => {
    onDeleteLayer(layerId);
    setHasChanges(() => true);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Typography variant="subtitle1" fontWeight="600">
          {t("assets", { ns: ["floors"] })}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          className="description"
        >
          {t("dragComponentsToCanvas", { ns: ["floors"] })}
        </Typography>
      </div>

      <LayerSelector
        activeLayer={activeLayer}
        layers={layers}
        backgroundImage={backgroundImage}
        onLayerChange={onLayerChange}
        onAddLayer={onAddLayer}
        onDeleteLayer={handleLayerDelete}
        onRenameLayer={onRenameLayer}
        onUploadBackground={onUploadBackground}
      />

      {/* Scrollable content area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          paddingBottom: "80px", // Space for fixed button
        }}
      >
        {isSpecificLayerSelected && (
          <>
            <Paper component="div" className="search-container" elevation={0}>
              <Search className="search-icon" />
              <InputBase
                className="search-input"
                placeholder={t("searchAssets", { ns: ["floors"] })}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                fullWidth
              />
            </Paper>

            <div className="components-list">
              {filteredNodes && filteredNodes.length > 0 ? (
                <>
                  <Typography
                    variant="subtitle2"
                    className="search-results-header"
                  >
                    {t("searchResults", { ns: ["floors"] })}
                  </Typography>
                  {filteredNodes.map(([key, config]: any) =>
                    renderNodeItem(key, config)
                  )}
                </>
              ) : filteredNodes && filteredNodes.length === 0 ? (
                <Paper className="no-results" elevation={0}>
                  {t("noAssetsFoundMatching", { ns: ["floors"] })} "{searchTerm}
                  "
                </Paper>
              ) : (
                <>
                  <Accordion
                    expanded={expandedGroups["basic"]}
                    onChange={() => toggleGroup("basic")}
                    disableGutters
                    elevation={0}
                    className="node-group-accordion"
                    sx={{ backgroundColor: "transparent" }}
                  >
                    <AccordionSummary
                      expandIcon={
                        expandedGroups["basic"] ? (
                          <ExpandLess />
                        ) : (
                          <ExpandMore />
                        )
                      }
                      className="group-header"
                    >
                      <Typography variant="body2" fontWeight="500">
                        {t("basic", { ns: ["floors"] })}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails className="group-items">
                      {Object.entries(BASIC_NODE_TYPES).map(
                        ([key, config]: any) => renderNodeItem(key, config)
                      )}
                    </AccordionDetails>
                  </Accordion>

                  <Accordion
                    expanded={expandedGroups["assetTypes"]}
                    onChange={() => toggleGroup("assetTypes")}
                    disableGutters
                    elevation={0}
                    className="node-group-accordion"
                    sx={{ backgroundColor: "transparent" }}
                  >
                    <AccordionSummary
                      expandIcon={
                        expandedGroups["assetTypes"] ? (
                          <ExpandLess />
                        ) : (
                          <ExpandMore />
                        )
                      }
                      className="group-header"
                    >
                      <Typography variant="body2" fontWeight="500">
                        {t("assetTypes", { ns: ["floors"] })}
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails className="group-items">
                      {isLoading ? (
                        <Box
                          className="loading-container"
                          textAlign="center"
                          py={2}
                        >
                          <CircularProgress size={24} />
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            {t("loadingAssets", { ns: ["floors"] })}
                          </Typography>
                        </Box>
                      ) : NODE_GROUPS.assetTypes.types.length > 0 ? (
                        NODE_GROUPS.assetTypes.types.map((nodeType) => {
                          const config = NODE_TYPES[nodeType];
                          if (!config) return null;
                          return renderNodeItem(nodeType, config);
                        })
                      ) : (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          className="no-assets"
                          py={1}
                        >
                          {t("noAssetTypesAvailable", { ns: ["floors"] })}
                        </Typography>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </>
              )}
            </div>
          </>
        )}

        {!isSpecificLayerSelected && layers?.length > 0 && (
          <Box
            sx={{
              padding: "16px",
              textAlign: "center",
              color: "#6b7280",
            }}
          >
            <Typography variant="body2" sx={{ mb: 1 }}>
              {t("pleaseSelectSpecificLayer", {
                ns: ["floors"],
              })}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t("assetsOnlyToIndividualLayers", {
                ns: ["floors"],
              })}
            </Typography>
          </Box>
        )}
      </div>

     {/* Fixed Save Button at Bottom */}
      <Box
        sx={{
          position: "sticky",
          bottom: 0,
          padding: "16px",
          paddingLeft: "32px",  
          backgroundColor: "white",
          borderTop: "1px solid #e5e7eb",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Button
          label={
            hasChanges
              ? t("saveFloorPlan", { ns: ["floors"] })
              : t("noChangesToSave", { ns: ["floors"] })
          }
          onClick={handleSaveAndReset}
          className="save-button"
          variant="contained"
          disabled={!hasChanges}
          customStyle={{
            width: "70%",
            minWidth: "150px",
          }}
        />
      </Box>
    </aside>
  );
};

export default Sidebar;
