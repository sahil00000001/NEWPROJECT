import {
  Box,
  Card,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Button,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";

import { palette } from "../../../../../theme/palette";

import ChildAssets from "./ChildAssets";
import PlannedTasks from "./PlannedTasks";
import AssetRelations from "./AssetRelations";

import AssetDetailsHandler from "./../../handlers/details/AssetDetailsHandler";
import ChildAssetsHandler from "../../handlers/details/ChildAssetsHandler";
import PlannedTasksHandler from "../../handlers/details/PlannedTasksHandler";

import { AccordionSectionProps } from "../../modal/AssetsInterface";
import Timeline from "./AssetTimeline";
import AllTickets from "./AllTickets";
import AllTicketsHandler from "../../handlers/details/AllTicketsHandler";
import AssetManagementUI from "./AssetGrid";
import TimelineIcon from "@mui/icons-material/Timeline";
import SensorsIcon from "@mui/icons-material/Sensors";
import DatasetIcon from "@mui/icons-material/Dataset";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import AlarmOnIcon from "@mui/icons-material/AlarmOn";
import { useConfig } from "../../../../../config/ConfigProvider";
import DataPoints from "./DataPoints";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const RootContainer = styled(Box)(({}) => ({
  display: "flex",
  flexDirection: "column",
  position: "relative",
  inset: 0,
  overflowY: "scroll",
  height: "calc(100% - 100px)",
}));

const ContentWrapper = styled(Box)(({}) => ({
  backgroundColor: palette().grey[100],
}));

const ScrollArea = styled(Box)(({}) => ({
  position: "absolute",
  top: 20,
  left: 20,
  right: 20,
  bottom: 20,
}));

const SectionCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.palette.common.white,
  borderRadius: "10px",
  marginBottom: "20px",
  boxShadow: "none",
  border: `1px solid #DDE6ED`,
}));

const StyledAccordion = styled(Accordion)(({ theme }) => ({
  backgroundColor: theme.palette.common.white,
  borderRadius: "10px",
  boxShadow: "none",
  "&:before": {
    display: "none",
  },
}));

const StyledAccordionSummary = styled(AccordionSummary)(({}) => ({
  padding: "12px 16px",
  minHeight: "48px !important",
  backgroundColor: "#DDE6ED",
  "&.Mui-expanded": {
    minHeight: "48px !important",
  },
  "& .MuiAccordionSummary-content": {
    margin: "0 !important",
    alignItems: "center",
    gap: "8px",
  },
}));

const HeaderContent = styled(Box)({
  display: "flex",
  alignItems: "center",
  gap: "8px",
  width: "100%",
});

const IconWrapper = styled(Box)({
  display: "flex",
  alignItems: "center",
  fontSize: "18px",
  color: "#FA4616",
});

const HeaderButton = styled(Button)({
  marginLeft: "auto",
  marginRight: "8px",
  textTransform: "none",
  minWidth: "auto",
  padding: "4px 12px",
  fontSize: "14px",
});

interface ExtendedAccordionSectionProps extends AccordionSectionProps {
  id?: string;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
}

const AccordionSection: React.FC<ExtendedAccordionSectionProps> = ({
  id,
  title,
  count,
  onExpand,
  children,
  icon,
  headerAction,
  defaultExpanded,
}) => (
  <SectionCard id={id} sx={{ scrollBehavior: "smooth" }}>
    <StyledAccordion onClick={onExpand} defaultExpanded={defaultExpanded}>
      <StyledAccordionSummary expandIcon={<ExpandMoreIcon />}>
        <HeaderContent>
          {icon && <IconWrapper>{icon}</IconWrapper>}
          <Typography variant="body1" fontWeight={500}>
            {title}
            {typeof count === "number" && ` (${count})`}
          </Typography>
          {headerAction && (
            <Box onClick={(e) => e.stopPropagation()}>{headerAction}</Box>
          )}
        </HeaderContent>
      </StyledAccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </StyledAccordion>
  </SectionCard>
);

const AssetDetails: React.FC = () => {
  const { t } = useTranslation(["common", "assetregister"]);

  const {
    id,
    items,
    breadcrumbs,
    setOpenChildAssets,
    setOpenPlannedTask,
    setOpenAssetRelations,
    assetRelationData,
    noRelationsFound,
    setOpenTimelinetab,
    setOpenDataPoints,
    timelineData,
    timelineLoading,
    defaultSite,
    currencySymbol,
    formatDate,
  } = AssetDetailsHandler();

  const urlLocation = useLocation();
  const expandSectionId = urlLocation.hash.slice(1);
  const { childAssetCount } = ChildAssetsHandler({ runEffects: true });
  const { plannedTasksCount } = PlannedTasksHandler({ runEffects: true });
  const { allTicketsCount } = AllTicketsHandler({ runEffects: true });

  useEffect(() => {
    requestAnimationFrame(() => {
      const el = document.getElementById(expandSectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const { config } = useConfig();
  const handleTimelineAction = () => {
    window.open(
      config.assetLiveViewUrl +
        items?.assetName +
        "&siteName=" +
        defaultSite?.defaultSite,
      "_blank"
    );
  };
  return (
    <RootContainer>
      <ContentWrapper>
        <ScrollArea>
          <AssetManagementUI
            breadcrumbs={breadcrumbs}
            items={items}
            defaultSite={defaultSite}
            currencySymbol={currencySymbol}
            formatDate={formatDate}
          />
          {/* Child Assets */}
          <AccordionSection
            title={t("childAssets", { ns: ["assetregister"] })}
            count={childAssetCount}
            onExpand={() => setOpenChildAssets(true)}
            icon={<DatasetIcon />}
          >
            <ChildAssets />
          </AccordionSection>
          {/* Planned Tasks */}
          <AccordionSection
            title={t("forecastTasks", { ns: ["assetregister"] })}
            count={plannedTasksCount}
            onExpand={() => setOpenPlannedTask(true)}
            icon={<AlarmOnIcon />}
          >
            <PlannedTasks />
          </AccordionSection>
          {/* All tickets */}
          <AccordionSection
            title={t("All Tickets", { ns: ["assetregister"] })}
            count={allTicketsCount}
            onExpand={() => setOpenPlannedTask(true)}
            icon={<ConfirmationNumberIcon />}
          >
            <AllTickets />
          </AccordionSection>

          {/* Asset Timeline */}
          <AccordionSection
            title={t("AssetTimeline", { ns: ["assetregister"] })}
            onExpand={() => setOpenTimelinetab(true)}
            icon={<TimelineIcon />}
          >
            <Timeline
              timelineLoading={timelineLoading}
              timelineData={timelineData}
            />
          </AccordionSection>

          {/* Asset Data Points */}
          <AccordionSection
            id={"data-points-section"}
            title={t("dataPoints", { ns: ["assetDetails"] })}
            onExpand={() => setOpenDataPoints(true)}
            icon={<SensorsIcon />}
            defaultExpanded={
              expandSectionId.toLowerCase() === "data-points-section"
            }
          >
            <DataPoints assetId={id} />
          </AccordionSection>

          {/* Asset Relations */}
          <AccordionSection
            title={t("Asset Relations", { ns: ["assetregister"] })}
            onExpand={() => setOpenAssetRelations(true)}
            icon={<AccountTreeIcon />}
            headerAction={
              <HeaderButton
                variant="contained"
                size="small"
                sx={{
                  backgroundColor: "#FA4616",
                  fontSize: "12px",
                  "&:hover": {
                    backgroundColor: "#FA4616",
                    transform: "scale(1.05)",
                    boxShadow: "0 4px 8px rgba(250, 70, 22, 0.3)",
                  },
                  transition: "all 0.3s ease",
                }}
                onClick={handleTimelineAction}
              >
                Asset Live View
              </HeaderButton>
            }
          >
            <AssetRelations
              assetRelationData={assetRelationData}
              noRelationsFound={noRelationsFound}
            />
          </AccordionSection>
        </ScrollArea>
      </ContentWrapper>
    </RootContainer>
  );
};

export default AssetDetails;
