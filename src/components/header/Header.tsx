import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import MenuIcon from "@mui/icons-material/Menu";
import HeaderHandler from "./handlers/HeaderHandler";
import { ICONS } from "../../assets/Icons";
import "./Header.scss";
import { environmentColors, palette } from "../../theme/palette";
import Searchbar from "../searchbar/Searchbar";
import { MenuItem, Select, Stack } from "@mui/material";
import CustomTooltip from "../Tooltip/portalTooltip";
import NavigationHandler from "../navigation/handler/NavigationHandler";
import ProfilePopover from "./components/profile/profile";
import { Link, useLocation } from "react-router-dom";
import { resetSubMenuId } from "../../app/redux/AppRedux";
import { useDispatch, useSelector } from "react-redux";
import NotificationsPopover from "../notification/Notifications";
import { useThemeContext } from "../../theme/ThemeProvider";
import { HeaderProps } from "./modal/HeaderInterface";
import { EnvironmentType } from "./modal/HeaderInterface";
import { useTranslation } from "react-i18next";


const DEFAULT_COUNTRY_CODE = "xx";

const COUNTRY_MAP: Record<string, string> = {
  "UK": "gb-eng",
  "United Kingdom": "gb-eng",
  "GB": "gb-eng",
  "USA": "us",
  "United States": "us",
  "United States of America": "us",
  "US": "us",
  "Netherlands": "nl",
  "Netherland": "nl",
  "NL": "nl",
  "Germany": "de",
  "DE": "de",
  "Malaysia": "my",
  "MY": "my",
  "Canada": "ca",
  "CA": "ca",
  "Ber": "de",
};

const INVALID_CODES = new Set(["xx", "unknown", "n/a", "null"]);

const SITE_NAME_PATTERNS: Array<{ patterns: string[]; code: string }> = [
  { patterns: ["LON", "UK"], code: "gb-eng" },
  { patterns: ["ND", "NL"], code: "nl" },
  { patterns: ["FRA", "DE", "BER"], code: "de" },
  { patterns: ["NOV", "US", "USA"], code: "us" },
  { patterns: ["JHB", "MY"], code: "my" },
  { patterns: ["TOR", "CA"], code: "ca" },
];

const normalizeCountryCode = (value: string | null | undefined): string | null => {
  if (!value) return null;
  
  const normalized = value.trim().toUpperCase();
  
  if (INVALID_CODES.has(normalized)) {
    return null;
  }
  
  if (normalized.length === 2 && /^[A-Z]{2}$/.test(normalized)) {
    return normalized.toLowerCase();
  }
  
  return COUNTRY_MAP[normalized] || null;
};

const inferCountryFromSiteName = (siteName: string | null | undefined): string | null => {
  if (!siteName) return null;
  
  const upperName = siteName.toUpperCase();
  
  for (const { patterns, code } of SITE_NAME_PATTERNS) {
    if (patterns.some(pattern => upperName.startsWith(pattern) || upperName.includes(pattern))) {
      return code;
    }
  }
  
  return null;
};

const getCountryCode = (site: any): string => {
  if (!site) return DEFAULT_COUNTRY_CODE;
  
  const codeFromCountryCode = normalizeCountryCode(site.countryCode);
  if (codeFromCountryCode) return codeFromCountryCode;
  
  const codeFromCountry = normalizeCountryCode(site.country);
  if (codeFromCountry) return codeFromCountry;
  
  const codeFromName = inferCountryFromSiteName(site.name);
  if (codeFromName) return codeFromName;
  
  return DEFAULT_COUNTRY_CODE;
};

interface FlagIconProps {
  site: any;
  size?: { width?: string | number; height?: string | number };
  sx?: any;
}

const FlagIcon: React.FC<FlagIconProps> = ({ site, size = { width: "20px", height: "15px" }, sx = {} }) => {
  const countryCode = getCountryCode(site);
  
  return (
    <Box
      component="span"
      className={`fi fi-${countryCode}`}
      sx={{
        width: size.width || "20px",
        height: size.height || "15px",
        flexShrink: 0,
        margin: 0,
        padding: 0,
        display: "block",
        alignSelf: "center",
        backgroundSize: "cover",
        backgroundPosition: "center",
        borderRadius: "2px",
        ...sx,
      }}
    />
  );
};

export default function Header({ handleDrawerOpen }: HeaderProps) {
  const {
    open,
    selectedSite,
    allSites,
    isAdministration,
    isManageDashboard,
    handleSiteChange,
    isWorkflowManagement,
    ENV,
  } = HeaderHandler();

  const { AppBar } = NavigationHandler();
  const colors = palette();
  const dispatch = useDispatch();
  const defaultSiteName = useSelector((store: any) => store.appState);
  const { mode } = useThemeContext();
  const currentTheme = colors.header[mode] || colors.header.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const ISGlobal = import.meta.env.VITE_APP_NAME === "Global";
  const location = useLocation();
  const { t } = useTranslation(["common"]);
  const path = location.pathname.toLowerCase();
  const isHomepage = path.includes("home");
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: currentTheme.background,
          boxShadow: "none",
          color: currentTheme.text,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
        open={open}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "249px",
            minHeight: "64px",
            px: 2,
            "@media (max-width: 768px)": {
              justifyContent: "flex-start",
              width: "auto",
              px: 1,
            },
          }}
        >
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            className="menu-button"
            sx={{
              mr: 2,
              p: 0,
              color: currentTheme.buttonColor,
              "&:focus, &:hover": {
                outline: "none",
                backgroundColor: "transparent",
                background: "none",
              },
              "@media (max-width: 768px)": {
                mr: 1,
                ml: 0.5,
              },
            }}
            onClick={handleDrawerOpen}
          >
            <MenuIcon
              sx={{
                color: currentTheme.icon,
              }}
            />
          </IconButton>
          <Typography
            variant="h6"
            component={"span"}
            sx={{ paddingRight: "3%", display: "flex", alignItems: "center" }}
            onClick={() => dispatch(resetSubMenuId())}
          >
            <Link
              to={
                import.meta.env.VITE_APP_NAME === "YondrOne"
                  ? `${
                      defaultSiteName.defaultSite && defaultSiteName.defaultSite
                    }/home`
                  : "/home"
              }
              style={{ textDecoration: "none" }}
            >
              <img
                src={ISGlobal ? ICONS.GS_Logo : ICONS.LOGO}
                alt="Logo"
                className="logo-img"
                style={{
                  width: "8rem",
                  cursor: "pointer",
                  filter:
                    mode === "light" || mode === "GS"
                      ? "brightness(0) invert(1)"
                      : "none",
                }}
              />
            </Link>
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flex: 1,
            background: ISGlobal
              ? ""
              : environmentColors[ENV as EnvironmentType],
            maxHeight: "64px",
            justifyContent: "flex-end",
          }}
        >
          <Box
            className="mobile-header-actions"
            sx={{
              display: {
                xs: "flex",
                sm: "none",
              },
              flexDirection: "row",
              alignItems: "center",
              gap: 2,
              justifyContent: "flex-end",
            }}
          >
            <Box>
              <NotificationsPopover />
            </Box>
            <ProfilePopover />
          </Box>
          <Box
            sx={{
              display: {
                xs: "none",
                sm: "flex",
              },
              alignItems: "center",
              width: "100%",
            }}
          >
            <Searchbar siteId={selectedSite?.id} />
            <Box sx={{ flexGrow: 1 }} />
            <CustomTooltip
              value={isHomepage ? "" : t("SiteChangesMessage", { ns: ["common"] })}
              alwaysShow={!isHomepage}
              isText={false}
            >
              <span>
                <Select
                  value={selectedSite}
                  onChange={handleSiteChange}
                  disabled={!isHomepage}
                  renderValue={(value: any) => {
                    if (!value) return null;
                    return (
                      <Box 
                        sx={{ 
                          display: "flex", 
                          alignItems: "center", 
                          gap: 0.75,
                          overflow: "hidden",
                          width: "100%",
                          height: "35px",
                          lineHeight: "35px",
                          paddingRight: "14px",
                          marginRight: "11px",
                          marginLeft: "11px",
                        }}
                      >
                        <FlagIcon site={value} />
                        <Box
                          component="span"
                          sx={{ 
                            overflow: "hidden", 
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            flex: 1,
                            display: "block",
                            lineHeight: "35px",
                          }}
                        >
                          {value?.name || ""}
                        </Box>
                      </Box>
                    );
                  }}
                  sx={{
                    height: 35,
                    display: isWorkflowManagement
                      ? "none"
                      : isAdministration
                      ? isManageDashboard
                        ? "block"
                        : "none"
                      : "block",
                    minWidth: 120,
                    width: "auto",
                    fontSize: 13,
                    backgroundColor: "white",
                    color: "black",
                    marginRight: 2,
                    fontWeight: "bold",
                    "& .MuiOutlinedInput-root": {
                      height: "35px !important",
                      display: "flex",
                      alignItems: "center",
                      padding: 0,
                    },
                    "& .MuiOutlinedInput-input": {
                      padding: "0 32px 0 32px !important",
                      height: "35px !important",
                      display: "flex",
                      alignItems: "center",
                      boxSizing: "border-box",
                      lineHeight: "35px",
                    },
                    "& .MuiSelect-select": {
                      padding: "0 !important",
                      height: "35px !important",
                      display: "flex",
                      alignItems: "center",
                      boxSizing: "border-box",
                      lineHeight: "35px",
                    },
                    "& .MuiSelect-icon": {
                      color: isHomepage ? buttonTheme.background : "grey",
                      right: "8px",
                      top: "50%",
                      transform: "translateY(-50%)",
                    },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        "& .MuiMenuItem-root": {
                          fontSize: 13,
                        },
                        "& .Mui-selected": {
                          backgroundColor: "transparent",
                          color: buttonTheme.background,
                        },
                        "& .Mui-selected: hover": {
                          backgroundColor: "rgba(0, 0, 0, 0.04)",
                        },
                      },
                    },
                    anchorOrigin: {
                      vertical: "bottom",
                      horizontal: "right",
                    },
                    transformOrigin: {
                      vertical: "top",
                      horizontal: "right",
                    },
                  }}
                >
                  {[...new Set(allSites as any[])].map((option: any) => (
                    <MenuItem
                      key={option?.id}
                      value={option}
                      {...{ purpose: "siteChange" }}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.75,
                        minHeight: "36px",
                        padding: "8px 16px",
                      }}
                    >
                      <FlagIcon 
                        site={option} 
                        sx={{ marginTop: "0px", marginBottom: "0px" }}
                      />
                      <Box
                        component="span"
                        sx={{ 
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          height: "20px",
                          lineHeight: "20px",
                        }}
                      >
                        {option?.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </span>
            </CustomTooltip>
            <Stack
              sx={{ marginRight: "20px" }}
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <Box sx={{ marginBottom: "0px" }}>
                <NotificationsPopover />
              </Box>
              <ProfilePopover />
            </Stack>
          </Box>
        </Box>
      </AppBar>
    </Box>
  );
}
