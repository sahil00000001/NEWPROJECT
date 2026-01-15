import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  IconButton,
  Collapse,
  Grid,
} from "@mui/material";
import {
  Build as BuildIcon,
  Warning as WarningIcon,
  ChevronRight as ChevronRightIcon,
  ExpandMore as ExpandMoreIcon,
  CropSquare as SquareIcon,
} from "@mui/icons-material";
import StatusChip from "../../../../../components/chips/TicketChip";
import {
  ApiTicket,
  ExpandedState,
  StatusColor,
  TicketDetails,
  TimelineItemData,
  TimelineItemProps,
} from "../../modal/AssetsInterface";
import { useTranslation } from "react-i18next";
// Utility Functions
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

const formatDateTime = (dateString: string | null): string => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const day = date.getDate();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  return `${day} - ${month} - ${year} `;
};

const getStatusColor = (status: string): StatusColor => {
  const statusLower = status.toLowerCase();
  if (statusLower === "inprogress" || statusLower === "in-progress") {
    return { bgcolor: "#fff3e0", color: "#f57c00" };
  } else if (statusLower === "cancelled") {
    return { bgcolor: "#ffebee", color: "#d32f2f" };
  } else if (statusLower === "resolved" || statusLower === "completed") {
    return { bgcolor: "#e8f5e9", color: "#2e7d32" };
  } else if (statusLower === "critical") {
    return { bgcolor: "#ffebee", color: "#d32f2f" };
  }
  return { bgcolor: "#e3f2fd", color: "#1976d2" };
};

// Determine ticket type from the type string
const getTicketType = (
  type: string
): "Maintenance" | "Incident" | "Reactive" | "Corrective" => {
  const typeLower = type.toLowerCase();
  if (typeLower.includes("incident")) return "Incident";
  if (typeLower.includes("reactive")) return "Reactive";
  if (typeLower.includes("corrective")) return "Corrective";
  return "Maintenance";
};

// Transform API data to Timeline format with type-specific details
const transformApiData = (apiData: ApiTicket[]): TimelineItemData[] => {
  return apiData.map((ticket) => {
    const ticketId = ticket.cardTitle.match(/#(\d+)/)?.[1] || "N/A";
    const statusColors = getStatusColor(ticket.ticketStatus);
    const ticketType = getTicketType(ticket.type);
    let details: TicketDetails;

    // Create type-specific details
    if (ticketType === "Maintenance") {
      details = {
        ticketType: "Maintenance",
        ticketId: ticketId,
        title: ticket.title,
        maintenanceImpact: ticket.maintenanceImpact || "-",
        creator: ticket.creator,
        createdDate: formatDateTime(ticket.openDate),
        targetStartDate: formatDateTime(ticket.startTarget),
        targetEndDate: formatDateTime(ticket.finishTarget),
        location: ticket.location,
        risk: ticket.risk,
        task: ticket.taskName,
        status: ticket.ticketStatus,
        type: ticket.type,
        sla: ticket.sla,
        owner: ticket.owner,
        ppmType: ticket.ppmType,
        closedDate: formatDateTime(ticket.closedDate),
      };
    } else if (ticketType === "Incident") {
      details = {
        ticketType: "Incident",
        ticketId: ticketId,
        incidentDescription: ticket.incidentDescription || ticket.title,
        title: ticket.title,
        creator: ticket.creator,
        createdDate: formatDateTime(ticket.openDate),
        closedDate: formatDateTime(ticket.closedDate),
        location: ticket.location,
        riskSeverity: ticket.severity || ticket.risk,
        task: ticket.taskName,
        status: ticket.ticketStatus,
        actualDate: ticket.actualDate || formatDateTime(ticket.openDate),
        actualTime: ticket.actualTime || "-",
        customerImpact: ticket.customerImpact || "-",
        areaOnSiteImpacted: ticket.areaOnSiteImpacted || "-",
        typeOfIncident: ticket.typeOfIncident || ticket.type,
        type: ticket.type,
      };
    } else if (ticketType === "Reactive") {
      details = {
        ticketType: "Reactive",
        ticketId: ticketId,
        title: ticket.title,
        location: ticket.location,
        description: ticket.description || ticket.title,
        status: ticket.ticketStatus,
        createdDate: formatDateTime(ticket.openDate),
        closedDate: formatDateTime(ticket.closedDate),
        areaOnSiteImpacted: ticket.areaOnSiteImpacted || "-",
        defectWarranty: ticket.defectWarranty || "-",
        task: ticket.taskName,
        creator: ticket.creator,
        type: ticket.type,
      };
    } else {
      // Corrective
      details = {
        ticketType: "Corrective",
        ticketId: ticketId,
        title: ticket.title,
        location: ticket.location,
        description: ticket.description || ticket.title,
        status: ticket.ticketStatus,
        areaOnSiteImpacted: ticket.areaOnSiteImpacted || "-",
        defectWarranty: ticket.defectWarranty || "-",
        createdDate: formatDateTime(ticket.openDate),
        closedDate: formatDateTime(ticket.closedDate),
        task: ticket.taskName,
        creator: ticket.creator,
        type: ticket.type,
      };
    }

    return {
      date: formatDate(ticket.date),
      rawDate: ticket.date,
      id: `#${ticketId}`,
      title: ticket.title,
      category: ticket.type,
      status: ticket.ticketStatus,
      statusColor: statusColors,
      icon: ticket.type.toLowerCase().includes("incident")
        ? "incident"
        : "maintenance",
      dotColor: "#1976d2",
      cardBg: "#ffff",
      cardBorder: "#f5f5f5",
      details: details,
    };
  });
};

// Detail Row Component
const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: "flex", mb: 2 }}>
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ width: 180, flexShrink: 0 }}
    >
      {label}:
    </Typography>
    <Typography variant="body2" fontWeight={500}>
      {value}
    </Typography>
  </Box>
);

// Render details based on ticket type
const TicketDetailsComponent = ({ details }: { details: TicketDetails }) => {
  if (details.ticketType === "Maintenance") {
    return (
      <Grid container spacing={3}>
        <Grid item xs={6}>
          <DetailRow label="Ticket ID" value={details.ticketId} />
          <DetailRow label="Title" value={details.title || "-"} />

          <DetailRow label="Creator" value={details.creator || "-"} />
          <DetailRow label="Created Date" value={details.createdDate || "-"} />
          <DetailRow
            label="Target Start Date"
            value={details.targetStartDate || "-"}
          />
          <DetailRow
            label="Target End Date"
            value={details.targetEndDate || "-"}
          />
        </Grid>

        <Grid item xs={6}>
          <DetailRow label="Owner Group" value={details.owner || "-"} />
          <DetailRow label="Location" value={details.location || "-"} />
          <DetailRow
            label="Risk Level"
            value={details.risk ? details.risk : "-"}
          />
          <DetailRow label="Task" value={details.task ? details.task : "-"} />
          <DetailRow label="SLA" value={details.sla ? details.sla : "-"} />
          <DetailRow
            label="PPM Type"
            value={details.ppmType ? details.ppmType : "-"}
          />
        </Grid>
      </Grid>
    );
  }

  if (details.ticketType === "Incident") {
    return (
      <Grid container spacing={3}>
        <Grid item xs={6}>
          <DetailRow label="Ticket ID" value={details.ticketId} />
          <DetailRow
            label="Incident Description"
            value={details.incidentDescription}
          />
          <DetailRow label="Title" value={details.title} />
          <DetailRow label="Creator" value={details.creator} />
          <DetailRow label="Created Date" value={details.createdDate} />
          <DetailRow label="Closed Date" value={details.closedDate} />
          <DetailRow label="Location" value={details.location} />
          <DetailRow label="Risk/Severity" value={details.riskSeverity} />
        </Grid>
        <Grid item xs={6}>
          <DetailRow label="Task" value={details.task} />
          <DetailRow label="Status" value={details.status} />
          <DetailRow label="Actual Date" value={details.actualDate} />
          <DetailRow label="Actual Time" value={details.actualTime} />
          <DetailRow label="Customer Impact" value={details.customerImpact} />
          <DetailRow
            label="Area on Site Impacted"
            value={details.areaOnSiteImpacted}
          />
          <DetailRow label="Type of Incident" value={details.typeOfIncident} />
        </Grid>
      </Grid>
    );
  }

  if (details.ticketType === "Reactive") {
    return (
      <Grid container spacing={3}>
        <Grid item xs={6}>
          <DetailRow label="Ticket ID" value={details.ticketId} />
          <DetailRow label="Title" value={details.title} />
          <DetailRow label="Location" value={details.location} />
          <DetailRow label="Description" value={details.description} />
          <DetailRow label="Status" value={details.status} />
        </Grid>
        <Grid item xs={6}>
          <DetailRow label="Created Date" value={details.createdDate} />
          <DetailRow label="Closed Date" value={details.closedDate} />
          <DetailRow
            label="Area on Site Impacted"
            value={details.areaOnSiteImpacted}
          />
          <DetailRow label="Defect/Warranty" value={details.defectWarranty} />
        </Grid>
      </Grid>
    );
  }

  // Corrective
  return (
    <Grid container spacing={3}>
      <Grid item xs={6}>
        <DetailRow label="Ticket ID" value={details.ticketId} />
        <DetailRow label="Title" value={details.title} />
        <DetailRow label="Location" value={details.location} />
        <DetailRow label="Description" value={details.description} />
        <DetailRow label="Status" value={details.status} />
      </Grid>
      <Grid item xs={6}>
        <DetailRow
          label="Area on Site Impacted"
          value={details.areaOnSiteImpacted}
        />
        <DetailRow label="Defect and Warranty" value={details.defectWarranty} />
        <DetailRow label="Created Date" value={details.createdDate} />
        <DetailRow label="Closed Date" value={details.closedDate} />
      </Grid>
    </Grid>
  );
};

// Timeline Item Component
const TimelineItem: React.FC<TimelineItemProps> = ({
  item,
  isExpanded,
  onToggle,
}) => {
  const getIcon = (): JSX.Element => {
    if (item.icon === "maintenance") {
      return <BuildIcon sx={{ color: "white", fontSize: 20 }} />;
    } else if (item.icon === "asset") {
      return <SquareIcon sx={{ color: "white", fontSize: 20 }} />;
    } else {
      return <WarningIcon sx={{ color: "white", fontSize: 20 }} />;
    }
  };

  const getIconBg = (): string => {
    if (item.icon === "incident") return "#ef5350";
    if (item.icon === "asset") return "#9e9e9e";
    return "#1976d2";
  };

  return (
    <Box sx={{ position: "relative", mb: 4 }}>
      <Typography
        variant="body2"
        sx={{
          position: "absolute",
          left: -130,
          top: 20,
          fontWeight: 500,
          color: "#333",
          fontSize: "0.875rem",
        }}
      >
        {item.date}
      </Typography>

      <Box
        sx={{
          position: "absolute",
          left: -32,
          top: 20,
          width: 15,
          height: 15,
          borderRadius: "50%",
          bgcolor: item.dotColor,
          border: "3px solid white",
          zIndex: 1,
        }}
      />

      <Card
        sx={{
          bgcolor: item.cardBg,
          border: `1px solid ${item.cardBorder}`,
          boxShadow: 1,
          "&:hover": {
            boxShadow: 4,
          },
        }}
      >
        <CardContent
          sx={{
            p: 1.5,
            "&:last-child": { pb: 2.5 },
            cursor: "pointer",
          }}
          onClick={onToggle}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1,
                bgcolor: getIconBg(),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 2,
                flexShrink: 0,
              }}
            >
              {getIcon()}
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography variant="body1" fontWeight={600} sx={{ mb: 0.5 }}>
                {item.id} - {item.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {item.category} Ticket
              </Typography>
            </Box>

            <StatusChip status={item.status} />

            <IconButton size="small">
              {isExpanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
            </IconButton>
          </Box>
        </CardContent>

        <Collapse in={isExpanded}>
          <Box
            sx={{
              px: 2.5,
              pb: 2.5,
              pt: 1,
              bgcolor: "white",
              borderTop: `1px solid ${item.cardBorder}`,
            }}
          >
            <TicketDetailsComponent details={item.details} />
          </Box>
        </Collapse>
      </Card>
    </Box>
  );
};

// Main Timeline Component
const Timeline = ({
  timelineData,
  timelineLoading,
}: {
  timelineData: ApiTicket[];
  timelineLoading: boolean;
}) => {
  const [expanded] = useState<boolean>(true);
  const [expandedItems, setExpandedItems] = useState<ExpandedState>({});
  const { t } = useTranslation(["common", "assetregister"]);
  const processedData = useMemo(() => {
    if (!timelineData || timelineData.length === 0) return {};
    const sortedApiData = [...timelineData].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
    const transformed = transformApiData(sortedApiData);
    const grouped: { [year: string]: TimelineItemData[] } = {};
    transformed.forEach((item) => {
      const year = item.date.split(", ")[1];
      if (!grouped[year]) {
        grouped[year] = [];
      }
      grouped[year].push(item);
    });

    return grouped;
  }, [timelineData]);

  const toggleItem = (key: string): void => {
    setExpandedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Show loading state
  if (timelineLoading) {
    return (
      <Box sx={{ mx: "auto", p: 4, textAlign: "center" }}>
        <Typography variant="body1">
          {t("timelineLoading", { ns: ["assetregister"] })}
        </Typography>
      </Box>
    );
  }

  if (!timelineData || timelineData.length === 0) {
    return (
      <Box sx={{ mx: "auto", p: 4, textAlign: "center" }}>
        <Typography variant="body1">
          {" "}
          {t("noTimelineFound", { ns: ["assetregister"] })}
        </Typography>
      </Box>
    );
  }

  const sortedYears = Object.keys(processedData).sort(
    (a, b) => parseInt(b) - parseInt(a)
  );

  return (
    <Box sx={{ mx: "auto", p: 1 }}>
      <Collapse in={expanded}>
        {sortedYears.map((year) => (
          <Box key={year}>
            <Box sx={{ mb: 2, ml: 5 }}>
              <Chip
                label={year}
                sx={{
                  bgcolor: "#ffe4e1",
                  color: "#d32f2f",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  borderRadius: 1,
                  width: "80px",
                }}
              />
            </Box>

            <Box sx={{ position: "relative", pl: 14.4 }}>
              <Box
                sx={{
                  position: "absolute",
                  left: 90,
                  top: 0,
                  bottom: 0,
                  width: 2,
                  bgcolor: "#e0e0e0",
                }}
              />

              {processedData[year].map((item, index) => {
                const itemKey = `${year}-${index}`;
                return (
                  <TimelineItem
                    key={itemKey}
                    item={item}
                    isExpanded={expandedItems[itemKey] || false}
                    onToggle={() => toggleItem(itemKey)}
                  />
                );
              })}
            </Box>
          </Box>
        ))}
      </Collapse>
    </Box>
  );
};

export default Timeline;
