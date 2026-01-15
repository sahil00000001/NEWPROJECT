import {
  Drawer,
  ListItemIcon,
  ListItemText,
  MenuItem,
  styled,
  Typography,
} from "@mui/material";

import AboutHandler from "./handlers/AboutHandlers";

import React from "react";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { useTranslation } from "react-i18next";
import AppUpdateAnnouncement from "../../components/about";

const CustomDrawer = styled(Drawer)(() => ({
  flexShrink: 0,
  zIndex: 99999,
  "& .MuiDrawer-paper": {
    padding: "0px",
    width: "35%",
    minWidth: "400px",
    maxWidth: "500px",
    borderRadius: "8px",
    height: "calc(100vh - 28px) !important",
    maxHeight: "calc(100vh - 93px) !important",
    marginTop: "65px",
  },
}));

interface IAboutProps {
  selectedOpen?: any;
}

const About: React.FC<IAboutProps> = () => {
  const { data, selected, handleClickOpen, handleClickClose } = AboutHandler();
  const { t } = useTranslation("about");

  return (
    <>
      <MenuItem onClick={handleClickOpen}>
        <ListItemIcon>
          <InfoOutlinedIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>
          <Typography>{t("AboutNewRelease", { ns: "about" })}</Typography>
        </ListItemText>
      </MenuItem>
      <CustomDrawer
        anchor={"right"}
        open={selected}
        onClose={(_event, reason) => {
          if (reason === "backdropClick") {
            handleClickClose();
          }
        }}
      >
        <AppUpdateAnnouncement
          data={data}
          handleDrawerClose={handleClickClose}
        />
      </CustomDrawer>
    </>
  );
};

export default About;
 