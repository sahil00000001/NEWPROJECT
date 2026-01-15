import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import duration from "dayjs/plugin/duration";
import { styled } from "@mui/material";
import { Box, Card } from "@mui/material";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { FormData } from "../../constants/TicketsConstants";

dayjs.extend(utc);
dayjs.extend(duration);

const SideBarHandler = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const initialValue = useSelector((store: any) => store.TicketsState);
  const initialFormData: FormData = initialValue?.FormData;

  useEffect(() => {
    sessionStorage.setItem(
      "sidebarCollapsed",
      JSON.stringify(sidebarCollapsed)
    );
  }, [sidebarCollapsed]);

  const calculateTimeDifference = (date: string) => {
    if (!date) return "";

    const nowLocal = dayjs.utc();
    const taskDateLocal = dayjs.utc(date);
    const diffDuration = dayjs.duration(nowLocal.diff(taskDateLocal));

    const years = Math.floor(diffDuration.asYears());
    const months = diffDuration.months();
    const days = diffDuration.days();
    const hours = diffDuration.hours();
    const minutes = diffDuration.minutes();

    const timeParts = [];

    if (years > 0) {
      timeParts.push(`${years} ${years === 1 ? "Year" : "Years"}`);
    }

    if (months > 0) {
      timeParts.push(`${months} ${months === 1 ? "Month" : "Months"}`);
    }

    if (days > 0) {
      timeParts.push(`${days} ${days === 1 ? "Day" : "Days"}`);
    }

    if (hours > 0) {
      timeParts.push(`${hours} ${hours === 1 ? "Hr" : "Hrs"}`);
    }

    if (minutes > 0) {
      timeParts.push(`${minutes} ${minutes === 1 ? "Min" : "Mins"}`);
    }

    // If no time parts, show "0 Mins" as fallback
    if (timeParts.length === 0) {
      return "0 Mins";
    }

    return timeParts.join(" ");
  };
  const StyledSidebar = styled(Box)<{ collapsed: boolean }>(
    ({ theme, collapsed }) => ({
      background: "white",
      borderRight: `1px solid ${theme.palette.divider}`,
      transition: "all 0.3s ease",
      height: "100%",
      width: collapsed ? "60px" : "25%",
      minWidth: collapsed ? "60px" : "280px",
      maxWidth: collapsed ? "60px" : "320px",
      padding: collapsed ? theme.spacing(1, 0.5) : theme.spacing(2),
      overflowY: "auto",
      overflowX: "hidden",
      boxShadow: "2px 0 8px rgba(0, 0, 0, 0.1)",
      flexShrink: 0,
      "&::-webkit-scrollbar": {
        display: "none",
      },
      scrollbarWidth: "none",
      msOverflowStyle: "none",
      "@media (max-width: 768px)": {
        width: collapsed ? "60px" : "280px",
        minWidth: collapsed ? "60px" : "280px",
        maxWidth: collapsed ? "60px" : "280px",
      },
    })
  );

  const PriorityCard = styled(Card)(({ theme }) => ({
    marginBottom: theme.spacing(2),
    borderRadius: theme.spacing(1.5),
    background: "linear-gradient(135deg, #dbeafe 0%, #f3e8ff 100%)",
    border: "1px solid #c7d2fe",
  }));

  const AssignmentCard = styled(Card)(({ theme }) => ({
    marginBottom: theme.spacing(2),
    borderRadius: theme.spacing(1.5),
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  }));

  const TimeCard = styled(Card)(({ theme }) => ({
    marginBottom: theme.spacing(2),
    borderRadius: theme.spacing(1.5),
    background: "linear-gradient(135deg, #ecfdf5 0%, #f0fdfa 100%)",
    border: "1px solid #bbf7d0",
  }));

  const ActionsCard = styled(Card)(({ theme }) => ({
    marginBottom: theme.spacing(2),
    borderRadius: theme.spacing(1.5),
    background: "white",
    border: "1px solid #e2e8f0",
  }));

  return {
    calculateTimeDifference,
    StyledSidebar,
    PriorityCard,
    AssignmentCard,
    TimeCard,
    ActionsCard,
    sidebarCollapsed,
    setSidebarCollapsed,
    initialFormData,
  };
};

export default SideBarHandler;
