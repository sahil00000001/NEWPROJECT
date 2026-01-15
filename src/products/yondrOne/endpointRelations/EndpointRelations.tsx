import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import EndpointRelationHandler from "./handler/EndpointRelationsTableHandler";
import { Box, Card, Container, IconButton, Typography } from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { useendpointRelationsStyle } from "./EndpointRelationsStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import { useNavigate } from "react-router-dom";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";

const EndpointRelations: React.FC<any> = () => {
  const { t } = useTranslation(["common", "endpointRelations"]);
  const colors = palette();
  const {
    paginationOptions,
    sortingOptions,
    totalCount,
    handleTableChanges,
    breadcrumbs,
    selectedColumn,
    hasEndpointRelationsPermission,
    TableInfo,
    handleDetailsRedirection,
  } = EndpointRelationHandler();
  const classes = useendpointRelationsStyle();
  const Navigate = useNavigate();
  if (!hasEndpointRelationsPermission?.View) {
    Navigate("/unauthorized");
  }

  const tableData = TableInfo.data.map((item: any, index: number) => ({
    ...item,
    id: item.id ? `${item.id}-${index}` : index,
  }));

  const tableColumns = React.useMemo(
    () => [
      ...TableInfo.columns.map((column: any) => {
        // Replace endpointName column with custom implementation
        if (column.field === "endpointName") {
          return {
            ...column,
            renderCell: (params: any) => (
              <CustomTooltip value={params?.value}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Typography
                    sx={{
                      textWrap: "nowrap",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      overflow: "hidden",
                    }}
                  >
                    {params?.value}
                  </Typography>
                  {params?.row?.id && (
                    <IconButton
                      size="small"
                      onClick={() =>
                        handleDetailsRedirection(params.row.endpointName)
                      }
                      sx={{ marginLeft: 1, padding: "2px" }}
                    >
                      <LaunchRoundedIcon
                        sx={{
                          fontSize: "14px !important",
                          color: colors.orange.main,
                        }}
                      />
                    </IconButton>
                  )}
                </div>
              </CustomTooltip>
            ),
          };
        }
        // Return other columns as-is
        return column;
      }),
    ],
    [TableInfo.columns, t, colors]
  );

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
        <div className="site-container">
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("EndpointRelations", { ns: ["endpointRelations"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...TableInfo,
                  data: tableData,
                  columnVisibilityModel: selectedColumn,
                  columns: tableColumns,
                  totalCount: totalCount,
                  paginationOptions: paginationOptions,
                  sortingOptions: sortingOptions,
                }}
                handleTableChanges={handleTableChanges}
              />
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};

export default EndpointRelations;
