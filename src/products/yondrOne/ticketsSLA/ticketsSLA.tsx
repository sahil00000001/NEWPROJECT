import { Box, Card, Container, Typography } from "@mui/material";

import useTicketsSLA from "./handlers/ticketsSLAHandler";
import { useMaintenanceTaskStyles } from "../maintenanceTask/MaintenanceTaskStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import GroupedGrid from "../../../pages/CustomDataGrid/GroupedGrid";
import { useTranslation } from "react-i18next";

const TicketsSLA: React.FC<any> = () => {
  const { t } = useTranslation(["AllTickets", "common"]);

  const { tableInfo, breadcrumbs } = useTicketsSLA();

  const classes = useMaintenanceTaskStyles();

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "8px",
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
              {t("ticketsSLA", { ns: ["AllTickets"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes?.tableContainer}>
            <Box component="div">
              <Typography></Typography>
              <GroupedGrid tableInfo={tableInfo} />
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};

export default TicketsSLA;
