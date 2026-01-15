import React, { useEffect } from "react";
import { Menu, MenuItem, SubMenu } from "react-pro-sidebar";
import { Link, useLocation } from "react-router-dom";
import "../Navigation.scss";
import NavigationHandler from "../handler/NavigationHandler";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { NavItem, NavItemProps } from "../modal/NavigationInterface";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const MenuList: React.FC<NavItemProps> = ({ open }) => {
  const nativeUser = useSelector((store: any) => store.appState);
  const location = useLocation();
  const currentPath = location.pathname;
  const {
    menuItems,
    selectedSubMenuItem,
    setSelectedSubMenuItem,
    handleMenuToggle,
    handleSubMenuItemClick,
    generateLink,
  } = NavigationHandler();
  const { t } = useTranslation(["common", "menu"]);

  // Find and set active menu item based on current URL
  useEffect(() => {
    const findActiveMenuItem = (items: NavItem[]): boolean => {
      for (const item of items) {
        if (generateLink(item.url || "") === currentPath) {
          setSelectedSubMenuItem(item);
          return true;
        }
        if (item.subItems && findActiveMenuItem(item.subItems)) {
          return true;
        }
      }
      return false;
    };
    findActiveMenuItem(menuItems);
  }, [currentPath, menuItems]);
  const showTooltip = open;

  const renderIcon = (item: NavItem) => {
    if (item.icon?.endsWith('.svg')) {
      const svgIconMap: { [key: string]: string } = {
        'GeneratorLogs.svg': "/image/menuItems/GeneratorLogs.svg",
        'RefrigerantLogs.svg': "/image/menuItems/RefrigerantLogs.svg",
        'HistoricalTicket.svg': "/image/menuItems/HistoricalTicket.svg",
        'FaultySensorReportsIcon.svg': "/image/menuItems/FaultySensorReportsIcon.svg",
        'Audits.svg': "/image/menuItems/Audits.svg",
        'UserAudits.svg': "/image/menuItems/UserAudits.svg",
        'AssetAudits.svg': "/image/menuItems/AssetAudits.svg",
      };
      
      const iconSrc = svgIconMap[item.icon];
      const iconName = item.icon.replace('.svg', '').toLowerCase();
      
      if (iconSrc) {
        return showTooltip ? (
          <CustomTooltip 
            value={t(item.name, { ns: ["menu"] })} 
            alwaysShow={true}
            isText={false}
          >
            <img 
              src={iconSrc} 
              alt="" 
              className="menu-svg-icon" 
              data-icon={iconName}
            />
          </CustomTooltip>
        ) : (
          <img 
            src={iconSrc} 
            alt="" 
            className="menu-svg-icon"
            data-icon={iconName}
          />
        );
      }
    }
    
    return showTooltip ? (
      <CustomTooltip 
        value={t(item.name, { ns: ["menu"] })} 
        alwaysShow={true}
        isText={false}
      >
        <span className={`fas ${item.icon}`}></span>
      </CustomTooltip>
    ) : (
      <span className={`fas ${item.icon}`}></span>
    );
  };

  // Recursively check if any nested child menu item is active
  const hasActiveNestedItem = (items: NavItem[]): boolean => {
    return items.some(item => {
      const isActive = generateLink(item.url || "") === currentPath;
      if (isActive) return true;
      if (item.subItems) return hasActiveNestedItem(item.subItems);
      return false;
    });
  };

  // Recursively render menu items at any nesting level
  const renderMenuItems = (items: NavItem[], level: number = 0): JSX.Element[] => {
    return items.map((item: NavItem) => {
      const hasActiveSubItem = item.subItems ? hasActiveNestedItem(item.subItems) : false;
      // Check if menu is in openMenuIds array for proper expand/collapse state
      const subMenuOpen = nativeUser?.openMenuIds?.includes(item?.id) || false;
      const isActive = currentPath === generateLink(item.url || "");

      // Render as SubMenu if item has children
      if (item.subItems && item.subItems.length > 0) {
        return (
          <SubMenu
            key={item.id}
            icon={renderIcon(item)}
            label={t(item.name, { ns: ["menu"] })}
            onClick={() => {
                        handleMenuToggle(item.id);
            }}
            open={subMenuOpen}
            className={`${hasActiveSubItem ? "selected" : ""} level-${level}`}
            data-testid="ps-menu-button-test-id"
          >
            {renderMenuItems(item.subItems, level + 1)}
          </SubMenu>
        );
      } 
      // Render as MenuItem if no children 
      else {
        return (
          <MenuItem
            key={item.id}
            icon={renderIcon(item)}
            onClick={() => handleSubMenuItemClick(item)}
            data-testid="ps-submenu-content-test-id"
            className={`${
              selectedSubMenuItem === item || isActive
                ? "submenu-selected"
                : "submenu-item-left"
            } level-${level}`}
            component={
              item.url ? (
                <Link to={generateLink(item.url)} />
              ) : (
                <span>{t(item.name, { ns: ["menu"] })}</span>
              )
            }
          >
            <span>{t(item.name, { ns: ["menu"] })}</span>
          </MenuItem>
        );
      }
    });
  };

  return (
    <Menu className={`${open ? "menu-list-open" : "menu-list-collapsed"}`}>
      {renderMenuItems(menuItems, 0)}
    </Menu>
  );
};

export default MenuList;
