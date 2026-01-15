import { useTranslation } from "react-i18next";
import { palette } from "../../theme/palette";
import PlannerHandler from "./handlers/planningTableHandler";
import {
  Box,
  Card,
  Container,
  Typography,
} from "@mui/material";
import CustomTable from "../../components/table/CustomTable";
import { useAssetGroupsStyles } from "./planningTableStyle";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import AdvancedFilterPlanningTable from "./components/AdvancedFilterPlanningTable";
import FilterDrawer from "../../components/FilterDrawer"; // ADDED: Import FilterDrawer
import { PAYLOAD } from "./constants/planningTableConstants";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

interface AppState {
  currentSiteId: string | number;
}
interface RootState {
  appState: AppState;
}

const Planner: React.FC = () => {
  const { t } = useTranslation(["planner", "common"]);
  const colors = palette();
  const classes = useAssetGroupsStyles();
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const {
    plannerTableInfo,
    breadcrumbs,
    filterDrawerOpen,
    setFilterDrawerOpen,
    advancedFilterValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
    handleTableChanges,
    frequencyOptions,
    statusOptions,
    hasPlannerPermission,
  } = PlannerHandler();
  const Navigate = useNavigate();
    if (!hasPlannerPermission.view) {
      Navigate("/unauthorized");
    }
  const convertArrayToString = (value: any): string | any => {
    if (Array.isArray(value)) {
      return value.join(",");
    }
    return value;
  };

  const closeFilterDrawer = React.useCallback(() => {
    setFilterDrawerOpen(false);
  }, [setFilterDrawerOpen]);


  const stableTableInfo = React.useMemo(() => {
    if (!plannerTableInfo) return plannerTableInfo;

    const exportPayload = {
      ...PAYLOAD,
      siteId: currentSiteId,
      advancedFilter: {
        ...advancedFilterValues,
        frequency: convertArrayToString(advancedFilterValues?.frequency),
        status: convertArrayToString(advancedFilterValues?.status),
        task: convertArrayToString(advancedFilterValues?.task),
        businessCritical: convertArrayToString(
          advancedFilterValues?.businessCritical
        ),
        statutory: convertArrayToString(advancedFilterValues?.statutory),
        statutoryCompliance: convertArrayToString(
          advancedFilterValues?.statutoryCompliance
        ),
      },
    };
    return {
      ...plannerTableInfo,
      manageAdvancedFilter: {
        ...plannerTableInfo.manageAdvancedFilter,
        handleFilterDrawer: () => setFilterDrawerOpen(true),
      },
      exportPayload,
    };
  }, [
    plannerTableInfo,
    setFilterDrawerOpen,
    currentSiteId,
    advancedFilterValues,
  ]);

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div className="site-container" onClick={(e) => e.stopPropagation()}>
          <div className="inner-container">
            <Typography className="title" sx={{ color: colors.common.main }}>
              {t("PlanningTable", { ns: ["planner"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={stableTableInfo}
                handleTableChanges={handleTableChanges}
              />
            </Box>
          </Card>
        </div>
      </Container>
      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <AdvancedFilterPlanningTable
          assetOptions={[]}
          defaultValues={advancedFilterValues}
          frequencyOptions={frequencyOptions}
          statusOptions={statusOptions}
          handleDrawerClose={closeFilterDrawer}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>
    </>
  );
};

export default Planner;
