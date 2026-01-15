import { Avatar, Box, Grid, Paper, Tooltip, Typography } from "@mui/material";
import TelemetryHandler from "../../handlers/widgets/TelemetryHandler";
import { useTranslation } from "react-i18next";
import WidgetPanel from "../WidgetPanel";
import {
  BusinessOutlined,
  ElectricalServicesOutlined,
  OutboundOutlined,
  HubOutlined,
} from "@mui/icons-material";
import { palette } from "../../../../../theme/palette";
import React from "react";
import { LAST_COMPLETED } from "../../constants/HomeConstants";
import { getformattedDateTime } from "../../../../../core/utilities/Misc";

const TelemetryWidget: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    isDrillDown,
    noData,
    widgetLoader,
    date,
    sitesData,
  } = TelemetryHandler();

  const { t } = useTranslation(["common", "widgets"]);
  const colors = palette();
  tableInfo.columns = React.useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === LAST_COMPLETED) {
          return {
            ...column,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return getformattedDateTime({
                date: params?.value,
                showTime: true,
                defaultSite: sitesData,
              });
            },
          };
        }
        if (column.field === "lastCompletedTime") {
          return {
            ...column,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return getformattedDateTime({
                date: params?.value,
                showTime: true,
                defaultSite: sitesData,
              });
            },
          };
        }
        return column;
      }),
    ];
  }, [tableInfo.columns]);
  const CustomRender = () => {
    return (
      <>
        <Box display="flex" alignItems="center" justifyContent="center" gap={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              width={26}
              height={14}
              sx={{ borderRadius: "4px" }}
              bgcolor="#37B400"
            />
            <Typography variant="body2">
              {t("ok", { ns: ["widgets"] })}
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              width={26}
              height={14}
              bgcolor={`${colors.widgets.red}`}
              sx={{ borderRadius: "4px" }}
            />
            <Typography variant="body2">
              {t("failed", { ns: ["widgets"] })}
            </Typography>
          </Box>
        </Box>

        <Grid
          container
          spacing={1}
          justifyContent="center"
          alignItems="center"
          style={{ width: "100%", margin: "0px auto 0" }}
        >
          {tableInfo?.data?.map((item: any) => (
            <Grid
              item
              xs={6}
              container
              justifyContent="center"
              alignItems="center"
              direction="column"
              sx={{ position: "relative" }}
            >
              <Paper
                elevation={10}
                style={{
                  borderRadius: "50%",
                  height: "110px",
                  width: "110px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: item?.operationalStatus
                    ? "rgba(76, 175, 80, 0.5)"
                    : "rgba(244, 67, 54, 0.5)",
                  cursor: "pointer",
                  transition: "background-color 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    item?.operationalStatus
                      ? "rgba(76, 175, 80, 0.8)"
                      : "rgba(244, 67, 54, 0.8)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor =
                    item?.operationalStatus
                      ? "rgba(76, 175, 80, 0.5)"
                      : "rgba(244, 67, 54, 0.5)";
                }}
              >
                <Tooltip
                  title={
                    <div>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: "bold",
                          color: "gray",
                          paddingBottom: 1,
                        }}
                      >
                        {item?.process} <br />
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: 14,
                          backgroundColor: item?.operationalStatus
                            ? colors.widgets.green
                            : colors.widgets.red,
                          color: "#fff",
                          padding: "3px 8px",
                          borderRadius: 1,
                          fontWeight: 100,
                        }}
                      >
                        <b>{item?.operationalStatus ? "OK" : "FAILED"}</b>
                      </Typography>
                      <br />
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: "gray",
                          textAlign: "right",
                          paddingTop: 1.5,
                        }}
                      >
                        {getformattedDateTime({
                          date: item?.lastCompletedTime,
                          showTime: true,
                          defaultSite: sitesData,
                        })}
                      </Typography>
                    </div>
                  }
                  arrow={false}
                  componentsProps={{
                    tooltip: {
                      style: {
                        backgroundColor: "white",
                        color: "black",
                        border: `1px solid ${
                          item?.operationalStatus
                            ? colors.widgets.green
                            : colors.widgets.red
                        }`,
                        borderRadius: "4px",
                        boxShadow: "rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px",
                        width: "170px",
                      },
                    },
                  }}
                >
                  <Avatar
                    style={{
                      height: "60px",
                      width: "60px",
                      backgroundColor: item?.operationalStatus
                        ? "#4CAF50"
                        : "#F44336",
                      transition: "transform 0.3s ease",
                      border: "2px solid #fff",
                    }}
                    className="avatar"
                  >
                    {item?.process === "BMS" ? (
                      <BusinessOutlined />
                    ) : item?.process === "PMS" ? (
                      <ElectricalServicesOutlined />
                    ) : item?.process === "Outbound API" ? (
                      <OutboundOutlined />
                    ) : (
                      <HubOutlined />
                    )}
                  </Avatar>
                </Tooltip>
                <style>
                  {`
  .avatar:hover {
    transform: scale(1.1);
  }
`}
                </style>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </>
    );
  };

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false}
      isDrillDown={isDrillDown}
      customRender={<CustomRender />}
      handleDrilldown={null}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    />
  );
};

export default TelemetryWidget;
