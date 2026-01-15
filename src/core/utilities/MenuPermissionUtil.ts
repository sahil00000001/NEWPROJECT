// utils/menuPermissionFilter.ts

import { NavItem } from "../../components/navigation/modal/NavigationInterface";


interface PermissionMap {
  [key: string]: string;
}

const menuPermissionMap: PermissionMap = {
  // Support
  'support/contacts': 'RCON',
  'support/YondrOne-Support': 'RHELP',
  'support/glossaries': 'RGLOS',
  'support/help': 'RHELP',
  
  // Assets
  'assets': 'V_ASSETS',
  'assets/asset-register': 'V_ASSETREG',
  'assets/generator-run-log': 'V_GL',
  'assets/asset-groups': 'V_AG',
  'assets/refrigerant-log': 'V_RL',
  'assets/manufacturers': 'RMANF',
  'assets/ynms': 'V_YNMS',
  
  // Maintenance
  'maintenance/freeze-dates': 'RFRD',
  'maintenance/assettypes': 'V_AT',
  'maintenance/taskgroup': 'V_MC', 
  'maintenance/tasks': 'V_MT',
  'maintenance/fault-codes': 'RFC',
  'maintenance/vendors': 'V_VM',
  'Maintenance/Planner': 'V_PLNR',
  'maintenance/floorplans': 'V_FP',
  'Maintenance/PlanningTable': 'V_PLNR',
  
  // Tickets
  'tickets/alltickets': 'RAllTIC',
  'tickets/tickets-sla': 'RTSLA',
  'tickets/slas': 'RSLAS',
  'tickets/historical-tickets': 'RAllTIC',
  'tickets/newTicket': 'CTUR', 
  
  // Administration
  'administration/sites': 'RSITE',
  'administration/dashboards': 'V_DASHB',
  'administration/users': 'RUSER',
  'administration/roles': 'RROLE',
  'administration/user-audit-logs': 'V_UAL',
  'administration/asset-audit-logs': 'V_AAL',
  
  // Telemetry
  'telemetry/endpoints': 'REND',
  'telemetry/endpointrelations': 'V_EPR',
  
  // Reports
  'reports/faulty-sensor': 'RFS',
  'reports/environment-reports': 'V_ENVR',
  
  // Workflow
  'workflow': 'RWKFL',
};

export const filterMenuByPermissions = (
  menuItems: NavItem[],
  userPermissions: Set<string>
): NavItem[] => {
  const filterRecursive = (items: NavItem[]): NavItem[] => {
    const alwaysVisibleRoutes = [
      'tickets/newTicket',
      'my-dashboard',
    ];
    return items
      .map((item) => {        
        const filteredItem = { ...item };
        // Check if this route should always be visible
        if (filteredItem.url && alwaysVisibleRoutes.includes(filteredItem.url)) {
          if (filteredItem.subItems && filteredItem.subItems.length > 0) {
            filteredItem.subItems = filterRecursive(filteredItem.subItems);
          }
          return filteredItem;
        }

        if (filteredItem.subItems && filteredItem.subItems.length > 0) {
          const filteredSubItems = filterRecursive(filteredItem.subItems);
          
          if (filteredSubItems.length === 0) {
            if (filteredItem.url) {
              const requiredPermission = menuPermissionMap[filteredItem.url];
              return userPermissions.has(requiredPermission) ? filteredItem : null;
            }
            return null;
          }
          
          filteredItem.subItems = filteredSubItems;
          return filteredItem;
        } else {
          if (filteredItem.url) {
            const requiredPermission = menuPermissionMap[filteredItem.url];
            
            if (!requiredPermission) {
              console.warn(`No permission mapping for URL: ${filteredItem.url}`);
              return filteredItem; 
            }
            
            return userPermissions.has(requiredPermission) ? filteredItem : null;
          }
          
          return filteredItem;
        }
      })
      .filter((item): item is NavItem => item !== null);
  };

  return filterRecursive(menuItems);
};

export const extractPermissionsFromToken = (token: string): Set<string> => {
  try {
    const decodedToken: any = JSON.parse(
      atob(token.split('.')[1])
    );
    const nameidObject = JSON.parse(decodedToken?.nameid);
    return new Set(nameidObject.PermissionNames || []);
  } catch (error) {
    console.error('Error extracting permissions from token:', error);
    return new Set();
  }
};