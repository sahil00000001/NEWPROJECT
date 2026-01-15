import { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";

export interface LeftNavigationProps {
  open: boolean;
  toggleDrawer: () => void;
}
export interface NavItemProps {
  menuItems: {
    id?: number;
    name?: string;
    icon?: React.ReactElement;
    url?: string;
    subItems?: {
      id?: number;
      name?: string;
      icon?: React.ReactElement;
      url?: string;
    }[];
  }[];
  open: boolean;
}
export interface NavItem {
  id: number;
  name: string;
  icon: string;
  url?: string;
  subItems?: NavItem[];
}
export interface menuListProp {
  menuItems: NavItem[], 
  handleMenuToggle: (menuId: number) => void, 
  openMenuId: number | null, 
  handleSubMenuItemClick: (subItems: NavItem) => void, 
  selectedSubMenuItem: NavItem | null
}
export interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
 
}