import { SvgIconComponent } from "@mui/icons-material";
import WarningIcon from "@mui/icons-material/Warning";
import GradingIcon from "@mui/icons-material/Grading";
import BuildCircleIcon from "@mui/icons-material/BuildCircle";
import DisplaySettingsIcon from "@mui/icons-material/DisplaySettings";
import { useTranslation } from "react-i18next";

export interface Ticket {
  id: number;
  workflowId: number;
  title: string;
  icon: SvgIconComponent;
  description: string;
}

export type Tickets = Ticket[];

export const useTickets = () => {
  const { t } = useTranslation("TicketTypes");

  const TICKETS: Tickets = [
    {
      id: 1,
      workflowId: 3115,
      title: t("incident_management.title"),
      icon: WarningIcon,
      description: t("incident_management.description"),
    },
    {
      id: 2,
      workflowId: 3107,
      title: t("corrective.title"),
      icon: GradingIcon,
      description: t("corrective.description"),
    },
    {
      id: 3,
      workflowId: 2836,
      title: t("monitoring_control.title"),
      icon: DisplaySettingsIcon,
      description: t("monitoring_control.description"),
    },
    {
      id: 4,
      workflowId: 3101,
      title: t("maintenance_management.title"),
      icon: BuildCircleIcon,
      description: t("maintenance_management.description"),
    },
  ] as const;

  const getTicketByWorkflowId = (workflowId: number) =>
    TICKETS.find((ticket) => ticket.workflowId === workflowId);

  return { TICKETS, getTicketByWorkflowId };
};
