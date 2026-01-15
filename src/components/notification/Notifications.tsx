import React, { useState } from "react";
import {
  Badge,
  IconButton,
  Typography,
  Box,
  ListItemText,
  ListItemButton,
  useMediaQuery,
  useTheme,
  Drawer,
} from "@mui/material";

import NotificationImportantIcon from "@mui/icons-material/NotificationImportant";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import { GlobalWidgets, palette } from "../../theme/palette";
import NotificationHandler from "./handler/NotificationHandler";
import { Notification } from "./model/constants";
import HeaderHandler from "../header/handlers/HeaderHandler";
import { t } from "i18next";
import CustomTooltip from "../../components/Tooltip/portalTooltip";

const NotificationsPopover: React.FC = () => {
  const {
    anchorEl,
    notifications,
    markNotifications,
    handleOpen,
    handleClose,
    handleMarkAllAsRead,
    handleMarkSingleNotificationRead,
    pendingMarkRead,
    notificationCount,
  } = NotificationHandler();
   const{ENV } = HeaderHandler();

  const colors = palette();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [showAll, setShowAll] = useState(false);
  
  const displayedNotifications = showAll
    ? notifications
    : notifications.slice(0, 5);

  return (
  <>
    <CustomTooltip 
      value={t("Notifications", { ns: ["common"] })}
      isText={false} 
      alwaysShow
      disabled={Boolean(anchorEl)}
    >
      <IconButton
        color={anchorEl ? "primary" : "default"}
        onClick={handleOpen}
        sx={{
          p: 0,
          // marginBottom: 1,
          color: ENV === "Prod" ? colors.grey[500] : "#ffffff",
          display:
            import.meta.env.VITE_APP_NAME === "Global" ||
            import.meta.env.VITE_APP_NAME === "ClientPortal"
              ? "none"
              : "block",
        }}
      >
        <Badge
          badgeContent={notificationCount && notificationCount}
          color="error"
        >
          <NotificationImportantIcon />
        </Badge>
      </IconButton>
    </CustomTooltip>
      <Drawer
        anchor="right"
        open={Boolean(anchorEl)}
        onClose={handleClose}
        sx={{
          zIndex: 1300,
          "& .MuiDrawer-paper": {
            width: isMobile ? "100%" : "25%",
            maxWidth: isMobile ? "100%" : "600px",
            minWidth: isMobile ? "100%" : "450px",
            backgroundColor: "white",
            borderTopLeftRadius: isMobile ? 0 : "20px",
            borderBottomLeftRadius: isMobile ? 0 : "20px",
            boxShadow: "-4px 0px 12px rgba(0, 0, 0, 0.15)",
            overflow: "hidden",
            top: "64px",
            height: "calc(100vh - 64px - 28px)",
            maxHeight: "calc(100vh - 64px - 28px)",
          },
        }}
        ModalProps={{
          container: document.body,
          disableScrollLock: true,
        }}
      >
        <Box sx={{ 
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}>
          <Box sx={{ 
            display: "flex", 
            alignItems: "center", 
            py: 2, 
            px: isMobile ? 2 : 2.5,
            borderBottom: "1px solid rgba(0,0,0,0.12)",
            gap: 1,
            backgroundColor: GlobalWidgets.WhiteSmoke,
          }}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ 
                fontSize: isMobile ? "1.25rem" : "1.5rem",
                fontWeight: 600,
              }}>
                {t("Notifications", { ns: ["common"] })}
              </Typography>
              <Typography variant="body2" sx={{ 
                color: "text.secondary",
                fontSize: isMobile ? "0.9rem" : "inherit",
                mt: 0.5,
              }}>
                {t("You have ", {ns:["common"]})} 
                {notificationCount && notificationCount} {t("unread ", { ns: ["common"] })}
                {notificationCount > 1 
                  ? t("notifications", { ns: ["common"] }) 
                  : t("notification", { ns: ["common"] })
                }
              </Typography>
            </Box>

            <IconButton
              onClick={handleClose}
              sx={{
                width: 40,
                height: 40,
                color: "text.secondary",
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
          {markNotifications && markNotifications.length > 0 && (
            <Box sx={{ 
              px: isMobile ? 2 : 2.5,
              pt: 2,
              pb: 1,
              display: "flex",
              justifyContent: "flex-end",
            }}>
              <Typography
                onClick={handleMarkAllAsRead}
                sx={{
                  color: colors.orange.main,
                  fontSize: isMobile ? "0.875rem" : "0.95rem",
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  "&:hover": {
                    textDecoration: "underline",
                    color: "#B33300",
                  },
                }}
              >
                <DoneAllIcon sx={{ fontSize: "1.1rem" }} />
                {t("Mark all as read", { ns: ["common"] })}
              </Typography>
            </Box>
          )}

          <Box sx={{ 
            flexGrow: 1,
            overflowY: "auto", 
            px: isMobile ? 1 : 1.5,
            py: 1,
          }}>
            {displayedNotifications.map((notification: Notification) => (
              <ListItemButton
                key={notification.id}
                sx={{
                  py: 1.5,
                  px: isMobile ? 1.5 : 2,
                  mb: 1,
                  display: "flex",
                  alignItems: "flex-start",
                  bgcolor: notification.isNotificationRead
                    ? "action.selected"
                    : "#f5f5f5",
                  borderRadius: 2,
                  "&:hover": {
                    bgcolor: "#e0e0e0",
                  },
                  opacity: pendingMarkRead.has(notification.id) ? 0.6 : 1,
                  transition: "opacity 0.2s ease, background-color 0.2s ease",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <ListItemText
                  sx={{ flex: 1, mb: 0, width: "100%" }}
                  primary={
                    <Typography 
                      variant="subtitle2" 
                      sx={{ 
                        fontSize: isMobile ? "1.2rem" : "1.2rem",
                        lineHeight: 1.4,
                        fontWeight: 600,
                      }}
                    >
                      {notification.title}
                    </Typography>
                  }
                  secondary={
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ 
                        fontSize: isMobile ? "0.95rem" : "0.95rem",
                        lineHeight: 1.4,
                        mt: 0.5,
                      }}
                    >
                      {notification.body}
                    </Typography>
                  }
                />

                <Box sx={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: 1,
                  justifyContent: "space-between",
                  width: "100%",
                }}>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      color: "text.disabled",
                      fontSize: isMobile ? "0.7rem" : "0.85rem",
                    }}
                  >
                    {notification.createDate}
                  </Typography>

                  {!notification.isNotificationRead && (
                    <CustomTooltip value= {t("Mark as read", { ns: ["common"] })} alwaysShow isText={false}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkSingleNotificationRead(notification.id);
                        }}
                        disabled={pendingMarkRead.has(notification.id)}
                        sx={{
                          backgroundColor: colors.orange.main,
                          color: "white",
                          borderRadius: "50%",
                          width: 28,
                          height: 28,
                          "&:hover": {
                            backgroundColor: "#B33300",
                          },
                          opacity: pendingMarkRead.has(notification.id)
                            ? 0.5
                            : 1,
                        }}
                      >
                        <CheckIcon 
                          fontSize="small" 
                          sx={{ fontSize: "1rem" }}
                        />
                      </IconButton>
                    </CustomTooltip>
                  )}
                </Box>
              </ListItemButton>
            ))}
          </Box>

        {notifications.length > 5 && (
          <Box
            sx={{
              p: isMobile ? 1.5 : 2,
              textAlign: "center",
              borderTop: "1px solid rgba(0,0,0,0.12)",
            }}
          >
            <Typography
              variant="body2"
              color="primary"
              onClick={() => setShowAll(!showAll)}
              sx={{
                cursor: "pointer",
                fontSize: isMobile ? "0.875rem" : "1rem",
                fontWeight: 500,
                "&:hover": { textDecoration: "underline" },
              }}
            >
              {showAll
                ? "Show Less"
                : `Show More (${notifications.length - 5} more)`}
            </Typography>
          </Box>
        )}
      </Box>
    </Drawer>
    </>
  );
};

export default NotificationsPopover;
