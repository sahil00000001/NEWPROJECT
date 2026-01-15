import React from "react";
import { Box, Card, Container, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import "./UserAuditLogs.scss";
import "../../../index.css";
import UserAuditLogsHandler from "./handlers/UserAuditLogsHandler";
import CustomTable from "../../../components/table/CustomTable";
import { palette } from "../../../theme/palette";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import ErrorBoundary from "../../../components/utils/ErrorBoundary";
import { useNavigate } from "react-router-dom";

const UserAuditLogs: React.FC = () => {
  const { t } = useTranslation(["common", "usersAudit"]);
  const colors = palette();
  const Navigate = useNavigate();

  const {
    breadcrumbs,
    userAuditLogsTableInfo,
    totalCount,
   
    paginationOptions,
    sorting,
    hasUserAuditPermission,
    selectedColumn,
    handleTableChanges,
  } = UserAuditLogsHandler();

  if (!hasUserAuditPermission.View) {
    Navigate("/unauthorized");
  }

  const tableData = React.useMemo(() => {
    return userAuditLogsTableInfo?.data?.map((row: any) => ({
      ...row,
    }));
  }, [userAuditLogsTableInfo.data]);

  const tableColumns = React.useMemo(
    () => [...userAuditLogsTableInfo?.columns],
    [userAuditLogsTableInfo.columns]
  );

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          width: "100%",
          paddingTop: "15px",
        }}
      >
        <div style={{ height: "100%" }} className="site-container">
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("userAuditLogs", { ns: ["usersAudit"] })}
            </Typography>
          </div>

          <CustomSeparator data={breadcrumbs} />
          <Card className="table-container">
            <Box component="div">
              <ErrorBoundary>
                <CustomTable
                  tableInfo={{
                    ...userAuditLogsTableInfo,
                    columnVisibilityModel: selectedColumn,
                    data: tableData,
                    columns: tableColumns,
                    totalCount: totalCount,
                    paginationOptions: paginationOptions,
                    sortOptions: sorting,
                    export: false,
                    disableColumnMenu: true,
                    noDataMessage: t("noauditlogsfound", {
                      ns: ["usersAudit"],
                    }),
                  }}
                  handleTableChanges={handleTableChanges}
                />
              </ErrorBoundary>
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};

export default UserAuditLogs;