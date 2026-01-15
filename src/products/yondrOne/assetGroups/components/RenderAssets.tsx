import React from "react";
import { Typography, styled, Drawer, Box } from "@mui/material";
import { CellRendererProps } from "../model/FormInterface";
import RenderAssetsHandler from "../handlers/RenderAssetsHandler";
import { useAssetGroupsStyles } from "../AssetGroupsStyles";
import { useTranslation } from "react-i18next";
import AssetsSidebar from "./AssetsSidebar";
import { ASSET_GROUP } from "../constants/FormConstants";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const RenderAssets: React.FC<CellRendererProps> = ({
  assetTypeId,
  name = ASSET_GROUP,
  value = [],
}) => {
  const assetValues = Array.isArray(value) ? value : [];

  const { open, handleClickOpen, handleClose } = RenderAssetsHandler({
    value: assetValues,
    assetTypeId,
    name,
  });

  const classes = useAssetGroupsStyles();
  const { t } = useTranslation(["assetGroups", "common"]);
  const CustomDrawer = styled(Drawer)(() => ({
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "25%",
      minWidth: "450px",
      height: "calc(100vh - 95px) !important", 
      maxHeight: "calc(100vh - 95px) !important",
      top: "65px !important", 
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
        <CustomTooltip value={assetValues.join(", ")}>
          <Typography
            sx={{
              flexShrink: 1,
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflow: "hidden",
              minWidth: 0,
            }}
          >
            {assetValues.join(", ")}
          </Typography>
          </CustomTooltip>
        <Typography
          sx={{
            flexShrink: 0,
            marginLeft: "4px",
          }}
          className={classes.seeMoreText}
          onClick={handleClickOpen}
          >
          {t("viewAll", { ns: ["assetGroups"] }) +
            " (" +
            (assetValues.length > 100 ? "100+" : assetValues.length) +
            ")"}
        </Typography>
      </Box>
      <CustomDrawer
        anchor={"right"}
        open={open}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            handleClose;
          }
        }}
      >
        <AssetsSidebar
          handleClose={handleClose}
          assetGroupName={name}
          assetTypeId={assetTypeId}
        />
      </CustomDrawer>
    </>
  );
};

export default RenderAssets;
