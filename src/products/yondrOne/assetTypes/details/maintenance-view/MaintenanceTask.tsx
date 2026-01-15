import React from "react";
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
  styled,
  Drawer,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";
import { useSelector } from "react-redux";

import "./MaintenanceTask.scss";
import MaintenanceTaskHandler from "./handlers/MaintenanceTaskHandler";
import { TASKGROUP, TASKLIST } from "./constants/ManagementConstant";
import { useMaintenanceTaskStyles } from "./MaintenanceTaskStyles";
import MaintenanceTasks from "../task-list/MaintenanceTasks";
import TaskGroup from "../task-group/TaskGroup";
import TaskGroupForm from "../task-group/components/TaskGroupForm";
import TaskListForm from "../task-list/components/TaskListForm";
import CustomSeparator from "../../../../../components/BreadCrumbs/Breadcrumbs";
import { LIST_PAYLOAD } from "../task-group/constants/TaskGroupConstants";
import { Task_Group_List } from "../task-group/providers/TaskGroupProvider";
import { MAINTENANCE_TASK_PAYLOAD } from "../task-list/constants/TaskListConstants";
import { postMaintenanceTask } from "../task-list/providers/TaskListProvider";

const MaintenanceTask: React.FC = () => {
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));
  const { t } = useTranslation(["common", "maintenanceTasks"]);

  const {
    breadcrumbs,
    selectedTab,
    handleChange,
    initialValue,
    drawerOpen,
    setDrawerOpen,
    handleAdd,
  } = MaintenanceTaskHandler();
  const defaultSite = useSelector((store: any) => store.appState);
  const classes = useMaintenanceTaskStyles();

  return (
    <>
      <Container className={classes.maintenanceTaskContainer} component="div">
        <div className="">
          <Box>
            <div className={classes.innerContainer}>
              <Typography className="glossaryTitle">
                {t("MaintenanceTasks", { ns: ["common", "maintenanceTasks"] })}
              </Typography>
              {selectedTab === TASKLIST ? (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleAdd(true)}
                  className="addButton"
                >
                  {t("AddTaskList", { ns: ["maintenanceTasks"] })}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleAdd(true)}
                  className="addButton"
                >
                   {t("AddTaskGroup", { ns: ["maintenanceTasks"] })}
                </Button>
              )}
            </div>
            <CustomSeparator data={breadcrumbs} />
            <Box className={classes.maintenanceTaskBread}>
              <Tabs
                value={selectedTab}
                onChange={handleChange}
                classes={{ indicator: classes.tabsIndicator }}
              >
                <Tab
                  label={t("TASKLIST", { ns: ["maintenanceTasks"] })}
                  value={TASKLIST}
                  className={
                    selectedTab === TASKLIST
                      ? classes.selectedTab
                      : classes.normalTab
                  }
                />
                <Tab
                  label={t("TASKGROUP", { ns: ["maintenanceTasks"] })}
                  value={TASKGROUP}
                  className={
                    selectedTab === TASKGROUP
                      ? classes.selectedTab
                      : classes.normalTab
                  }
                />
              </Tabs>
              <Box>
                {selectedTab === TASKLIST && <MaintenanceTasks />}
                {selectedTab === TASKGROUP && <TaskGroup />}
              </Box>
            </Box>
            <CustomDrawer
              anchor={"right"}
              open={drawerOpen}
              onClose={(_, reason) => {
                if (reason !== "backdropClick") {
                }
              }}
            >
              {selectedTab === TASKLIST ? (
                <TaskListForm defaultValues={initialValue}
                handleDrawerClose={() => setDrawerOpen(false)}
                updateList={() => {
                  let payload = MAINTENANCE_TASK_PAYLOAD;
                  payload.siteName = defaultSite?.defaultSite;
                  postMaintenanceTask(payload);
                }}/>
              ) : (
                <TaskGroupForm
                  defaultValues={initialValue}
                  handleDrawerClose={() => setDrawerOpen(false)}
                  updateList={() => {
                    let payload = LIST_PAYLOAD;
                    payload.siteName = defaultSite?.defaultSite;
                    Task_Group_List(payload);
                    //  getUsersList()
                  }}
                />
              )}
            </CustomDrawer>
          </Box>
        </div>
      </Container>
    </>
  );
};

export default MaintenanceTask;
