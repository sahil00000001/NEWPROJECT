import React from 'react';
import { Drawer, Box, SxProps, Theme } from '@mui/material';

interface FilterDrawerProps {
  // Required props
  open: boolean;
  onClose: (open: boolean) => void;
  children: React.ReactNode;

  // Optional customization props
  anchor?: 'left' | 'top' | 'right' | 'bottom';
  width?: string;
  minWidth?: string;
  maxWidth?: string;

  // Style overrides
  drawerSx?: SxProps<Theme>;
  containerSx?: SxProps<Theme>;

  // Behavior props
  disableBackdropClick?: boolean;
  zIndex?: number;
}

const FilterDrawer: React.FC<FilterDrawerProps> = ({
  open,
  onClose,
  children,
  anchor = 'right',
  width = '25%',
  minWidth = '450px',
  maxWidth = '600px',
  drawerSx,
  containerSx,
  disableBackdropClick = true,
  zIndex = 1300,
}) => {
  const handleClose = (_event: any, reason: string) => {
    if (disableBackdropClick && reason === "backdropClick") {
      return;
    }
    onClose(false);
  };

  // Base styles that work with your existing implementation
  const defaultDrawerSx: SxProps<Theme> = {
    zIndex: zIndex,
    "& .MuiDrawer-paper": {
      width: width,
      minWidth: minWidth,
      maxWidth: maxWidth,
      backgroundColor: "white",
      borderTopLeftRadius: anchor === 'right' ? "20px" : 0,
      borderBottomLeftRadius: anchor === 'right' ? "20px" : 0,
      borderTopRightRadius: anchor === 'left' ? "20px" : 0,
      borderBottomRightRadius: anchor === 'left' ? "20px" : 0,
      boxShadow: anchor === 'right'
        ? "-4px 0px 12px rgba(0, 0, 0, 0.15)"
        : "4px 0px 12px rgba(0, 0, 0, 0.15)",
      overflow: "hidden",
      height: "calc(100vh - 95px) !important", // 60px top + 30px bottom
      maxHeight: "calc(100vh - 95px) !important",
      top: "65px !important", // Add 65px top spacing
      "@media(max-width:1200px)": { 
        width: "45%", 
        minWidth: "400px" 
      },
      "@media(max-width:768px)": { 
        width: "85%", 
        minWidth: "320px" 
      },
      "@media(max-width:600px)": {
        width: "100%",
        minWidth: "100%",
        borderRadius: 0,
      },
    },
    // Merge custom styles if provided
    ...(drawerSx || {}),
  };

  const defaultContainerSx: SxProps<Theme> = {
    height: "100%",
    overflowY: "auto",
    overflowX: "visible",
    // Merge custom styles if provided
    ...(containerSx || {}),
  };

  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={handleClose}
      variant="temporary"
      sx={defaultDrawerSx}
      ModalProps={{
        container: document.body,
        disableScrollLock: true,
      }}
    >
      <Box sx={defaultContainerSx}>
        {children}
      </Box>
    </Drawer>
  );
};

export default FilterDrawer;