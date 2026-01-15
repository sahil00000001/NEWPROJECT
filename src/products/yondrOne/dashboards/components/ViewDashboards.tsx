import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Modal,
  Box,
} from "@mui/material";
import ReactGridLayout from "react-grid-layout";
import { palette } from "../../../../theme/palette";
import { useDashboardStyles } from "../../../yondrOne/dashboards/DashboardStyles";
import { useTranslation } from "react-i18next";

const ViewDashboards = ({
  selectedRow,
  layoutData,
  openView,
  handleClose,
  navigateToManage,
}: any) => {
  const colors = palette();
  const classes = useDashboardStyles();
  const { t } = useTranslation(["common", "sites"]);
  const url = import.meta.env.VITE_API_URL;
  const imageURL = url.replace(/\/api\//, "/");

  return (
    <Modal
      open={openView}
      onClose={handleClose}
      aria-labelledby="parent-modal-title"
      aria-describedby="parent-modal-description"
    >
      <Card
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "75%",
          boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
          pt: 2,
          px: 4,
          pb: 3,
        }}
      >
        <CardHeader
          sx={{
            background: colors.common.white,
            color: colors.grey,
            fontWeight: "700 !important",
          }}
          className="widget-header"
          title={selectedRow?.name}
        />
        {layoutData?.length === 0 && (
          <div
            className="no-data"
            style={{ height: "calc(100vh - 300px)", marginTop: "-20px" }}
          >
            <img src={"/image/generic/no-alarms.svg"} alt="No Data" />
          </div>
        )}
        {layoutData?.length !== 0 && (
          <CardContent
            sx={{
              height: "calc(100vh - 200px)",
              overflowY: "auto",
              marginLeft: "-20px",
              position: "relative",
              padding: "16px 0px 0px 0px !important",
            }}
          >
            <ReactGridLayout
              className="layout"
              layout={layoutData}
              cols={12} // Define the total number of columns in the grid
              rowHeight={30} // Set the row height
              width={1500} // Set the total width of the grid container
              isDraggable={false} // Disable dragging
              isResizable={false} // Disable resizing
              compactType={null} // Disable compacting behavior
              verticalCompact={true} // Disable vertical compacting
            >
              {layoutData.map((item: any) => (
                <div
                  key={item.i}
                  data-grid={{
                    x: item.x,
                    y: item.y,
                    w: item.w,
                    h: item.h,
                  }}
                  style={{
                    paddingBottom: "20px",
                    paddingRight: "20px",
                  }}
                >
                  <Card
                    sx={{
                      background: colors.common.white,
                      height: "-webkit-fill-available",
                      borderRadius: "12px",
                      boxShadow:
                        "0px 3px 3px -2px rgba(0, 0, 0, 0.2), 0px 3px 4px 0px rgba(0, 0, 0, 0.14), 0px 1px 8px 0px rgba(0, 0, 0, 0.12)",
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <CardHeader
                      sx={{
                        background: colors.common.orange,
                        color: colors.common.white,
                        borderTopLeftRadius: 10,
                        borderTopRightRadius: 10,
                        fontWeight: 700,
                      }}
                      className="widget-header"
                      title={item.title}
                    />
                    <CardContent
                      sx={{
                        flex: 1,
                        background: colors.common.white,
                        textAlign: "center",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",

                      }}
                    >
                      <img
                        src={imageURL + item?.thumbnailUrl}
                        alt={item?.title}
                        style={{ width: "200px" }}
                      />
                    </CardContent>
                  </Card>
                </div>
              ))}
            </ReactGridLayout>
          </CardContent>
        )}
        <CardActions sx={{ marginBottom: 2.8 }}>
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "16px",
              backgroundColor: colors.grey[100],
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Button
              size="small"
              onClick={handleClose}
              className={classes.closeButton}
              sx={{
                size: "small",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "8px",
                border: `1px solid ${colors.error.main}`,
                padding: "5px 10px",
                textTransform: "none",
                fontWeight: "500",
                backgroundColor: colors.common.white,
                color: colors.error.main,
              }}
            >
              {t("Close", { ns: ["dashboard"] })}
            </Button>
            <Button
              size="small"
              onClick={navigateToManage}
              className={classes.manageButton}
              sx={{
                size: "small",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "8px",
                border: `1px solid ${colors.error.main}`,
                padding: "5px 10px",
                textTransform: "none",
                fontWeight: "500",
                marginLeft: "15px",
                marginRight: "20px",
                backgroundColor: colors.orange.main,
                color: colors.common.white,
                "&:hover": {
                  backgroundColor: colors.orange.main,
                },
              }}
            >
              {t("manageDashboard", { ns: ["dashboard"] })}
            </Button>
          </Box>
        </CardActions>
      </Card>
    </Modal>
  );
};

export default ViewDashboards;
