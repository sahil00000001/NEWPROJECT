import React, { useMemo } from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import ManageDashboardsHandler from "../handlers/ManageDashboardsHandlers";

import {
  Card,
  CardContent,
  CardHeader,
  Drawer,
  Button,
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  // Avatar,
  ListItemText,
  Container,
  Autocomplete,
  TextField,
  IconButton,
} from "@mui/material";
import DashboardCustomizeOutlinedIcon from "@mui/icons-material/DashboardCustomizeOutlined";
import { palette } from "../../../../theme/palette";
import { useTranslation } from "react-i18next";
import CustomSeparator from "../../../../components/BreadCrumbs/Breadcrumbs";
import { useManageDashboardStyles } from "../DashboardStyles";
import { ICONS } from "../../../../assets/Icons";
import SortIcon from "@mui/icons-material/Sort";
import CloseIcon from "@mui/icons-material/Close";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const ResponsiveReactGridLayout = WidthProvider(Responsive);

const ManageDashboards: React.FC = () => {
  const {
    widgetList,
    breadcrumbs,
    mounted,
    layouts,
    setLayouts,
    tempSelectedWidgets,
    isDrawerOpen,
    dashboardList,
    selectedDashboard,
    setIsDrawerOpen,
    handleDrawerClose,
    // handleDrawerSave,
    onLayoutChange,
    toggleWidgetSelection,
    handleSaveChanges,
    handleDashboardChange,
    resetLayout,
    handleRemoveWidget,
  } = ManageDashboardsHandler();

  const colors = palette();
  const { t } = useTranslation(["common", "sites"]);
  const classes = useManageDashboardStyles();

  const url = import.meta.env.VITE_API_URL;
  const imageURL = url.replace(/\/api\//, "/");

  const layoutElements = useMemo(() => {
    return layouts?.lg.map((item: any) => {
      const widget = widgetList?.find((wid: any) => wid.id === item.i);

      return (
        <div
          key={item.i}
          data-grid={{
            x: item.x,
            y: item.y,
            w: Math.round(item.w / 4) * 4,
            h: Math.round(item.h / 8) * 8,
            minW: 4,
            minH: 8,
          }}
          style={{
            padding: "1px",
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
              className="drag-handle"
              action={
                <IconButton
                  onClick={handleRemoveWidget}
                  color="error"
                  sx={{
                    marginTop: "-14px",
                    display: "none",
                    backgroundColor: colors.error.warningLight,
                  }}
                >
                  <CloseIcon />
                </IconButton>
              }
              sx={{
                background: colors.common.orange,
                color: colors.common.white,
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
                height: "40px",

                fontWeight: 700,
              }}
              title={
                <Typography
                  sx={{
                    flex: 1,
                    textAlign: "left",
                  }}
                >
                  {t(widget?.title, { ns: ["common"] })}
                </Typography>
              }
            />
            <CardContent
              sx={{
                background: colors.common.white,
                textAlign: "center",
                display: "flex",
                flexGrow: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={imageURL + widget?.thumbnailUrl}
                alt={t(widget?.title, { ns: ["common"] })}
                style={{ width: "300px" }}
              />
            </CardContent>
          </Card>
        </div>
      );
    });
  }, [layouts.lg, widgetList, colors]);

  return (
    <Container
      style={{ backgroundColor: "#f5f5f5" }}
      component="div"
      sx={{
        backgroundColor: "white",
        height: "100vh",
        minWidth: "100%",
        paddingTop: "5px",
        paddingBottom: "50px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          backgroundColor: "#f5f5f5",
          position: "sticky",
          top: 0,
          // zIndex: 10,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 20px",
        }}
      >
        <div style={{ marginLeft: "-10px", backgroundColor: "#f5f5f5" }}>
          <CustomSeparator data={breadcrumbs} />
        </div>
        <Button
          variant="contained"
          sx={{
            marginRight: "-20px",
            borderRadius: "10px",
            color: colors.common.white,
            marginBottom: "12px",
            backgroundColor: colors.orange.main,
            "&:hover": {
              backgroundColor: colors.orange.main,
            },
            textTransform: "capitalize",
          }}
          onClick={handleSaveChanges}
        >
          {t("save", { ns: ["common"] })}
        </Button>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 0",
          borderBottom: "1px solid rgba(0, 0, 0, 0.1)",
          backgroundColor: "white",
        }}
      >
        <Box sx={{ width: "300px" }}>
          {selectedDashboard?.name && dashboardList?.length > 0 && (
            <Autocomplete
              sx={{
                height: 40,
                marginTop: "-10px",
                "& .MuiAutocomplete-popupIndicator": {
                  color: colors.common.orange,
                  marginRight: `${Math.max(
                    40,
                    225 - selectedDashboard.name.length * 8
                  )}px !important`,
                },
                "& .MuiAutocomplete-root": {
                  paddingRight: `${Math.max(
                    20,
                    300 - selectedDashboard.name.length * 8
                  )}px !important`,
                },
              }}
              className={classes.autoComplete}
              options={dashboardList}
              value={selectedDashboard?.name}
              filterOptions={(options) => options}
              renderInput={(params) => (
                <CustomTooltip
                  value={
                    selectedDashboard?.name ||
                    "Select a dashboard from the list"
                  }
                >
                  <TextField
                    sx={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      minWidth: "0px",
                      height: "40px"
                    }}
                    {...params}
                    label={selectedDashboard?.name}
                    inputProps={{
                      ...params.inputProps,
                      readOnly: true,
                    }}
                  />
                </CustomTooltip>
              )}
              onChange={(_event: any, newValue: string | null) => {
                if (newValue) {
                  handleDashboardChange(newValue);
                }
              }}
              getOptionDisabled={(option) =>
                option?.name === selectedDashboard?.name
              }
              isOptionEqualToValue={(option, value) => option.label === value}
              clearIcon={null}
            />
          )}
        </Box>

        <Box>
          <Button
            sx={{
              color: colors.error.main,
              textTransform: "none",
              fontSize: "13px",
              fontWeight: 480,
              marginRight: "28px",
            }}
            variant="text"
            startIcon={<SortIcon />}
            onClick={resetLayout}
          >
            {t("ClearSpaces", { ns: ["dashboard"] })}
          </Button>
          <Button
            sx={{
              color: colors.error.main,
              textTransform: "none",
              fontSize: "13px",
              fontWeight: 480,
              marginRight: "28px",
            }}
            variant="text"
            startIcon={<DashboardCustomizeOutlinedIcon />}
            onClick={() => setIsDrawerOpen(true)}
          >
            {t("ManageWidgets", { ns: ["dashboard"] })}
          </Button>
        </Box>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: layoutElements?.length === 0 ? "hidden" : "auto",
          backgroundColor: "white",
          boxShadow: "initial",
          marginBottom: "30px",
        }}
      >
        {layoutElements?.length === 0 && (
          <div className="no-data">
            <img src={"/image/generic/no-alarms.svg"} alt="No Data" />
          </div>
        )}
        <ResponsiveReactGridLayout
          className={classes.layout}
          layouts={layouts}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 8, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={30}
          width={window.innerWidth - 50}
          measureBeforeMount={false}
          useCSSTransforms={mounted}
          compactType="vertical"
          preventCollision={false}
          isDraggable={true}
          isResizable={true}
          margin={[20, 20]}
          containerPadding={[5, 5]}
          draggableHandle=".drag-handle"
          onLayoutChange={onLayoutChange}
          onDragStop={(layout) => {
            const currentBreakpoint =
              window.innerWidth >= 1200
                ? "lg"
                : window.innerWidth >= 996
                ? "md"
                : window.innerWidth >= 768
                ? "sm"
                : window.innerWidth >= 480
                ? "xs"
                : "xxs";

            setLayouts((prevLayouts: any) => ({
              ...prevLayouts,
              [currentBreakpoint]: layout,
            }));
          }}
        >
          {layoutElements}
        </ResponsiveReactGridLayout>
      </div>

      <Drawer
        anchor="right"
        open={isDrawerOpen}
        ModalProps={{
          disableEscapeKeyDown: true,
          keepMounted: true,
        }}
        sx={{
          width: "30%",
          flexShrink: 0,
          zIndex: 1300,
          "& .MuiDrawer-paper": {
            padding: "0px",
            width: "30%",
            top: "64px", 
            borderRadius: "8px",
            height: "calc(100vh - 64px - 28px)", 
            maxHeight: "calc(100vh - 64px - 28px)", 
            display: "flex",
            flexDirection: "column", 
          },
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Box
            sx={{
              padding: "20px",
              borderBottom: "1px solid " + colors.grey[300],
              flexShrink: 0,
            }}
          >
            {" "}
            <Typography sx={{ fontWeight: "600", color: colors.error.main }}>
              {t("ManageWidgets", { ns: ["dashboard"] })}
            </Typography>
          </Box>
          <Box
            sx={{
              padding: "20px",
              overflowY: "auto",
              flex: 1,
              paddingBottom: "80px", 
            }}
          >
            <List className="widgets-list">
              {widgetList &&
                widgetList?.map((widget: any) => {
                  const isSelected = tempSelectedWidgets.includes(widget.id);
                  return (
                    <ListItem
                      key={widget.id}
                      alignItems="flex-start"
                      sx={{ display: "flex", gap: "15px", padding: "10px 0" }}
                    >
                      <ListItemAvatar>
                        <img
                          alt={widget.name}
                          src={
                            widget?.thumbnailUrl
                              ? `${import.meta.env.VITE_API_URL.replace(
                                  "api/",
                                  ""
                                )}${widget.thumbnailUrl}`
                              : ICONS.IMG
                          }
                          style={{
                            width: "100px",
                            minWidth: "100px",
                            marginRight: 15,
                            height: "100px",
                            borderRadius: "8px",
                            objectFit: "cover",
                          }}
                        />
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography
                            variant="body1"
                            sx={{
                              color: colors.error.main,
                              fontWeight: "bold",
                            }}
                          >
                            {t(widget?.title, { ns: ["common"] })}
                          </Typography>
                        }
                        secondary={
                          <>
                            <Typography
                              component="span"
                              variant="body2"
                              sx={{
                                color: "grey.500",
                                lineHeight: 1.5,
                                display: "block",
                                marginTop: "8px",
                                textAlign: "justify",
                              }}
                            >
                              {" "}
                              {widget?.description}
                            </Typography>

                            <button
                              key={widget.id}
                              onClick={() => toggleWidgetSelection(widget)}
                              className={`${
                                isSelected
                                  ? classes.removeButton
                                  : classes.addButton
                              }`}
                            >
                              {isSelected
                                ? t("Remove", { ns: ["dashboard"] })
                                : t("Add", { ns: ["dashboard"] })}
                            </button>
                          </>
                        }
                      />
                    </ListItem>
                  );
                })}
            </List>
          </Box>
          <Box
            sx={{
              position: "sticky", 
              bottom: 0,
              left: 0,
              right: 0,
              padding: "16px",
              backgroundColor: colors.grey[100],
              display: "flex",
              justifyContent: "flex-end",
              borderTop: `1px solid ${colors.grey[300]}`,
              flexShrink: 0, 
              zIndex: 1, 
            }}
          >
            <Button
              variant="contained"
              size="small"
              onClick={handleDrawerClose}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "4px",
                border: `1px solid ${colors.error.main}`,
                textTransform: "none",
                fontWeight: "700",
                backgroundColor: colors.common.white,
                color: colors.common.orange,
                marginBottom: "10px",
                "&:hover": {
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
                  border: `1px solid ${colors.error.main}`,
                  transition: "box-shadow 0.3s ease",
                  backgroundColor: colors.common.white,
                  color: colors.common.orange,
                },
              }}
            >
              {t("Close", { ns: ["dashboard"] })}
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={handleSaveChanges}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "4px",
                border: `1px solid ${colors.error.main}`,
                textTransform: "none",
                fontWeight: "500",
                marginLeft: "10px",
                marginRight: "5px",
                backgroundColor: colors.error.main,
                color: colors.common.white,
                marginBottom: "10px",

                "&:hover": {
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
                  backgroundColor: colors.error.main,
                  border: `1px solid ${colors.error.main}`,
                  transition: "box-shadow 0.3s ease",
                },
              }}
            >
              {t("save", { ns: ["common"] })}
            </Button>
          </Box>
        </Box>
      </Drawer>
    </Container>
  );
};

export default ManageDashboards;
