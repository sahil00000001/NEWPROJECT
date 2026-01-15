import { palette } from "../../../theme/palette";
import AuditLogsHandler from "./handlers/Auditshandler";
import { Box, Card, Container, Typography } from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { useAuditLogsStyles } from "./AuditStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuditLogs: React.FC = () => {
  const colors = palette();
  const classes = useAuditLogsStyles();
  const navigate = useNavigate();

  const {
    auditLogsTableInfo,
    breadcrumbs,
    breadcrumbLabel,
    totalCount,
    paginationOptions,
    sorting,
    selectedColumn,
    hasAuditLogsPermission,
    handleTableChanges,
  } = AuditLogsHandler();

  useEffect(() => {
    if (hasAuditLogsPermission.View === false) {
      navigate("/unauthorized");
    }
  }, [hasAuditLogsPermission.View, navigate]);

  const tableData = React.useMemo(() => {
    return auditLogsTableInfo?.data?.map((row: any, index: number) => ({
      ...row,
      id: row.id || row.AuditId || row.auditId || index,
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
            {breadcrumbLabel}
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

export default AuditLogs;