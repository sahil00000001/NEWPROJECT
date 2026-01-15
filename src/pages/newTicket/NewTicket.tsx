import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Container,
  alpha,
  Tooltip,
  Checkbox,
  FormControlLabel,
  IconButton,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Buttons from "../../components/formComponents/Button";
import CInput from "../../components/formComponents/Input";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import BpmnFileView from "../workflow/components/BpmnFileView";
import NewTicketHandler from "./handlers/NewTicketHandler";
import { palette } from "../../theme/palette";
import { useNewTicketsStyles } from "./NewTicketStylels";
import CAutocomplete from "../../components/formComponents/AutoComplete";
import { useThemeContext } from "../../theme/ThemeProvider";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Controller } from "react-hook-form";
import { DRILL_PREFIX } from "./constants/NewTicketConstants";

const colors = palette();

const TicketForm: React.FC<any> = ({ defaultValues }: any) => {
  const { mode } = useThemeContext();
  const { t } = useTranslation(["common", "AllTickets"]);
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const Permissions = useSelector((state: any) => state.appState.permissions);
  const {
    control,
    errors,
    isValid,
    isDirty,
    bpmnContent,
    workflowoption,
    breadcrumbs,
    workFlowThumbnailList,
    activeTicket,
    setActiveTicket,
    register,
    handleSubmit,
    onSubmit,
    setValue,
    heatmapData,
    rolePermissionforWorkflow,
    // Carousel from handler
    hoveredIcon,
    setHoveredIcon,
    carouselIndex,
    setCarouselIndex,
    maxCarouselIndex,
    handlePrevious,
    handleNext,
    visibleTickets,
    VISIBLE_ICONS_COUNT,
  } = NewTicketHandler();

  const classes = useNewTicketsStyles();
  const [isIncidentChecked, setIsIncidentChecked] = useState<boolean>(false);
  const [titleInput, setTitleInput] = useState<string>("");
  const [drillPrefix, setDrillPrefix] = useState<string>(DRILL_PREFIX);

  // Reset drill ticket checkbox when switching away from Incident Management
  React.useEffect(() => {
    if (activeTicket?.name !== "Incident Management" && isIncidentChecked) {
      setIsIncidentChecked(false);
      setTitleInput("");
      setDrillPrefix("");
    }
  }, [activeTicket?.name]);

  React.useEffect(() => {
    if (activeTicket?.name !== "Incident Management") {
      setValue("title", "", { shouldDirty: true }); // Clear the form field
      setIsIncidentChecked(false);
      setTitleInput("");
      setDrillPrefix("");
    }
  }, [activeTicket?.name]);

  // Check if user has permission to create ticket (must have "All Users" role)
  const hasCreatePermission = useMemo(() => {
    if (
      !rolePermissionforWorkflow ||
      !Array.isArray(rolePermissionforWorkflow)
    ) {
      return false;
    }
    return rolePermissionforWorkflow.some(
      (role: any) => role.name === "All Users"
    );
  }, [rolePermissionforWorkflow]);

  const renderTicketIcon = (ticket: any, isActive: boolean) => {
    if (!ticket.icon) {
      return null;
    }

    if (ticket.icon.endsWith(".svg")) {
      return (
        <Box
          component="img"
          src={`/image/tickets/${ticket.icon}`}
          alt={ticket.title}
          sx={{
            width: 55,
            height: 55,
            paddingTop: "0px",
            transition: "all 0.3s ease",
            filter: isActive ? "brightness(0) invert(1)" : "none",
          }}
          onError={(e: any) => {
            e.target.style.display = "none";
          }}
        />
      );
    }

    return (
      <span
        className={`fas ${ticket.icon}`}
        style={{
          fontSize: 38,
          color: isActive ? currentTheme.text : currentTheme.background,
          transition: "all 0.3s ease",
        }}
      />
    );
  };

  return (
    <Container component="div" className={classes.NewTicketContainer}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 100px)",
          marginBottom: "80px",
          backgroundColor: colors.common.white,
        }}
      >
        <div className="inner-container">
          <Typography className="usertitle">
            {t("New-Ticket", { ns: ["AllTickets"] })}
          </Typography>
        </div>
        <CustomSeparator data={breadcrumbs} bgColor={colors.common.white} />

        <form
          onSubmit={handleSubmit(onSubmit)}
          id="ticketForm"
          style={{
            padding: "30px 20px 40px 20px",
            overflowY: "auto",
            flex: 1,
            marginBottom: "30px",
          }}
        >
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />

          <Box
            sx={{
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
              backgroundColor: alpha(colors.orange.light, 0.05),
              padding: "24px",
              position: "relative",
              overflow: "hidden",
              "&:before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "4px",
              },
            }}
          >
            {/* Carousel Container */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                mb: 3,
                padding: "16px 0",
              }}
            >
              <IconButton
                onClick={handlePrevious}
                disabled={carouselIndex === 0}
                sx={{
                  backgroundColor: colors.grey[100],
                  "&:hover": {
                    backgroundColor: alpha(currentTheme.background, 0.1),
                  },
                  "&.Mui-disabled": {
                    backgroundColor: colors.grey[100],
                    color: colors.grey[300],
                  },
                }}
              >
                <ChevronLeftIcon
                  sx={{
                    fontSize: 32,
                    color:
                      carouselIndex === 0
                        ? colors.grey[300]
                        : currentTheme.background,
                  }}
                />
              </IconButton>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-evenly",
                  flex: 1,
                }}
              >
                {visibleTickets?.map((ticket: any, index: number) => {
                  const actualIndex = carouselIndex + index;
                  const isActive = activeTicket?.id === ticket.id;
                  const isHovered = hoveredIcon === actualIndex;

                  return (
                    <Box
                      key={ticket.id}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        transform: isActive ? "scale(1.1)" : "scale(1)",
                        zIndex: isActive ? 2 : 1,
                        opacity: activeTicket && !isActive ? 0.7 : 1,
                        minWidth: "140px",
                        flex: 1,
                      }}
                      onClick={() => {
                        if (ticket.id !== activeTicket?.id) {
                          setActiveTicket(ticket);
                        }
                      }}
                      onMouseEnter={() => setHoveredIcon(actualIndex)}
                      onMouseLeave={() => setHoveredIcon(null)}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 75,
                          height: 75,
                          borderRadius: "50%",
                          backgroundColor: isActive
                            ? currentTheme.background
                            : isHovered
                            ? alpha(currentTheme.background, 0.1)
                            : colors.grey[200],
                          boxShadow: isActive
                            ? `0 4px 12px ${alpha(
                                currentTheme.background,
                                0.4
                              )}`
                            : "none",
                          transition: "all 0.3s ease",
                          mb: 1,
                          animation: isActive ? "pulse 2s infinite" : "none",
                          "@keyframes pulse": {
                            "0%": {
                              boxShadow: `0 0 0 0 ${alpha(
                                currentTheme.background,
                                0.4
                              )}`,
                            },
                            "70%": {
                              boxShadow: `0 0 0 10px ${alpha(
                                currentTheme.background,
                                0
                              )}`,
                            },
                            "100%": {
                              boxShadow: `0 0 0 0 ${alpha(
                                currentTheme.background,
                                0
                              )}`,
                            },
                          },
                        }}
                      >
                        {renderTicketIcon(ticket, isActive)}
                      </Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: isActive
                            ? currentTheme.background
                            : colors.common.black,
                          fontWeight: isActive ? 600 : 500,
                          textAlign: "center",
                          width: "100%",
                          mb: 1,
                          fontSize: "0.85rem",
                        }}
                      >
                        {ticket.title}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
              <IconButton
                onClick={handleNext}
                disabled={carouselIndex >= maxCarouselIndex}
                sx={{
                  backgroundColor: colors.grey[100],
                  "&:hover": {
                    backgroundColor: alpha(currentTheme.background, 0.1),
                  },
                  "&.Mui-disabled": {
                    backgroundColor: colors.grey[100],
                    color: colors.grey[300],
                  },
                }}
              >
                <ChevronRightIcon
                  sx={{
                    fontSize: 32,
                    color:
                      carouselIndex >= maxCarouselIndex
                        ? colors.grey[300]
                        : currentTheme.background,
                  }}
                />
              </IconButton>
            </Box>

            {workFlowThumbnailList &&
              workFlowThumbnailList.length > VISIBLE_ICONS_COUNT && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 1,
                    mb: 2,
                  }}
                >
                  {Array.from({ length: maxCarouselIndex + 1 }).map(
                    (_, idx) => (
                      <Box
                        key={idx}
                        onClick={() => setCarouselIndex(idx)}
                        sx={{
                          width: idx === carouselIndex ? 16 : 8,
                          height: 8,
                          borderRadius: "4px",
                          backgroundColor:
                            idx === carouselIndex
                              ? currentTheme.background
                              : colors.grey[300],
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          "&:hover": {
                            backgroundColor:
                              idx === carouselIndex
                                ? currentTheme.background
                                : colors.grey[400],
                          },
                        }}
                      />
                    )
                  )}
                </Box>
              )}
            <Box
              sx={{
                ml: "2em",
                mr: "2em",
                px: {
                  xl: 7,
                },
                mt: 2,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
               {!Permissions.Engineer.read && <Box sx={{ flex: 1 }}>
                  <CAutocomplete
                    {...register("workflowId")}
                    name="workflowId"
                    label={t("SelectTicket", { ns: ["AllTickets"] })}
                    control={control}
                    options={workflowoption}
                    defaultValue={defaultValues?.workflowId}
                    multiple={false}
                  />
                </Box>}

                {activeTicket?.name === "Incident Management" && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={isIncidentChecked}
                        onChange={(e) => {
                          setIsIncidentChecked(e.target.checked);
                          if (!e.target.checked) {
                            setValue("title", "", { shouldDirty: true }); // Clear the form field
                            setTitleInput("");
                          } else if (
                            e.target.checked &&
                            activeTicket?.name === "Incident Management"
                          ) {
                            setDrillPrefix(DRILL_PREFIX);
                          } else {
                            setDrillPrefix("");
                          }
                        }}
                        sx={{
                          color: currentTheme.background,
                          "&.Mui-checked": {
                            color: currentTheme.background,
                          },
                        }}
                      />
                    }
                    label={t("drillTicket", { ns: ["AllTickets"] })}
                    sx={{ marginBottom: 3 }}
                  />
                )}
              </Box>

              {import.meta.env.VITE_APP_NAME !== "ClientPortal" &&
                activeTicket && (
                  <>
                    {isIncidentChecked &&
                    activeTicket?.name === "Incident Management" ? (
                      <Controller
                        name="title"
                        control={control}
                        defaultValue={defaultValues?.title || ""}
                        rules={{ required: true }}
                        render={({ field }) => (
                          <Box sx={{ mb: 2 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                display: "block",
                                mb: 1,
                                color: "#637381",
                                fontWeight: 400,
                                fontSize: "13px",
                                position: "relative",
                                top: "16px",
                                left: "10px",
                                width: "max-content",
                                background: "#fff",
                                fontFamily: "Avenir",
                              }}
                            >
                              {t("label", { ns: ["AllTickets"] })}
                              <span style={{ color: colors.error.main }}>
                                *
                              </span>
                            </Typography>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                border: `1px solid ${colors.grey[300]}`,
                                borderRadius: "10px",
                                padding: "12px 12px",
                                backgroundColor: colors.common.white,
                                fontFamily: "Avenir",
                              }}
                            >
                              <Typography
                                sx={{
                                  color: "#637381",
                                  fontWeight: 400,
                                  fontSize: "0.95rem",
                                  marginRight: "8px",
                                  whiteSpace: "nowrap",
                                  userSelect: "none",
                                  fontFamily: "Avenir !important",
                                }}
                              >
                                {drillPrefix}
                              </Typography>
                              <input
                                value={
                                  field.value?.startsWith(drillPrefix)
                                    ? field.value.substring(drillPrefix.length)
                                    : titleInput
                                }
                                onChange={(e) => {
                                  const userInput = e.target.value;
                                  setTitleInput(userInput);
                                  // Always include the prefix in the actual form value
                                  field.onChange(drillPrefix + userInput);
                                }}
                                onBlur={field.onBlur}
                                placeholder={t("placeholderText", {
                                  ns: ["AllTickets"],
                                })}
                                maxLength={500 - drillPrefix.length}
                                style={{
                                  flex: 1,
                                  border: "none",
                                  outline: "none",
                                  fontSize: "1rem",
                                  color: colors.common.black,
                                  fontFamily: "Avenir",
                                  backgroundColor: "transparent",
                                }}
                              />
                            </Box>
                            {errors.title && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: colors.error.main,
                                  mt: 0.5,
                                  display: "block",
                                }}
                              >
                                {String(
                                  errors.title?.message ||
                                    "This field is required"
                                )}
                              </Typography>
                            )}
                          </Box>
                        )}
                      />
                    ) : (
                      <CInput
                        name="title"
                        placeholder={t("placeholderText", {
                          ns: ["AllTickets"],
                        })}
                        control={control}
                        errors={errors}
                        label={t("label", { ns: ["AllTickets"] })}
                        isRequired={true}
                        maxLength={500}
                        disabled={
                          import.meta.env.VITE_APP_NAME === "ClientPortal"
                            ? activeTicket
                            : false
                        }
                        formData={defaultValues}
                      />
                    )}
                  </>
                )}
            </Box>
          </Box>
          {activeTicket && (
            <Box
              sx={{
                mt: 3,
                mb: 11,
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",
                border: `1px solid ${colors.grey[200]}`,
                padding: "0 110px",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px 20px",
                  paddingLeft: 0,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    fontSize: "1rem",
                    color: colors.grey[800],
                    display: "flex",
                    alignItems: "center",
                    "&:before": {
                      content: '""',
                      display: "inline-block",
                      width: "4px",
                      height: "18px",
                      backgroundColor: currentTheme.background,
                      marginRight: "10px",
                      borderRadius: "2px",
                    },
                  }}
                >
                  {t("workflowDiagram", { ns: ["workflow"] })}
                </Typography>
              </Box>
              <Box>
                <BpmnFileView
                  bpmnXML={bpmnContent}
                  height="600px"
                  showHeatMap={true}
                  heatMapData={heatmapData}
                />
              </Box>
            </Box>
          )}
        </form>

        <Box
          sx={{
            bottom: "25px",
            left: 0,
            right: 0,
            padding: "16px",
            backgroundColor: colors.grey[100],
            display: "flex",
            justifyContent: "space-around",
            // zIndex: 999,
          }}
        >
          <Tooltip
            title={
              activeTicket && !hasCreatePermission
                ? t("have_access_to_submit_this_form", {
                    ns: ["AllTickets"],
                  })
                : ""
            }
            arrow
            placement="top"
          >
            <span>
              <Buttons
                variant="contained"
                type="submit"
                form="ticketForm"
                label={t("create", { ns: ["common"] })}
                disabled={
                  !isValid ||
                  !isDirty ||
                  (activeTicket && !hasCreatePermission) ||
                  (isIncidentChecked &&
                    activeTicket?.name === "Incident Management" &&
                    !titleInput.trim())
                }
                size="large"
              />
            </span>
          </Tooltip>
        </Box>
      </Box>
    </Container>
  );
};

export default TicketForm;
