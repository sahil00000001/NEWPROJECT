import { Box, Typography, Card } from "@mui/material";
import logsHandler from "../handlers/logsHandler";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useTranslation } from "react-i18next";
import LogsTable from "./LogsTable";
import { useSelector } from "react-redux";

export default function Log({
  FieldName,
  query,
  id,
  initialFormData,
  Fromdetails,
  formatDate,
  showTooltip,
}: any) {
  const { t } = useTranslation();
  const { LogData, onCheckboxChange } = logsHandler({
    FieldName,
    query,
    id,
    initialFormData,
  });
  const workflowName = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );

  const columns = [
    { id: "taskName", label: "Task Name" },
    { id: "detail", label: "Details" },
    { id: "createdBy", label: "Created By" },
    { id: "createdOn", label: "Created On" },
    ...(workflowName?.workflowName === "Incident Management"
      ? [{ id: "published", label: "Published" }]
      : []),
  ];
  if (Fromdetails && LogData?.length === 0) {
    return null;
  }

  return (
    <Box sx={{ padding: Fromdetails ? "0px  15px" : "0px 0px 10px 0px" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          mb: 2,
          padding: "5px",
        }}
      >
        <AssignmentIcon sx={{ color: "text.primary" }} />
        <Typography sx={{ fontWeight: "bold" }}>
          {t("Logs", { ns: ["AllTickets"] })}
        </Typography>
      </Box>
      <Card
        sx={{
          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <Box component="div">
          <LogsTable
            data={LogData || []}
            columns={columns}
            formatDate={formatDate}
            onCheckboxChange={onCheckboxChange}
            showTooltip={showTooltip}
          />
        </Box>
      </Card>
    </Box>
  );
}
