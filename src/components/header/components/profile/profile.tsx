import { useThemeContext } from "../../../../theme/ThemeProvider";
import {
  IconButton,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  Avatar,
} from "@mui/material";
import HeaderHandler from "../../handlers/HeaderHandler";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import { palette } from "../../../../theme/palette";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import GTranslateOutlinedIcon from "@mui/icons-material/GTranslateOutlined";
import KeyboardArrowUpOutlinedIcon from "@mui/icons-material/KeyboardArrowUpOutlined";
import KeyboardArrowDownOutlinedIcon from "@mui/icons-material/KeyboardArrowDownOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useTranslation } from "react-i18next";
import About from "../../../../pages/about/About";
import EditProfile from "./EditProfile";
import "../../Header.scss";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { GLOBAL } from "../../../../app/constants/AppConstants";
import { useState } from "react";
import CustomTooltip from "../../../Tooltip/portalTooltip";

const ProfilePopover = () => {
  const {
    logout,
    handleMenu,
    anchorEl,
    handleLanguageChange,
    selectedLanguage,
    open,
    handleLanguageToggle,
    languageData,
    handleClose,
    userName,
    userEmail,
    handleNativeLogout,
    handleManageDashboard,
  } = HeaderHandler();
  
  const { mode } = useThemeContext();
  const colors = palette();
  const UserName = useSelector((store: any) => store.appState.userName);
  const userProfilePicture = useSelector((store: RootState) => store.appState.userProfilePicture);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  
  // Type-safe theme access
  const currentTheme =
    colors.header[mode as keyof typeof colors.header] || colors.header.default;
  const popoverTheme =
    colors.PROFILE_POPOVER[mode] || colors.PROFILE_POPOVER.default;

  const { t } = useTranslation(["home", "common"]);
  const LOGIN_TYPE = useSelector(
    (store: RootState) => store.appState.nativeLogin
  );
  const defaultAppName = useSelector(
    (store: RootState) => store.appState.appName
  );

  const handleEditProfileClick = async (event: React.MouseEvent<HTMLElement>) => {
    handleClose(event);
    setEditProfileOpen(true);
  };

  const handleEditProfileClose = () => {
    setEditProfileOpen(false);
  };

  const getUserInitials = () => {
    const name = UserName || userName || '';
    const initials = name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
    return initials || 'U';
  };

  return (
    <>    <CustomTooltip value={t("Profile", { ns: ["common"] })} alwaysShow={true} isText={false}>
      <IconButton
        size="large"
        aria-label="account of current user"
        aria-controls="menu-appbar"
        aria-haspopup="true"
        onClick={handleMenu}
        className="profile"
        sx={{
          p: 0,
          color: currentTheme.text,
          "&:focus, &:hover": {
            outline: "none",
            backgroundColor: "transparent",
            background: "none",
          },
        }}
      >
        {userProfilePicture ? (
          <Avatar
            src={userProfilePicture}
            alt="Profile"
            sx={{ 
              width: 32, 
              height: 32,
              border: `1px solid ${currentTheme.text}`,
              objectFit: 'cover',
            }}
          >
            {getUserInitials()}
          </Avatar>
        ) : (
          <AccountCircleIcon
            sx={{
              color: currentTheme.text,
            }}
          />
        )}
      </IconButton>
      </CustomTooltip>
      <Menu
        id="menu-appbar"
        anchorEl={anchorEl}
        sx={{
          zIndex: "99999",
          top: 45,
          "@media (max-width: 600px)": {
            top: 33,
          },
          "& .MuiMenu-list": {
            maxHeight: "350px",
            overflowY: "auto",
          },
          "& .MuiPaper-root": {
            border: `1px solid ${popoverTheme.background}`,
            borderRadius: "8px",
          },
          "& .MuiMenuItem-root:hover": {
            backgroundColor: `${popoverTheme.hoverBg}`,
          },
          "& .MuiListItemIcon-root": {
            color: popoverTheme.background,
          },
        }}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        keepMounted
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        disableScrollLock={true}
      >
        <MenuItem onClick={handleEditProfileClick}>
          <ListItemIcon className="profile-icon">
            {userProfilePicture ? (
              <Avatar
                src={userProfilePicture}
                alt="Profile"
                sx={{ width: 40, height: 40 }}
              >
                {getUserInitials()}
              </Avatar>
            ) : (
              <AccountCircleIcon fontSize="large" />
            )}
          </ListItemIcon>
          <ListItemText>
            {UserName || userName}{" "}
            <br></br>
            <span style={{ color: colors.grey[500] }}>
              {" "}
              {userEmail && userEmail}
            </span>
          </ListItemText>
        </MenuItem>     
        <MenuItem onClick={handleLanguageToggle}>
          <ListItemIcon>
            <GTranslateOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {t("change language", { ns: ["common", "home"] })}
          </ListItemText>
          <Typography component={"span"} variant="body2" color="text.secondary">
            {open ? (
              <KeyboardArrowUpOutlinedIcon />
            ) : (
              <KeyboardArrowDownOutlinedIcon />
            )}
          </Typography>
        </MenuItem>
        <Collapse in={open} timeout="auto" unmountOnExit>
          {languageData.map((language) => (
            <MenuItem
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              sx={{
                backgroundColor:
                  selectedLanguage === language.code
                    ? popoverTheme.selectedBg
                    : "transparent",
                color:
                  selectedLanguage === language.code
                    ? popoverTheme.selectedText
                    : colors.grey[600],
                "&:hover": {
                  backgroundColor:
                    selectedLanguage === language.code
                      ? popoverTheme.selectedHoverBg
                      : popoverTheme.hoverBg,
                  color:
                    selectedLanguage === language.code
                      ? popoverTheme.selectedText
                      : colors.grey[600],
                },
              }}
            >
              <ListItemText>{language.name}</ListItemText>
            </MenuItem>
          ))}
        </Collapse>
        {defaultAppName !== GLOBAL &&
          import.meta.env.VITE_APP_NAME !== "ClientPortal" && (
            <>
              <MenuItem
                onClick={handleManageDashboard}
                {...{ purpose: "redirection" }}
              >
                <ListItemIcon>
                  {<DashboardCustomizeOutlinedIcon fontSize="small" />}
                </ListItemIcon>
                <ListItemText>
                  {t("myDashboard", { ns: ["common"] })}
                </ListItemText>
              </MenuItem>
            </>
          )}
        <About />
        <MenuItem
          onClick={LOGIN_TYPE ? handleNativeLogout : logout}
          {...{ purpose: "redirection" }}
        >
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{t("logout", { ns: ["common", "home"] })}</ListItemText>
        </MenuItem>
      </Menu>

      <EditProfile
        open={editProfileOpen}
        onClose={handleEditProfileClose}
        userEmail={userEmail}
      />
    </>
  );
};

export default ProfilePopover;