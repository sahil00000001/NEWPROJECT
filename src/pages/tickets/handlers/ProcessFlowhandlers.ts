import { useState } from "react";

const ProcessFlowhandlers = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  return {
    anchorEl,
    selectedNode,
    setSelectedNode,
    setAnchorEl,
  };
};

export default ProcessFlowhandlers;
