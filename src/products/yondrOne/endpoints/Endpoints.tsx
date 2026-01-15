import { useTranslation } from "react-i18next";
import {
  Box,
  //Button,
  Card,
  Container,
  IconButton,
  //Drawer,
  //IconButton,
  //styled,
  Typography,
} from "@mui/material";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";

// import DeleteIcon from "@mui/icons-material/Delete";
// import EditIcon from "@mui/icons-material/Edit";
// import AddIcon from "@mui/icons-material/Add";

//import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
//import { palette } from "../../../theme/palette";
//import VendorForm from "./components/VendorForm";
import { useEndpointsStyles } from "./EndpointsStyles";
import EndpointsHandler from "./handlers/EndpointsHandler";
import React from "react";
import { useNavigate } from "react-router-dom";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";
import { palette } from "../../../theme/palette";

const Endpoints: React.FC<any> = () => {
  const classes = useEndpointsStyles();
  const { t } = useTranslation(["endpoints"]);
  const colors = palette();
  //const colors = palette();
  const {
    breadcrumbs,
    tableInfo,
    handleTableChanges,
    hasEndpointPermission,
    handleDetailsRedirection,
  } = EndpointsHandler();
  const Navigate = useNavigate();
  if (!hasEndpointPermission?.View) {
    Navigate("/unauthorized");
  }

  const tableColumns = React.useMemo(
    () => [
      ...tableInfo.columns.map((column: any) => {
        // Replace endpointName column with custom implementation
        if (column.field === "tagName") {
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
                        handleDetailsRedirection(params.row.tagName)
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
    [tableInfo.columns, t]
  );

  const modifiedTableInfo = React.useMemo(
    () => ({
      ...tableInfo,
      columns: tableColumns,
    }),
    [tableInfo, tableColumns]
  );

  return (
    <>
      <Container component="div" className={classes.EndpointsContainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="title">
              {t("endpoints", { ns: ["endpoints"] })}
            </Typography>
            {/* {hasVendorPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                sx={{
                  borderRadius: "10px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewVendor", { ns: ["vendors"] })}

              </Button>
            )} */}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={modifiedTableInfo}
                handleTableChanges={handleTableChanges}
              />
            </Box>
          </Card>
        </div>
      </Container>
    </>
  );
};
export default Endpoints;
