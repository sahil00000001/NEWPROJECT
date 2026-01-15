// components/ProtectedRoute.tsx
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store/Store';
import { useMemo } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  menuPath: string;
}

interface SubMenuItem {
  id: number;
  name: string;
  icon: string;
  url: string;
  subItems?: SubMenuItem[] | null;
}

interface MenuItem {
  id: number;
  name: string;
  icon: string;
  url: string;
  subItems?: SubMenuItem[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  menuPath 
}) => {
  const location = useLocation();
  const menuItems = useSelector((state: RootState) => state.appState?.menuItems || []) as MenuItem[];
  const token = localStorage.getItem('token'); // Check if user is authenticated

  const hasAccess = useMemo(() => {
    // If no token, definitely no access
    if (!token) return false;
    
    // If token exists but menuItems not loaded yet, allow access temporarily
    // The menu will be loaded by AppHandlers and if access is truly denied,
    // it will redirect after menu loads
    if (menuItems.length === 0) return true;

    const normalizedPath = menuPath.startsWith('/') ? menuPath.substring(1) : menuPath;

    const checkSubItems = (items: SubMenuItem[] | undefined): boolean => {
      if (!items) return false;
      
      return items.some((item) => {
        if (item.url === normalizedPath) return true;
        if (item.subItems) {
          return checkSubItems(item.subItems);
        }
        return false;
      });
    };

    return menuItems.some((menuItem) => {
      if (menuItem.url === normalizedPath) return true;
      return checkSubItems(menuItem.subItems);
    });
  }, [menuItems, menuPath, token]);

  if (!hasAccess) {
    const siteId = location.pathname.split('/')[1];
    return <Navigate to={`/${siteId}/unauthorized`} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;