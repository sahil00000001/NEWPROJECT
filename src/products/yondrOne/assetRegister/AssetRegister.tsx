import { Box, Card, Container, Typography } from "@mui/material";
import "../maintenanceTask/MaintenanceTask.scss";
import { useMaintenanceTaskStyles } from "../maintenanceTask/MaintenanceTaskStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import useAssetRegisterHandler from "./handler/AssetRegisterHandler";
import CollapsibleTable from "../../../components/table/components/CollapsibleTable/CollapsibleTable";
import TableContainer from "../../../components/table/components/CollapsibleTable/TableContainer";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const AssetRegister: React.FC<any> = () => {
  const { t } = useTranslation(["assetregister", "common"]);

  const { tableInfo, breadcrumbs, getChildAssetsList, hasAssetRegisterPermission } =
    useAssetRegisterHandler();
  const Navigate = useNavigate();
  if (!hasAssetRegisterPermission?.View) {
    Navigate("/unauthorized");
  }
  const classes = useMaintenanceTaskStyles();

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          className="maintenance-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="mt-Header">
              {t("assetRegister", {
                ns: ["assetregister"],
              })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card
            className={classes?.tableContainer}
            sx={{
              backgroundColor: "#f4f6f8",
            }}
          >
            <Box component="div">
              <TableContainer tableHeaderProps={tableInfo?.tableHeaderProps}>
                <CollapsibleTable
                  tableInfo={tableInfo}
                  handleRowExpand={getChildAssetsList}
                />
              </TableContainer>
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};

export default AssetRegister;
