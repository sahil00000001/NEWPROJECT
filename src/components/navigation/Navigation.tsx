// Navigation.tsx
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import CssBaseline from "@mui/material/CssBaseline";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import NavigationHandler from "./handler/NavigationHandler";
import Header from "../header/Header";
import Footer from "../footer/Footer";
import "./Navigation.scss";
import MenuList from "./components/MenuList";
import { Sidebar } from "react-pro-sidebar";
import { getNavigationCSSVars } from "../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { GLOBAL } from "../../app/constants/AppConstants";
import { useThemeContext } from "../../theme/ThemeProvider";

export default function Navigation({ children }: any) {
  const {
    handleDrawerOpen,
    nestedOpen,
    open,
    // DrawerHeader,
    AppBar,
    menuItems,
  } = NavigationHandler();

  const defaultAppName = useSelector(
    (store: RootState) => store.appState.appName
  );
  // const isClientPortal = defaultAppName?.toLowerCase() === "clientportal";

  const { mode } = useThemeContext();

  // Apply CSS variables directly to the Sidebar component
  const cssVars = getNavigationCSSVars(mode);

  // Calculate sidebar width for footer positioning
  const getSidebarWidth = () => {
    return open
      ? "var(--sidebar-collapsed-width, 80px)"
      : "var(--sidebar-width, 250px)";
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
        <Header handleDrawerOpen={handleDrawerOpen} />
        <Toolbar className="navigation-toolbar" sx={{ display: "block" }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            sx={{
              marginRight: 5,
              ...(open && { display: "none" }),
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

    
        <Sidebar
          collapsed={open}
          style={{
            paddingTop: "60px",
            overflowY: nestedOpen ? "auto" : "visible",
            height: "100vh",
            zIndex: "7",
            transition: "width 0.3s ease, min-width 0.3s ease",
            ...cssVars, // Apply CSS variables directly
          }}
          rootStyles={{
            ".ps-sidebar-container": {
              backgroundColor: `${cssVars["--nav-background"]} !important`,
            },
          }}
        >
          <MenuList menuItems={menuItems} open={open} />
        </Sidebar>
     

      <Box
        className="main-content-box"
        component="main"
        sx={{
          marginTop: "64px",
          flexGrow: 1,
          p: 3,
          paddingBottom: "64px",
          transition: "margin 0.3s ease",
          ...(defaultAppName === GLOBAL && !open ? { marginLeft: 0 } : {}),
        }}
      >
        {/* <DrawerHeader /> */}
        <Box>{children}</Box>

        <Box
          sx={{
            position: "fixed",
            bottom: 0,
            left: getSidebarWidth(),
            right: 0,
            backgroundColor: "#000",
            zIndex: 1200, // Lower than sidebar
            transition: "left 0.3s ease",
          }}
        >
          <Footer />
        </Box>
      </Box>
    </Box>
  );
}
