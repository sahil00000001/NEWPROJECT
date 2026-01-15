// Navigation.tsx

import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import NavigationHandler from "./handler/NavigationHandler";
import Header from "../header/Header";
import Footer from "../footer/Footer";
import "./Navigation.scss";
import MenuList from "./components/MenuList";
import { Sidebar } from "react-pro-sidebar";
import { getNavigationCSSVars } from "../../theme/palette";
import { useThemeContext } from "../../theme/ThemeProvider";

export default function MainLayout({ children }: any) {
  const { handleDrawerOpen, open, menuItems } = NavigationHandler();

  const { mode } = useThemeContext();

  // Apply CSS variables directly to the Sidebar component
  const cssVars = getNavigationCSSVars(mode);

  return (
    <Box
      sx={{
        display: "grid",
        height: "100vh",
        width: "100vw",
        margin: 0,
        padding: 0,
        gridTemplateRows: "64px 1fr 22px", // Header, content area, footer (reduced footer height)
          gridTemplateColumns: {
          xs: "1fr", // Mobile: full width
          sm: open ? "1fr" : "250px 1fr", // Tablet: hide sidebar column when closed
          md: "auto 1fr", // Desktop: sidebar + content
        },
        gridTemplateAreas: {
          xs: `
            "header"
            "content"
            "footer"
          `,
          sm: open
            ? `
            "header"
            "content"
            "footer"
          `
            : `
            "header header"
            "sidebar content"
            "footer footer"
          `,
          md: `
            "header header"
            "sidebar content"
            "footer footer"
          `,
        },
        overflow: "hidden",
      }}
    >
      <CssBaseline />

      {/* Header */}
      <Box
        component="header"
        sx={{
          gridArea: "header",
          width: "100%",
          height: "64px",
          zIndex: 1400,
        }}
      >
        <Header handleDrawerOpen={handleDrawerOpen} />
      </Box>

      {/* Sidebar - Overlay on mobile, inline on tablet/desktop */}
      <Box
        component="aside"
        sx={{
          gridArea: { xs: "none", sm: open ? "none" : "sidebar", md: "sidebar" },
          width: { xs: "100%", sm: open ? "100%" : "250px", md: "auto" },
          maxWidth: { xs: "250px", sm: open ? "280px" : "250px", md: "none" },
          minWidth: { xs: 0, sm: open ? 0 : "250px", md: open ? "80px" : "250px" },
          flexShrink: { xs: 0, sm: 0, md: 0 },
          overflow: { xs: "visible", sm: open ? "visible" : "auto", md: open ? "visible" : "auto" },
          overflowX: { xs: "visible", sm: "visible", md: "visible" }, // Always allow horizontal overflow for submenu
          backgroundColor: cssVars["--nav-background"] || "#000000",
          position: { xs: "fixed", sm: "relative", md: "relative" },
          left: { xs: 0, sm: 0, md: 0 },
          top: { xs: "64px", sm: 0, md: 0 },
          bottom: { xs: "22px", sm: "auto", md: "auto" },
          height: { xs: "auto", sm: "100%", md: "100%" },
          alignSelf: { sm: "stretch", md: "stretch" },
          zIndex: { xs: 1300, sm: 1, md: "auto" },
          display: { xs: "block", sm: "flex", md: "flex" },
          flexDirection: { sm: "column", md: "column" },
        
          transform: {
            xs: open ? "translateX(-100%)" : "translateX(0)",
            sm: open ? "translateX(-100%)" : "translateX(0)",
            md: "none",
          },
          pointerEvents: { sm: open ? "none" : "auto" },
          transition: {
            xs: "transform 0.3s ease-in-out",
            sm: "transform 0.3s ease-in-out",
            md: "none",
          },
          visibility: {
            xs: open ? "hidden" : "visible",
            sm: open ? "hidden" : "visible",
            md: "visible",
          },
        }}
      >
        {/* <Box
          onClick={handleDrawerOpen}
        /> */}
        <Sidebar
          collapsed={open}
          style={{
            transition: "width 0.3s ease, min-width 0.3s ease",
            border: "none",
            borderRight: "none",
            zIndex: open ? 1600 : "auto", // Higher z-index when collapsed to ensure submenu is visible
            ...cssVars,
            
          }}
          rootStyles={{
            border: "none !important",
            borderRight: "none !important",
            
            ".ps-sidebar-root": {
              width: "100%",
              height: "100%",
              border: "none !important",
              borderRight: "none !important",
              borderRightWidth: "0 !important",
              borderRightStyle: "none",
            },
            ".ps-sidebar-container": {
              border: "none !important",
              borderRight: "none !important",
              borderRightWidth: "0 !important",
              borderRightStyle: "none",
              borderColor: "transparent !important",
              backgroundColor: `${
                cssVars["--nav-background"] || "#000000"
              } !important`,
              transition: "width 0.3s ease, min-width 0.3s ease",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              overflow: open ? "visible" : "auto", // Allow submenu to overflow when collapsed
              overflowX: "visible", // Always allow horizontal overflow for submenu
              width: "100%",
              minWidth: open ? "80px" : "250px",
              zIndex: open ? 1600 : "auto", // Higher z-index when collapsed
              "&::-webkit-scrollbar": {
                width: "0px",
                display: "none",
              },
              "&::-webkit-scrollbar-track": {
                display: "none",
              },
              "&::-webkit-scrollbar-thumb": {
                display: "none",
              },
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            },
            ".ps-menu": {
              flex: 1,
              overflowY: open ? "visible" : "auto", // Allow submenu overflow when collapsed
              overflowX: "visible", // Always allow horizontal overflow for submenu
              display: "flex",
              flexDirection: "column",
              zIndex: open ? 1600 : "auto", // Higher z-index when collapsed
              position: open ? "relative" : "static", // Ensure stacking context when collapsed
              "&::-webkit-scrollbar": {
                width: "0px",
                display: "none",
              },
              "&::-webkit-scrollbar-track": {
                display: "none",
              },
              "&::-webkit-scrollbar-thumb": {
                display: "none",
              },
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            },
            ".ps-submenu-content": {
              "&::-webkit-scrollbar": {
                width: "0px",
                display: "none",
              },
              "&::-webkit-scrollbar-track": {
                display: "none",
              },
              "&::-webkit-scrollbar-thumb": {
                display: "none",
              },
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            },
            ".ps-menu-button": {
              display: "flex",
              alignItems: "center",
            },
            
          }}
        >
          <MenuList open={open} menuItems={menuItems || []} />
        </Sidebar>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          gridArea: "content",
          width: "100%",
          // height: "100%",
          // minWidth: "100% !important",
          // height: "100%",
          backgroundColor: "background.default",
          // minHeight: 0,
          overflow: "auto",
        }}
      >
        {children}
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          gridArea: "footer",
          width: "100%",
          height: "22px",
          margin: 0,
          padding: 0,
          zIndex: { xs: 1300, sm: "auto" },
        }}
      >
        <Footer />
      </Box>
    </Box>
  );
}
