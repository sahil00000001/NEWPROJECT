import { useEffect, useState } from "react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { NewFormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import { palette } from "../../../theme/palette";
import { ActivityTabProps, CombinedTask } from "../model/TicketsInterface";
import { useTranslation } from "react-i18next";
import { PENDING, RESOLVED } from "../constants/TicketsConstants";
import ActivityTabHandler from "../handlers/ActivityTabHandler";
import ContentViewer from "./ContentViewer";
import React from "react";
import AssetListDrawer from "./TicketDetailsNew/main/AssetListDrawer";
import { Typography } from "@mui/material";
import TimeLineHandler from "../handlers/ticketDetailsNewHandler/TimeLineHandler";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import "./ActivityTabStyles.scss";

interface FormVariable {
  formVariableId: number;
  formVariableName: string;
  variableType: string;
  variableValue: string;
  variableValueInfo: string;
  formVariableLabel: string;
  formVariableOrder: number;
}

interface TimelineTask {
  ticketId: number;
  ticketTitle: string;
  workFlowName: string;
  taskId: number;
  taskName: string;
  taskType: string;
  assignedTo: string;
  completedBy: string;
  taskStartTime: string;
  taskCompletedTime: string | null;
  taskStatus: string;
  comments: string;
  taskDuration: string | null;
  formVariables: FormVariable[];
}

const ActivityTab = React.memo(({ ticketId, formatDate }: ActivityTabProps) => {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>(
    {}
  );
  const {
    attachments,
    handleAttendedDrawerOpen,
    attendedAssetsList,
    isAttendedAssetsDrawerOpen,
    unAttendedAssetsList,
    isUnAttendedAssetsDrawerOpen,
    handleUnAttendedDrawerOpen,
    timelineData,
    childData,
  } = ActivityTabHandler({
    ticketId,
  });
  const colors = palette();
  const { t } = useTranslation(["common", "AllTickets"]);

  // Get parseInlineFormatting function from TimeLineHandler
  const { parseInlineFormatting } = TimeLineHandler();

  const createCombinedArray = (timelineTaskData: TimelineTask[]) => {
    const combinedArray: CombinedTask[] = [];
    let idCounter = 1;

    if (!timelineTaskData || !Array.isArray(timelineTaskData)) {
      return combinedArray;
    }

    // Process all tasks from the timeline data
    timelineTaskData.forEach((task) => {
      const isPending = task.taskStatus === "In Progress";
      const isCompleted = task.taskStatus === "Completed";

      if (isCompleted || isPending) {
        combinedArray.push({
          taskId: task.taskId,
          id: idCounter++,
          title: task.taskName,
          status: isPending ? PENDING : RESOLVED,
          statusColor: isPending
            ? colors.warning.light
            : colors.plannerStatus.approved,
          backgroundColor: isPending
            ? colors.timeLineCard.pendingBg
            : colors.timeLineCard.resolvedBg,
          borderColor: isPending
            ? colors.widgets.redOrange
            : colors.timeLineCard.resolvedBorderColor,
          openedOn: task.taskCompletedTime || task.taskStartTime,
          assignedTo: task.assignedTo || "",
          completedBy: task.completedBy || "",
          ownerGroup: "",
          attachments: attachments?.filter(
            (item) => item.workFlowTaskId === task.taskId
          ),
          timelineDotColor: isPending
            ? colors.widgets.redOrange
            : colors.plannerStatus.approved,
          taskData: task.formVariables || [],
          createdDate: task.taskCompletedTime || task.taskStartTime,
          taskCreateTime: task.taskStartTime,
          isChildTicket: false,
        });
      }
    });

    // Add child tickets as separate timeline items if more than 1
    if (childData && childData.length > 1) {
      childData.forEach((childItem) => {
        combinedArray.push({
          taskId: null,
          id: idCounter++,
          title: childItem.childTicketTitle,
          status: RESOLVED,
          statusColor: colors.info.main,
          backgroundColor: "#E3F2FD",
          borderColor: colors.info.main,
          openedOn: childItem.relationCreatedDate,
          assignedTo: "",
          completedBy: "",
          ownerGroup: "",
          attachments: [],
          timelineDotColor: "#2563EB",
          taskData: [],
          createdDate: childItem.relationCreatedDate,
          taskCreateTime: childItem.relationCreatedDate,
          isChildTicket: true,
          childTicketData: childItem,
        });
      });
    }

    // Sort: Child tickets (Cancel/Defer) first, then PENDING tasks, then RESOLVED tasks
    // Within each group, sort by created date (newest first)
    combinedArray.sort((a, b) => {
      // Child tickets always come first
      if (a.isChildTicket && !b.isChildTicket) {
        return -1;
      }
      if (!a.isChildTicket && b.isChildTicket) {
        return 1;
      }

      // If both are child tickets or both are regular tasks
      if (a.isChildTicket === b.isChildTicket) {
        // For regular tasks, sort by status (PENDING before RESOLVED)
        if (!a.isChildTicket && !b.isChildTicket) {
          if (a.status === PENDING && b.status !== PENDING) {
            return -1;
          }
          if (a.status !== PENDING && b.status === PENDING) {
            return 1;
          }
        }

        // Within same status or for child tickets, sort by date (newest first)
        const dateA = new Date(a.createdDate).getTime();
        const dateB = new Date(b.createdDate).getTime();
        return dateB - dateA;
      }

      return 0;
    });

    // Set timeline counter
    combinedArray.forEach((task, index) => {
      task.id = combinedArray.length - index;
    });

    return combinedArray;
  };

  const incidents = createCombinedArray(
    timelineData as unknown as TimelineTask[]
  );

  const toggleExpand = (itemId: number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  useEffect(() => {
    if (incidents.length > 0) {
      const initialExpandedState: Record<number, boolean> = {};
      incidents.forEach((incident) => {
        initialExpandedState[incident.id] = true;
      });
      setExpandedItems(initialExpandedState);
    }
  }, [incidents.length]);

  const styles: Record<any, any> = {
    container: {
      margin: "0 auto",
      minHeight: "100vh",
      padding: "0 16px",
      boxSizing: "border-box",
      maxWidth: "100vw",
    },
    timelineContainer: {
      position: "relative",
      marginLeft: "120px",
      maxWidth: "calc(100vw - 160px)",
      boxSizing: "border-box",
    },
    timelineItem: {
      position: "relative",
      display: "flex",
      alignItems: "flex-start",
      marginBottom: "32px",
      width: "100%",
      boxSizing: "border-box",
      minHeight: "80px",
    },
    timelineConnector: () => ({
      position: "absolute",
      left: "16px",
      top: "32px",
      width: "2px",
      height: "calc(100% + 32px)",
      minHeight: "120px",
      backgroundColor: colors.plannerStatus.default,
      zIndex: 1,
    }),
    timestampContainer: {
      position: "absolute",
      left: "-130px",
      top: "8px",
      fontSize: "14px",
      color: colors.common.black,
      fontWeight: "400",
      whiteSpace: "nowrap",
      width: "120px",
      textAlign: "right",
    },
    timestampWrapper: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "2px",
      lineHeight: "1.2",
    },
    timeOnly: {
      fontSize: "12px",
      color: colors.common.black,
      fontWeight: "400",
    },
    timelineDot: (color: string) => ({
      width: "32px",
      height: "32px",
      backgroundColor: color,
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "white",
      fontWeight: "bold",
      fontSize: "14px",
      position: "relative",
      zIndex: 20,
      flexShrink: 0,
      border: `2px solid ${color}`,
    }),
    cardContainer: {
      marginLeft: "24px",
      flex: 1,
      minWidth: 0,
      maxWidth: "calc(100% - 56px)",
    },
    card: (backgroundColor: string, borderColor: string) => ({
      backgroundColor: backgroundColor,
      border: `2px solid ${borderColor}`,
      borderRadius: "8px",
      boxShadow: `0 2px 8px ${colors.grey[200]}`,
      overflow: "hidden",
      width: "100%",
      boxSizing: "border-box",
    }),
    cardHeader: {
      padding: "16px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "8px",
    },
    titleContainer: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      flexWrap: "wrap",
      minWidth: 0,
    },
    title: {
      fontSize: "14px",
      fontWeight: "600",
      color: colors.grey[800],
      margin: 0,
      textAlign: "justify",
      wordBreak: "break-word",
    },
    statusBadge: (statusColor: string) => ({
      backgroundColor: statusColor,
      color: "white",
      padding: "6px 12px",
      borderRadius: "16px",
      fontSize: "12px",
      fontWeight: "600",
      textTransform: "uppercase" as const,
      whiteSpace: "nowrap",
    }),
    expandButton: (_value: boolean) => ({
      display: "none",
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: "8px",
      borderRadius: "4px",
      alignItems: "center",
      justifyContent: "center",
      color: colors.grey[800],
      fontSize: "20px",
      transition: "background-color 0.2s",
      flexShrink: 0,
    }),
    expandedContent: {
      padding: "0 16px 20px",
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "16px",
      fontSize: "14px",
      borderTop: `1px solid ${colors.grey[200]}`,
      backgroundColor: "transparent",
      boxSizing: "border-box",
      width: "100%",
      overflow: "hidden",
    },
    fieldContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      paddingTop: "16px",
      minWidth: 0,
    },
    fieldLabel: {
      fontWeight: "600",
      color: colors.GlobalWidgets.DanyGrey,
      fontSize: "13px",
    },
    fieldValue: {
      color: colors.GlobalWidgets.Monsoon,
      fontSize: "14px",
      wordBreak: "break-word",
      overflowWrap: "break-word",
    },
    mainDetails: {
      padding: "0 16px 16px",
      width: "100%",
      boxSizing: "border-box",
    },
    detailsGrid: {
      fontSize: "14px",
      width: "100%",
      boxSizing: "border-box",
    },
    detailItem: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      color: colors.grey[800],
      lineHeight: "1.2",
      minWidth: 0,
      wordBreak: "break-word",
      overflowWrap: "break-word",
    },
    expandedMessage: {
      padding: "30px 5px 5px 5px",
      color: colors.grey[800],
      fontStyle: "italic",
      textAlign: "center",
      fontSize: "15px",
    },
    attachmentLink: {
      color: colors.common.orange,
      textDecoration: "none",
      fontSize: "13px",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      cursor: "pointer",
      fontWeight: "500",
      wordBreak: "break-all",
    },
  };

  const shouldDisplayField = (
    incidents: any[] | { [x: string]: any }[],
    currentIndex: any,
    fieldName: any,
    fieldValue: any
  ) => {
    if (!fieldValue) return false;
    if (currentIndex === 0) return true;
    const currentValue = incidents[currentIndex][fieldName];
    const previousValue = incidents[currentIndex - 1][fieldName];

    return currentValue !== previousValue;
  };

  // Helper function to check if a value is empty
  const isValueEmpty = (item: any) => {
    if (!item.variableValue && !item.variableValueInfo) return true;

    if (
      typeof item.variableValue === "string" &&
      item.variableValue.trim() === ""
    )
      return true;

    if (Array.isArray(item.variableValue) && item.variableValue.length === 0)
      return true;

    if (item.variableType === "object") {
      if (!item.variableValueInfo || item.variableValueInfo === "") return true;
      if (
        Array.isArray(item.variableValueInfo) &&
        item.variableValueInfo.length === 0
      )
        return true;
    }

    return false;
  };

  return (
    <div style={styles.container}>
      <div style={styles.timelineContainer}>
        {incidents?.map((incident, index) => (
          <React.Fragment key={incident?.id}>
            <div style={styles.timelineItem}>
              {index < incidents.length - 1 && (
                <div style={styles.timelineConnector()}></div>
              )}
              <div style={styles.timestampContainer}>
                <div style={styles.timestampWrapper}>
                  <NewFormattedDateTimeGrid
                    date={
                      incident?.createdDate
                        ? incident?.createdDate
                        : incident?.taskCreateTime
                    }
                    showTime={true}
                    formatDate={formatDate}
                  />
                </div>
              </div>
              <div style={styles.timelineDot(incident?.timelineDotColor)}>
                {incident.id}
              </div>
              <div style={styles.cardContainer}>
                <div
                  style={styles.card(
                    incident.backgroundColor,
                    incident.borderColor
                  )}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 16px 0px 16px",
                    }}
                  >
                    {/* Render child ticket data if this is a child ticket item */}
                    {incident.isChildTicket ? (
                      <p style={{ fontSize: "14px", margin: 0 }}>
                        <strong>{incident.childTicketData?.requestType}</strong>{" "}
                        ticket{" "}
                        <strong style={styles.title}>
                          {incident.childTicketData?.childTicketTitle}
                        </strong>{" "}
                        has been created on{" "}
                        <strong style={{ lineHeight: "1.2" }}>
                          <NewFormattedDateTimeGrid
                            date={
                              incident.childTicketData?.relationCreatedDate ||
                              ""
                            }
                            showTime={true}
                            formatDate={formatDate}
                          />
                        </strong>{" "}
                        by{" "}
                        <strong>
                          {incident.childTicketData?.relationCreatedBy}
                        </strong>{" "}
                        {t("childTicketText", { ns: ["AllTickets"] })}{" "}
                        <strong>
                          {incident.childTicketData?.childTicketStatus}
                        </strong>{" "}
                        state.
                      </p>
                    ) : (
                      <p style={{ fontSize: "14px", margin: 0 }}>
                        The task{" "}
                        {shouldDisplayField(
                          incidents,
                          index,
                          "title",
                          incident.title
                        ) && (
                          <>
                            <strong style={styles.title}>
                              {incident.title}
                            </strong>{" "}
                            was initiated on{" "}
                          </>
                        )}
                        {shouldDisplayField(
                          incidents,
                          index,
                          "openedOn",
                          incident.openedOn
                        ) && (
                          <>
                            <strong style={{ lineHeight: "1.2" }}>
                              <NewFormattedDateTimeGrid
                                date={incident?.openedOn}
                                showTime={true}
                                formatDate={formatDate}
                              />
                            </strong>
                            .{" "}
                          </>
                        )}
                        {shouldDisplayField(
                          incidents,
                          index,
                          "assignedTo",
                          incident.assignedTo
                        ) && (
                          <>
                            and has been assigned to{" "}
                            <strong>
                              <em>{incident.assignedTo}</em>
                            </strong>
                            .{" "}
                          </>
                        )}
                        {incident.status === RESOLVED &&
                          shouldDisplayField(
                            incidents,
                            index,
                            "completedBy",
                            incident?.completedBy
                          ) && (
                            <>
                              The task was completed by{" "}
                              <strong>
                                <em>{incident?.completedBy}</em>
                              </strong>
                            </>
                          )}
                        {shouldDisplayField(
                          incidents,
                          index,
                          "ownerGroup",
                          incident.ownerGroup
                        ) && (
                          <>
                            The responsibility lies with the{" "}
                            <strong>
                              <em>{incident.ownerGroup}</em>
                            </strong>{" "}
                            group.
                          </>
                        )}
                        {/* Show child data inline only if there's exactly 1 child */}
                        {index === 0 && childData?.length === 1 && (
                          <span>
                            {" "}
                            <strong>{childData[0]?.requestType}</strong>{" "}
                            {t("ticketText", { ns: ["AllTickets"] })}{" "}
                            <strong>{childData[0]?.childTicketTitle}</strong>{" "}
                            {t("createdOnText", { ns: ["AllTickets"] })}{" "}
                            <strong>
                              <NewFormattedDateTimeGrid
                                date={childData[0]?.relationCreatedDate}
                                showTime={true}
                                formatDate={formatDate}
                              />
                            </strong>{" "}
                            by{" "}
                            <strong>{childData[0]?.relationCreatedBy}</strong>{" "}
                            {t("childTicketText", { ns: ["AllTickets"] })}{" "}
                            <strong>{childData[0]?.childTicketStatus}</strong>{" "}
                            state.
                          </span>
                        )}
                      </p>
                    )}

                    <button
                      type="button"
                      style={styles.expandButton(
                        incident?.taskData?.length === 0 &&
                          incident?.attachments?.length === 0
                      )}
                      onClick={() => toggleExpand(incident.id)}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "transparent")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "transparent")
                      }
                    >
                      {expandedItems[incident.id] ? (
                        <KeyboardArrowUpIcon />
                      ) : (
                        <KeyboardArrowDownIcon />
                      )}
                    </button>
                  </div>
                  <div style={{ display: "none" }}>
                    <div style={styles.mainDetails}>
                      <div style={styles.detailsGrid}>
                        <div className="d-none" style={styles.detailItem}>
                          <strong style={{ lineHeight: "1.2" }}>
                            {t("OpenedOn", { ns: ["AllTickets"] })} :
                          </strong>
                          <span style={{ lineHeight: "1.2" }}>
                            <NewFormattedDateTimeGrid
                              date={incident?.openedOn}
                              showTime={true}
                              formatDate={formatDate}
                            />
                          </span>
                        </div>
                        <div className="d-none" style={styles.detailItem}>
                          <strong style={{ lineHeight: "1.2" }}>
                            {t("Assigned", { ns: ["AllTickets"] })} :
                          </strong>
                          <em>{incident.assignedTo}</em>
                        </div>
                        <div className="d-none" style={styles.detailItem}>
                          <strong style={{ lineHeight: "1.2" }}>
                            {t("OwnerGroupName", { ns: ["AllTickets"] })} :
                          </strong>
                          <em>{incident.ownerGroup}</em>
                        </div>
                      </div>
                    </div>
                  </div>
                  {!incident.isChildTicket && expandedItems[incident.id] && (
                    <div style={styles.mainDetails}>
                      <div style={styles.detailsGrid}>
                        <div style={{ fontSize: "14px" }}>
                          {incident?.taskData?.map(
                            (item: any, i: number, allTaskData: any[]) => {
                              if (item.formVariableName === "RCAPath") {
                                return (
                                  <div
                                    key={i}
                                    style={{
                                      marginTop: "8px",
                                      marginBottom: "8px",
                                      display: "inline-block",
                                      width: "100%",
                                    }}
                                  >
                                    <div
                                      style={{
                                        maxWidth: "70%",
                                        transform: "scale(0.9)",
                                        transformOrigin: "top left",
                                      }}
                                    >
                                      <ContentViewer
                                        fieldPath={`rca-path-${incident.id}-${i}`}
                                        label={
                                          item.formVariableLabel?.replace(
                                            "*",
                                            ""
                                          ) || "RCA Path"
                                        }
                                        htmlContent={item.variableValue}
                                        documentTitle="RCA Body"
                                        onChange={() => {}}
                                        hasError={false}
                                        errorText=""
                                        isRequired={false}
                                        isDisabled={true}
                                      />
                                    </div>
                                  </div>
                                );
                              }

                              if (item.formVariableName === "Attended") {
                                const isAssetGroup =
                                  incident.taskData?.find(
                                    (x) =>
                                      x.formVariableName === "IsGroupedAsset"
                                  )?.variableValue === "Yes"
                                    ? true
                                    : false;
                                if (isAssetGroup) {
                                  return (
                                    <React.Fragment key={i}>
                                      <Typography
                                        sx={{
                                          color: colors.common.red,
                                          cursor: "pointer",
                                          textDecoration: "underline",
                                        }}
                                        onClick={() => {
                                          handleAttendedDrawerOpen(
                                            true,
                                            ticketId
                                          );
                                        }}
                                      >
                                        {t("ShowAttendedAssets", {
                                          ns: ["AllTickets"],
                                        })}
                                      </Typography>
                                      <AssetListDrawer
                                        open={isAttendedAssetsDrawerOpen}
                                        onClose={() =>
                                          handleAttendedDrawerOpen(false)
                                        }
                                        title={
                                          t("AttendedAssets", {
                                            ns: ["AllTickets"],
                                          }) as string
                                        }
                                        option={attendedAssetsList}
                                      />
                                    </React.Fragment>
                                  );
                                }
                              }

                              if (item.formVariableName === "UnAttended") {
                                const isAssetGroup =
                                  incident.taskData?.find(
                                    (x) =>
                                      x.formVariableName === "IsGroupedAsset"
                                  )?.variableValue === "Yes"
                                    ? true
                                    : false;
                                if (isAssetGroup) {
                                  return (
                                    <React.Fragment key={i}>
                                      <Typography
                                        sx={{
                                          color: "red",
                                          cursor: "pointer",
                                          textDecoration: "underline",
                                        }}
                                        onClick={() => {
                                          handleUnAttendedDrawerOpen(
                                            true,
                                            ticketId
                                          );
                                        }}
                                      >
                                        {t("ShowUnAttendedAssets", {
                                          ns: ["AllTickets"],
                                        })}
                                      </Typography>
                                      <AssetListDrawer
                                        open={isUnAttendedAssetsDrawerOpen}
                                        onClose={() =>
                                          handleUnAttendedDrawerOpen(false)
                                        }
                                        title={
                                          t("UnAttendedAssets", {
                                            ns: ["AllTickets"],
                                          }) as string
                                        }
                                        option={unAttendedAssetsList}
                                      />
                                    </React.Fragment>
                                  );
                                }
                              }

                              if (
                                item?.variableType === "TextArea" &&
                                item?.variableValue
                              ) {
                                return (
                                  <>
                                    <span key={i} style={{ display: "inline" }}>
                                      Set{" "}
                                      <strong style={{ lineHeight: "1.2" }}>
                                        {item.formVariableLabel.replace(
                                          "*",
                                          ""
                                        )}
                                      </strong>{" "}
                                      as{" "}
                                      <CustomTooltip
                                        value={
                                          <div
                                            className="display-rich-text"
                                            dangerouslySetInnerHTML={{
                                              __html: item?.variableValue ?? "",
                                            }}
                                          />
                                        }
                                        alwaysShow={true}
                                      >
                                        <Typography
                                          component="span"
                                          sx={{
                                            color: colors.common.red,
                                            cursor: "pointer",
                                            textDecoration: "underline",
                                            fontSize: "0.9rem",
                                          }}
                                        >
                                          {t("Value", {
                                            ns: ["AllTickets"],
                                          })}
                                        </Typography>
                                      </CustomTooltip>
                                      {i < allTaskData.length - 1 ? ", " : ""}
                                    </span>
                                  </>
                                );
                              }
                              // Regular rendering for all fields (including empty ones)
                              const isEmpty = isValueEmpty(item);
                              let value = null;

                              // Date fields
                              if (
                                !isEmpty &&
                                (item.formVariableName === "StartDate" ||
                                  item.formVariableName === "EndDate" ||
                                  item.formVariableName ===
                                    "WarrantyStartDate" ||
                                  item.formVariableName === "WarrantyEndDate")
                              ) {
                                value = (
                                  <NewFormattedDateTimeGrid
                                    date={item?.variableValue}
                                    showTime={false}
                                    formatDate={formatDate}
                                  />
                                );
                              }

                              // Approval field
                              else if (item.formVariableName === "Approval") {
                                value = item?.variableValue;
                              }

                              // Boolean fields
                              else if (
                                !isEmpty &&
                                item?.variableType === "Boolean"
                              ) {
                                value =
                                  item?.variableValue === "true" ||
                                  item?.variableValue === true
                                    ? "Yes"
                                    : "No";
                              }

                              // Object fields
                              else if (
                                !isEmpty &&
                                item?.variableType === "object"
                              ) {
                                if (Array.isArray(item?.variableValueInfo)) {
                                  value = item.variableValueInfo.join(", ");
                                } else if (
                                  typeof item?.variableValueInfo === "string"
                                ) {
                                  value = parseInlineFormatting(
                                    item.variableValueInfo
                                  );
                                } else {
                                  value = item?.variableValueInfo;
                                }
                              }

                              //default case
                              else if (!isEmpty) {
                                if (Array.isArray(item?.variableValue)) {
                                  value = item.variableValue.join(", ");
                                } else if (
                                  typeof item?.variableValue === "string"
                                ) {
                                  value = parseInlineFormatting(
                                    item.variableValue
                                  );
                                } else {
                                  value = item?.variableValue;
                                }
                              }

                              if (value) {
                                return (
                                  <span key={i} style={{ display: "inline" }}>
                                    Set{" "}
                                    <strong style={{ lineHeight: "1.2" }}>
                                      {item.formVariableLabel.replace("*", "")}
                                    </strong>{" "}
                                    as {value}
                                    {i < allTaskData.length - 1 ? ", " : ""}
                                  </span>
                                );
                              }
                            }
                          )}
                        </div>

                        {incident?.attachments?.map((item, i) => (
                          <div key={i}>
                            <strong>{item.createdBy}</strong> has added an
                            attachment{" "}
                            <a
                              style={{ color: colors.common.orange }}
                              href={
                                import.meta.env.VITE_API_URL.replace(
                                  "api/",
                                  ""
                                ) + item.filePath
                              }
                              target="_blank"
                              rel="download"
                            >
                              {item.fileName}
                            </a>{" "}
                            on{" "}
                            <strong>
                              {" "}
                              <NewFormattedDateTimeGrid
                                date={item.createdAt}
                                showTime={true}
                                formatDate={formatDate}
                              />
                            </strong>
                            {i < incident?.attachments?.length - 1 ? "," : "."}
                          </div>
                        ))}
                        <p></p>
                      </div>
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "1px 16px 0px 16px",
                    }}
                  >
                    <p style={{ color: colors.common.black }}>
                      {" "}
                      {incident.status === RESOLVED &&
                        !incident.isChildTicket &&
                        (() => {
                          const nextIncident = incidents[index - 1];

                          if (nextIncident && !nextIncident.isChildTicket) {
                            return (
                              <div
                                style={{
                                  fontSize: "14px",
                                  marginTop: "1px",
                                  padding: "0px 0",
                                  borderTop: `1px solid ${colors.grey[200]}`,
                                }}
                              >
                                <b>{incident.title}</b>
                                {""}
                                {incident.title === "Start Event"
                                  ? " is initiated and moved to "
                                  : " is resolved and moved to "}
                                <b>{nextIncident.title}</b> on{" "}
                                <NewFormattedDateTimeGrid
                                  date={incident.openedOn}
                                  showTime={true}
                                  formatDate={formatDate}
                                />
                              </div>
                            );
                          }
                          return null;
                        })()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

export default ActivityTab;
