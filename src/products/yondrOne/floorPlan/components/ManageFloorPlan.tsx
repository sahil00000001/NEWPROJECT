// ManageFloorPlan.tsx - With Easy Connect & Edge Deletion

import {
  ReactFlow,
  Background,
  ReactFlowProvider,
  MarkerType,
  BackgroundVariant,
  useStore,
  ConnectionMode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Sidebar from "./../components/Sidebar";
import { DnDProvider } from "./../components/DndContext";
import "./../FloorPlan.scss";
import CustomContextMenu from "./../components/contextMenu/NodeContextMenu";
import EdgeContextMenu from "./../components/contextMenu/EdgeContextMenu";
import ManageFloorPlanHandlers from "../handlers/ManageFloorPlanHandlers";
import { Box, Card, Container, Typography } from "@mui/material";
import CustomSeparator from "../../../../components/BreadCrumbs/Breadcrumbs";
import { CustomDrawer } from "../FloorPlanStyles";
import { useTranslation } from "react-i18next";
import { nodeTypes } from "../constants/FloorPlanConstants";

// Background Image Component
const BackgroundImage = ({ imageUrl }: { imageUrl?: string }) => {
  const transform = useStore((state) => state.transform);
  const [x, y, zoom] = transform;

  if (!imageUrl) return null;

  const fullImageUrl = imageUrl.startsWith("blob:")
    ? imageUrl
    : imageUrl.startsWith("http")
    ? imageUrl
    : `${import.meta.env.VITE_API_URL.replace(
        "api/",
        ""
      )}Uploads/005_FloorPlan/${imageUrl}`;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "5000px",
        height: "5000px",
        backgroundImage: `url(${fullImageUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center center",
        backgroundRepeat: "no-repeat",
        opacity: 0.7,
        pointerEvents: "none",
        transform: `translate(${x}px, ${y}px) scale(${zoom})`,
        transformOrigin: "0 0",
        zIndex: 0,
      }}
    />
  );
};

function FlowPlan() {
  const {
    reactFlowWrapper,
    nodes,
    edges,
    contextMenu,
    edgeContextMenu,
    floorPlanData,
    breadcrumbs,
    drawerOpen,
    layers,
    activeLayer,
    completeNodes,
    completeEdges,
    backgroundImage,
    setActiveLayer,
    addLayer,
    deleteLayer,
    renameLayer,
    uploadBackgroundImage,
    onEdgesChange,
    onNodesChange,
    onConnect,
    onDragOver,
    onDrop,
    onNodeContextMenu,
    onNodeRename,
    onNodeColorChange,
    onNodeUrlChange,
    onPaneClick,
    setContextMenu,
    onDeleteNode,
    onEdgeClick,
    onEdgeContextMenu,
    onEdgesDelete,
    onNodeShapeChange,
    setEdgeContextMenu,
    onDeleteEdge,
    onEdgeLabelChange,
  } = ManageFloorPlanHandlers();

  const { t } = useTranslation(["floorPlan", "common"]);

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100vh",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          className="floorplan-container"
          onClick={(e) => e.stopPropagation()}
          style={{ height: "100vh" }}
        >
          <div className="inner-container" style={{ marginBottom: 10 }}>
            <Typography className="title">
              {t("floorplans", { ns: ["floorPlan"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card>
            <Box component="div">
              <div className="dndflow">
                <div
                  className="reactflow-wrapper"
                  ref={reactFlowWrapper}
                  style={{ width: "100%", height: "calc(100vh - 220px)" }}
                >
                  <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onEdgesDelete={onEdgesDelete}
                    onConnect={onConnect}
                    onDrop={onDrop}
                    onDragOver={onDragOver}
                    nodeTypes={nodeTypes}
                    onNodeContextMenu={onNodeContextMenu}
                    onEdgeClick={onEdgeClick}
                    onEdgeContextMenu={onEdgeContextMenu}
                    onPaneClick={onPaneClick}
                    defaultEdgeOptions={{
                      type: "smoothstep",
                      animated: true,
                      markerEnd: {
                        type: MarkerType.ArrowClosed,
                      },
                    }}
                    defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
                    minZoom={0.1}
                    maxZoom={4}
                    nodesDraggable={true}
                    nodeDragThreshold={1}
                    snapToGrid={true}
                    snapGrid={[5, 5]}
                    fitView={false}
                    deleteKeyCode={["Backspace", "Delete"]}
                    multiSelectionKeyCode={["Control", "Meta"]}
                    connectionRadius={30}
                    connectionMode={ConnectionMode.Loose}
                    proOptions={{ hideAttribution: true }}
                    style={{ background: "#f8f8f8" }}
                  >
                    {backgroundImage && (
                      <BackgroundImage imageUrl={backgroundImage} />
                    )}

                    <Background
                      variant={BackgroundVariant.Dots}
                      gap={12}
                      size={1}
                      color="transparent"
                    />
                  </ReactFlow>

                  {/* Node Context Menu */}
                  {contextMenu.show && (
                    <CustomContextMenu
                      x={contextMenu.x}
                      y={contextMenu.y}
                      nodeId={contextMenu.nodeId}
                      nodeType={contextMenu.nodeType}
                      currentName={
                        contextMenu.nodeType === "Text"
                          ? nodes.find((node) => node.id === contextMenu.nodeId)
                              ?.data.text || ""
                          : nodes.find((node) => node.id === contextMenu.nodeId)
                              ?.data.displayName || ""
                      }
                      versionNumber={
                        nodes.find((node) => node.id === contextMenu.nodeId)
                          ?.data.versionNumber || "1.0"
                      }
                      currentColor={
                        nodes.find((node) => node.id === contextMenu.nodeId)
                          ?.data.bgColor || "#ffffff"
                      }
                      currentShape={
                        nodes.find((node) => node.id === contextMenu.nodeId)
                          ?.data.shape || "rectangle"
                      }
                      currentUrl={
                        nodes.find((node) => node.id === contextMenu.nodeId)
                          ?.data.customUrl || ""
                      }
                      onRename={onNodeRename}
                      onChangeColor={onNodeColorChange}
                      onChangeShape={onNodeShapeChange}
                      onChangeUrl={onNodeUrlChange}
                      onDelete={onDeleteNode}
                      onClose={() =>
                        setContextMenu((prev) => ({ ...prev, show: false }))
                      }
                    />
                  )}

                  {/* Edge Context Menu */}
                  {edgeContextMenu.show && (
                    <EdgeContextMenu
                      x={edgeContextMenu.x}
                      y={edgeContextMenu.y}
                      edgeId={edgeContextMenu.edgeId}
                      currentLabel={
                        edges.find((edge) => edge.id === edgeContextMenu.edgeId)
                          ?.label || ""
                      }
                      onDelete={onDeleteEdge}
                      onLabelChange={onEdgeLabelChange}
                      onClose={() =>
                        setEdgeContextMenu({
                          show: false,
                          x: 0,
                          y: 0,
                          edgeId: "",
                        })
                      }
                    />
                  )}
                </div>
                <Sidebar
                  floorPlan={{
                    nodes: completeNodes,
                    edges: completeEdges,
                  }}
                  floorPlanData={floorPlanData}
                  activeLayer={activeLayer}
                  layers={layers}
                  backgroundImage={backgroundImage}
                  onLayerChange={setActiveLayer}
                  onAddLayer={addLayer}
                  onDeleteLayer={deleteLayer}
                  onRenameLayer={renameLayer}
                  onUploadBackground={uploadBackgroundImage}
                />
              </div>
            </Box>
          </Card>
        </div>
      </Container>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            // handleCancel();
          }
        }}
      ></CustomDrawer>
    </>
  );
}

const ManageFloorPlan = () => (
  <ReactFlowProvider>
    <DnDProvider>
      <FlowPlan />
    </DnDProvider>
  </ReactFlowProvider>
);

export default ManageFloorPlan;
