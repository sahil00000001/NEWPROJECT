import { useEffect, useLayoutEffect, useState } from "react";
import data from "../routing";
import { styled, Theme, CSSObject } from "@mui/material/styles";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar from "@mui/material/AppBar";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  setSelectedMenuId,
  setSubMenuId,
  toggleMenuId,
  closeAllMenus,
} from "../../../app/redux/AppRedux";
import { AppBarProps, NavItem } from "../modal/NavigationInterface";
import { EXTERNAL_URL_REGEX } from "../../../core/utilities/Regex";
import { STATIC_ADMINSTRATION } from "../constants/Constants";

const NavigationHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const nativeUser = useSelector((store: any) => store.appState);
  const [open, setOpen] = useState(false);
  const [nestedOpen, setNestedOpen] = useState<boolean[]>(
    Array(data.length).fill(false)
  );
  const [isMenuOpen] = useState(null);
  const [openPopover, setOpenPopover] = useState<string>("");
  const [anchorElement, setAnchorElement] = useState<HTMLElement>();
  const navigate = useNavigate();
  const [openMenuId] = useState<number | null>(null);
  const [selectedSubMenuItem, setSelectedSubMenuItem] =
    useState<NavItem | null>(null);
  const menuItems = useSelector((state: any) => state.appState.menuItems);
  const selectedMenuId = useSelector(
    (state: any) => state.appState.selectedMenuId
  );
  const openSubMenuId = useSelector(
    (state: any) => state.appState.selectedMenuId
  );
  const dispatch = useDispatch();
  const location = useLocation();
  const currentUrl = `${location?.pathname}`;
  const currentUrlWithoutLeadingSlash = currentUrl.slice(1);

  // Helper function to find parent IDs
  const findParentIds = (items: NavItem[], targetId: number, parents: number[] = []): number[] => {
    for (const item of items) {
      if (item.id === targetId) {
        return parents;
      }
      if (item.subItems) {
        const found = findParentIds(item.subItems, targetId, [...parents, item.id]);
        if (found.length > 0 || item.subItems.some(sub => sub.id === targetId)) {
          return item.subItems.some(sub => sub.id === targetId) ? [...parents, item.id] : found;
        }
      }
    }
    return [];
  };

  const handleMenuToggle = (menuId: number) => {
 
    
    const isCurrentlyOpen = nativeUser.openMenuIds?.includes(menuId);
    
    if (isCurrentlyOpen) {
      // Close this menu and all its children
      const closeMenuAndChildren = (items: NavItem[], targetId: number): number[] => {
        let idsToClose: number[] = [targetId];
        
        const findChildren = (items: NavItem[], parentId: number) => {
          items.forEach(item => {
            if (item.id === parentId && item.subItems) {
              item.subItems.forEach(child => {
                idsToClose.push(child.id);
                if (child.subItems) {
                  findChildren(menuItems, child.id);
                }
              });
            } else if (item.subItems) {
              findChildren(item.subItems, parentId);
            }
          });
        };
        
        findChildren(items, targetId);
        return idsToClose;
      };
      
      const idsToClose = closeMenuAndChildren(menuItems, menuId);

      
      // Remove all these IDs from openMenuIds
      idsToClose.forEach(id => {
        if (nativeUser.openMenuIds?.includes(id)) {
          dispatch(toggleMenuId(id));
        }
      });
      
      setSelectedSubMenuItem(null);
    } else {
      // Find parent IDs first to know which menus to keep open
      const parentIds = findParentIds(menuItems, menuId);
      
      // Close all other top-level menus first to ensure only one top-level menu is open at a time
      // Get all top-level menu items (items that are direct children of menuItems)
      const topLevelMenuIds = menuItems
        .filter((item: NavItem) => item.subItems && item.subItems.length > 0)
        .map((item: NavItem) => item.id);
      
      // Close all other top-level menus that are NOT parents of the menu being opened
      topLevelMenuIds.forEach((id: number) => {
        // Don't close if it's a parent of the menu being opened
        if (parentIds.includes(id)) {
          return; // Keep parent menus open
        }
        
        // Don't close if it's the menu being opened itself (if it's a top-level menu)
        if (id === menuId) {
          return;
        }
        
        // Close this top-level menu and all its children if it's currently open
        if (nativeUser.openMenuIds?.includes(id)) {
          // Close this menu and all its children
          const closeMenuAndChildren = (items: NavItem[], targetId: number): number[] => {
            let idsToClose: number[] = [targetId];
            
            const findChildren = (items: NavItem[], parentId: number) => {
              items.forEach(item => {
                if (item.id === parentId && item.subItems) {
                  item.subItems.forEach(child => {
                    idsToClose.push(child.id);
                    if (child.subItems) {
                      findChildren(menuItems, child.id);
                    }
                  });
                } else if (item.subItems) {
                  findChildren(item.subItems, parentId);
                }
              });
            };
            
            findChildren(items, targetId);
            return idsToClose;
          };
          
          const idsToClose = closeMenuAndChildren(menuItems, id);
          idsToClose.forEach(closeId => {
            // Don't close parent menus of the menu being opened
            if (!parentIds.includes(closeId) && nativeUser.openMenuIds?.includes(closeId)) {
              dispatch(toggleMenuId(closeId));
            }
          });
        }
      });
      
      // Open this menu and all its parents
      dispatch(toggleMenuId(menuId));
      
      // Find and open all parent menus
      parentIds.forEach(parentId => {
        if (!nativeUser.openMenuIds?.includes(parentId)) {
          dispatch(toggleMenuId(parentId));
        }
      });
      
      dispatch(setSubMenuId(menuId));
      dispatch(setSelectedMenuId(menuId));
    }
  };

const handleSubMenuItemClick = (subItems: NavItem) => {
  setSelectedSubMenuItem(subItems);
  if (open) {
    dispatch(closeAllMenus());
  }
  if (subItems?.url) {
    if (subItems?.url?.startsWith("http")) {
      window.open(subItems?.url, "_self");
    } else {
      const fullPath = generateLink(subItems?.url);
      navigate(fullPath);
    }
  }
};

  const isMenuItemActive = (itemUrl: string) => {
    if (!itemUrl) return false;
    const currentPath = location.pathname;
    return currentPath === generateLink(itemUrl);
  };

  const closeAllMenusHandler = () => {
    dispatch(closeAllMenus());
    setSelectedSubMenuItem(null);
  };

useLayoutEffect(() => {
  // Mobile: < 600px (xs) - sidebar starts collapsed/closed (overlay behavior)
  // Tablet: 600px - 1199px (sm to md) - sidebar starts collapsed (icons only), can toggle to expanded
  // Desktop: >= 1200px (lg and up) - sidebar starts expanded, can toggle to collapsed
  const width = window.innerWidth;
  
  // Set initial state only on mount
  if (width < 600) {
    setOpen(true); // Mobile: start collapsed/closed (overlay)
  } else if (width < 1200) {
    setOpen(true); // Tablet: start collapsed (icons only)
  } else {
    setOpen(false); // Desktop: start expanded
  }
}, []);

  const handleDrawerOpen = () => {
    setOpen(!open);
  };

  const handleDrawerClose = () => {
    setOpen(!open);
  };

  const handleNestedClick = (index: number) => () => {
    const newNestedOpen = [...nestedOpen];
    newNestedOpen[index] = !newNestedOpen[index];
    setNestedOpen(newNestedOpen);
  };

  const drawerWidth = 240;
  const openedMixin = (theme: Theme): CSSObject => ({
    width: drawerWidth,
    paddingTop: "50px",
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: "hidden",
  });
  const closedMixin = (theme: Theme): CSSObject => ({
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: "hidden",
    width: `calc(${theme.spacing(8)} + 0px)`,
    [theme.breakpoints.up("sm")]: {
      width: `calc(${theme.spacing(12)} + 0px)`,
    },
  });

  const DrawerHeader = styled("div")(({ theme }) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
  }));
  const Drawer = styled(MuiDrawer, {
    shouldForwardProp: (prop) => prop !== "open",
  })(({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
    boxSizing: "border-box",
    ...(open && {
      ...openedMixin(theme),
      "& .MuiDrawer-paper": openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      "& .MuiDrawer-paper": closedMixin(theme),
    }),
  }));
  const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== "open",
  })<AppBarProps>(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
      marginLeft: drawerWidth,
      width: `calc(100% - ${drawerWidth}px)`,
      transition: theme.transitions.create(["width", "margin"], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
    }),
  }));
  useEffect(() => {
    if (nativeUser?.isLoggedIn) {
    }
  }, [nativeUser]);

  // Close menus when clicking outside the sidebar/submenu (only when sidebar is collapsed)
  useEffect(() => {
    if (!open || !nativeUser?.openMenuIds || nativeUser.openMenuIds.length === 0) {
      return; // Only handle when sidebar is collapsed and there are open menus
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Check if click is inside sidebar or submenu
      const sidebarElement = document.querySelector('.ps-sidebar-root');
      const submenuElements = document.querySelectorAll('.ps-submenu-content');
      
      const isClickInSidebar = sidebarElement?.contains(target);
      const isClickInSubmenu = Array.from(submenuElements).some(submenu => 
        submenu.contains(target)
      );
      
      // If click is outside both sidebar and submenu, close all menus
      if (!isClickInSidebar && !isClickInSubmenu) {

        dispatch(closeAllMenus());
        setSelectedSubMenuItem(null);
      }
    };

    // Use mousedown instead of click to catch the event earlier
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, nativeUser?.openMenuIds, dispatch]);

  const isExternalUrl = (url: string) => EXTERNAL_URL_REGEX.test(url);

  const generateLink = (subItemUrl: string) => {
    if (isExternalUrl(subItemUrl)) {
      const connector = subItemUrl?.includes("?") ? "&" : "?";
      return `${subItemUrl}${connector}siteName=${defaultSite.defaultSite}`;
    }
    return nativeUser?.defaultSite && !subItemUrl.includes(STATIC_ADMINSTRATION)
      ? `/${nativeUser.defaultSite}/${subItemUrl}`
      : `/${subItemUrl}`;
  };

  return {
    nestedOpen,
    open,
    DrawerHeader,
    Drawer,
    AppBar,
    isMenuOpen,
    anchorElement,
    selectedMenuId,
    currentUrlWithoutLeadingSlash,
    openPopover,
    menuItems,
    openMenuId,
    selectedSubMenuItem,
    openSubMenuId,
    setAnchorElement,
    handleMenuToggle,
    handleSubMenuItemClick,
    setOpenPopover,
    generateLink,
    handleNestedClick,
    handleDrawerClose,
    handleDrawerOpen,
    isMenuItemActive,
    closeAllMenusHandler,
    setSelectedSubMenuItem,
  };
};

export default NavigationHandler;
