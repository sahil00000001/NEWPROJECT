import React from "react";
import HomeLayout from "./components/HomeLayout";
import { IHomeProps } from "./model/HomeInterface";
import "./Home.scss";
import HomeLayoutHandler from "./handlers/HomeLayoutHandler";
import { Box } from "@mui/material";
import { Layout, Layouts } from "react-grid-layout";
import DCIMChatbot from "./components/DCIMChatbot";

const GlobalHome: React.FC<IHomeProps> = () => {
  const handleLayoutChange = (_layout: Layout[], _layouts: Layouts) => {};

  const { onLayoutChanges, layoutData } = HomeLayoutHandler({
    onLayoutChange: handleLayoutChange,
  });

  return (
    <Box
      className="dashboard-layout"
      component="div"
      sx={{
        height: "100vh",
        minWidth: "100%",
        p: 1,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <HomeLayout onLayoutChange={onLayoutChanges} initialLayout={layoutData} />
      <DCIMChatbot />
    </Box>
  );
};

export default GlobalHome;
