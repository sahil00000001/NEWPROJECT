import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import AssetAuditLogsHandler from "./handlers/AssetAuditLogsHandler";
import { Box, Card, Container, Typography } from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { useAssetAuditLogsStyles } from "./AssetAuditLogsStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AssetAuditLogs: React.FC = () => {
  const { t } = useTranslation(["assetAuditLogs", "common"]);
  const colors = palette();
  const classes = useAssetAuditLogsStyles();
  const navigate = useNavigate();

  const {
    auditLogsTableInfo,
    totalCount,
    paginationOptions,
    sorting,
    breadcrumbs,
    hasAuditLogsPermission,
    selectedColumn,
    handleTableChanges,
  } = AssetAuditLogsHandler({});

  useEffect(() => {
    if (hasAuditLogsPermission.View === false) {
      navigate("/unauthorized");
    }
  }, [hasAuditLogsPermission.View, navigate]);

  const tableData = React.useMemo(() => {
    return auditLogsTableInfo?.data?.map((row: any, index: number) => ({
      ...row,
      id: row.id || index,
    }));
  }, [auditLogsTableInfo.data]);

  const tableColumns = React.useMemo(() => {
    return auditLogsTableInfo.columns;
  }, [auditLogsTableInfo.columns]);

  if (hasAuditLogsPermission.View === false) {
    return null;
  }

  return (
    <Container
      component="div"
      sx={{
        backgroundColor: "#f5f5f5",
        height: "100%",
        minWidth: "100%",
        paddingTop: "15px",
      }}
    >
      <div style={{ height: "100%" }} className="site-container" onClick={(e) => e.stopPropagation()}>
        <div className="inner-container">
          <Typography className="title" sx={{ color: colors.common.main }}>
            {t("assetAuditLogs", { ns: ["assetAuditLogs"] })}
          </Typography>
        </div>
        <CustomSeparator data={breadcrumbs} />
        <Card className={classes.tableContainer}>
          <Box component="div">
            <CustomTable
              tableInfo={{
                ...auditLogsTableInfo,
                data: tableData,
                columns: tableColumns,
                totalCount: totalCount,
                paginationOptions: paginationOptions,
                sortOptions: sorting,
                columnVisibilityModel: selectedColumn,
              }}
              handleTableChanges={handleTableChanges}
            />
          </Box>
        </Card>
      </div>
    </Container>
  );
};

export default AssetAuditLogs;