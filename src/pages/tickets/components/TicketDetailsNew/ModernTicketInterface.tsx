import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Drawer,
  SelectChangeEvent,
  // Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import Header from "./Header";
// import Sidebar from "./Sidebar";
import MainContent from "./main/MainContent";
import TicketsDetailshandlers from "../../handlers/TicketsDetailshandlers";
import AssignUserModal from "../AssingUserModal";
import AddTaskAttachmentModal from "../AddTaskAttachmentModal";
import AddLogsModal from "../AddLogsModal";
import { useSelector, useDispatch } from "react-redux";
import { setIsOpenAssetListModal } from "../../redux/TicketsRedux";
import AddLinksModal from "../AddLinksModal";
import AssetDrawer from "./AssetDrawer";
import TaskListDrawer from "./TaskListDrawer";
import AssetDrawerHandler from "../../handlers/ticketDetailsNewHandler/AssetDrawerHandler";
import { TICKET_VARIABLES } from "../../constants/TicketsConstants";
// import { palette } from "../../../../theme/palette";
// import { useThemeContext } from "../../../../theme/ThemeProvider";
import { t } from "i18next";
import BpmnPopUp from "../../../newTicket/components/BpmnPopUp";
import DrawerTab from "../../Utilities/DrawerTab";
import AssetListDrawer from "./main/AssetListDrawer";
import StickyAction from "./StickyAction";
import Sidecarriage from "./Sidecarriage";
import TaskListDrawerHandler from "../../handlers/ticketDetailsNewHandler/TaskListDrawerHandler";
import PlannerTaskChangesDrawer from "./PlannerTaskChangesDrawer";
import { RootState } from "../../../../store/Store";

// Types
interface FormData {
  reportedBy: string;
  onBehalfOf: string;
  reportedDate: string;
  reportedTime: string;
  actualDate: string;
  actualTime: string;
  areaImpacted: string;
  other: string;
  loadImpact: string;
  hseIncident: string;
  details: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  pendingTask?: {
    taskId: string;
    assignee: string;
    taskGroupName: string;
  };
}

// Styled components
const GradientBox = styled(Box)(() => ({
  background: "#ffff",
  // overflow: "scroll",
  // height: "100vh",
}));

const ModernTicketInterface: React.FC = () => {
  // const colors = palette();
  const dispatch = useDispatch();
  const initialValue = useSelector((store: RootState) => store.TicketsState);
  const defaultSite = useSelector((store: RootState) => store.appState);
  const initialFormData: FormData = initialValue?.FormData;
  // const { mode } = useThemeContext();
  // const currentTheme = colors.TabSection[mode] || colors.TabSection.default;
  const taskStatus = useSelector(
    (store: RootState) => store.TicketsState?.TicketTimeline
  );

  const {
    cardDatamain,
    getWorkflowTaskDetails,
    getTicketsList,
    handleOpenAddLogsModal,
    isAddLogsModalOpen,
    handleCloseAddLogsModal,
    isAddTaskAttachmentModalOpen,
    handleCloseAddTaskAttachmentModal,
    handleTaskAttachmentModal,
    handleAssignUserModalClose,
    openModal,
    assignUserPayload,
    selectedUser,
    setSelectedUser,
    userList,
    getUsersList,
    isAddLinksModalOpen,
    handleCloseAddLinksModal,
    handleOpenAddLinksModal,
    id,
    open,
    setOpen,
    handleConfirm,
    handleConfirmDefer,
    localFormValues,
    EditTicketTitle,
    // isActiveTabInRange,
    setIsOpenWorkflowModal,
    isOpenWorkflowModal,
    handleOpenWorkflowModal,
    isOpenModaltaskList,
    handleOpenPlannerTaskModal,
    isOpenPlannerTaskModal,
    setIsOpenPlannerTaskModal,
    setIsOpenModaltaskList,
    // gettaskListData,
    tasklistData,
    getAssetListData,
    resolvedTask,
    riskTypevalue,
    formatDate,
    openDefer,
    setOpenDefer,
  } = TicketsDetailshandlers();
  const {
    handleOpenAssetsModal,
    handleCloseAssetsModal,
    isOpenAssetsModal,
    getRotatedButtonSx,
  } = AssetDrawerHandler();
  const {
    isOpenTaskListModal,
    handleOpenTaskListModal,
    handleCloseTaskListModal,
    taskListData,
    getTaskList,
  } = TaskListDrawerHandler();

  const [activeTab, setActiveTab] = useState<string>("pending");
  const [formData, setFormData] = useState<FormData>({
    reportedBy: "aman@podtech.com",
    onBehalfOf: "",
    reportedDate: "2024-11-28",
    reportedTime: "11:00",
    actualDate: "",
    actualTime: "",
    areaImpacted: "",
    other: "",
    loadImpact: "No",
    hseIncident: "No",
    details: "",
    priority: "Medium",
  });
  const selectedAssetvalue = useSelector(
    (state: RootState) => state.TicketsState.selectedAsset
  );
  const isOpenModalassetList = useSelector(
    (state: RootState) => state.TicketsState.isOpenAssetListModal
  );
  const assetlistData = useSelector(
    (state: RootState) => state.TicketsState.assetListData
  );
  const cardDatamainState = useSelector(
    (state: RootState) => state.TicketsState.cardDatamainState
  );

  // Event handlers
  const handleTabChange = (_event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  // Wrapper function to pass localFormValues directly to getTaskList
  const handleGetTaskList = () => {
    getTaskList(localFormValues);
  };

  const handleFormChange =
    (field: keyof FormData) =>
    (
      event:
        | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
        | SelectChangeEvent
    ) => {
      setFormData((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const handleSaveChanges = (title: string) => {
    EditTicketTitle(title);
    // Add your save logic here
  };

  const handleSaveDraft = () => {
    console.log("Save draft clicked", formData);
    // Add your save draft logic here
  };

  const handleSettingsClick = () => {
    console.log("Settings clicked");
    // Add your settings logic here
  };

  const handleSubmit = () => {
    console.log("Submit clicked", formData);
    // Add your submit logic here
  };

  const handleCancel = () => {
    console.log("Cancel clicked");
    // Add your cancel logic here
  };

  useEffect(() => {
    if (id) {
      getWorkflowTaskDetails(id);
      getTicketsList(defaultSite?.defaultSite);
    }
  }, []);

  const CustomDrawer = styled(Drawer)(() => ({
    flexShrink: 0,
    zIndex: 99999,
    "& .MuiDrawer-paper": {
      padding: "0px",
      width: "75%",
      minWidth: "400px",
      maxWidth: "900px",
      borderRadius: "8px",
      height: "calc(100vh - 28px) !important",
      maxHeight: "calc(100vh - 93px) !important",
      marginTop: "65px",
    },
  }));

  return (
    <GradientBox>
      {/* Header - Sticky at top */}
      <Box
        sx={{
          position: { xs: "static", md: "sticky" },
          top: { xs: 0, md: 0 },
          zIndex: { xs: "auto", md: 100 },
          backgroundColor: { xs: "transparent", md: "white" },
          boxShadow: { xs: "none", md: "0 2px 8px rgba(0, 0, 0, 0.1)" },
        }}
      >
        <Header
          defaultSite={defaultSite?.defaultSite}
          ticketId={`${id}`}
          ticketTitle={cardDatamain?.title}
          createdBy={cardDatamain?.creator}
          createdDate={cardDatamain?.createdOn}
          priority={cardDatamain?.status}
          onSaveChanges={handleSaveChanges}
          onSettingsClick={handleSettingsClick}
          open={open}
          setOpen={setOpen}
          openDefer={openDefer}
          setOpenDefer={setOpenDefer}
          handleConfirm={handleConfirm}
          handleConfirmDefer={handleConfirmDefer}
          EditTicketTitle={EditTicketTitle}
          formatDate={formatDate}
        />
      </Box>
      {cardDatamain?.workflowName === TICKET_VARIABLES.AssetApproval && (
        <Button
          variant="outlined"
          color="warning"
          onClick={handleOpenAssetsModal}
          sx={getRotatedButtonSx(200)}
        >
          <span className="rotated-text">ASSETS</span>
        </Button>
      )}

      <></>

      <Box
        display="flex"
        sx={{
          minHeight: { xs: "auto", md: "auto" },
          maxHeight: { xs: "none", md: "none" },
          alignItems: { xs: "stretch", md: "flex-start" },
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: 0, md: 0 },
          overflow: { xs: "visible", md: "visible" },
          // position: "relative",
        }}
      >
        {/* Scrollable Container for Main Content and Side Carriage */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            width: { xs: "100%", md: "100%" },
            height: { xs: "auto", md: "calc(100vh - 200px)" },
            maxHeight: { xs: "calc(100vh - 200px)", md: "calc(100vh - 200px)" },
            overflowY: { xs: "auto", md: "auto" },
          }}
        >
          {/* Main Content - Natural Height */}
          <Box
            sx={{
              width: { xs: "100%", md: "75%" },
              flex: { xs: "none", md: 1 },
              order: { xs: 1, md: 1 },
              // height: "auto",
              // maxHeight: "none",
              // overflowY: "visible",
              // overflowX: "hidden",
              // position: "relative",
              // zIndex: 1,
            }}
          >
            <MainContent
              activeTab={activeTab}
              onTabChange={handleTabChange}
              formData={formData}
              onFormChange={handleFormChange}
              onSaveDraft={handleSaveDraft}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              cardDatamain={cardDatamain}
              localFormValues={localFormValues}
              ticketId={`${id}`}
              initialFormData={initialFormData}
              formatDate={formatDate}
              resolvedTask={resolvedTask}
            />
          </Box>

          {/* Side Carriage - Scrollable */}
          <Box
            sx={{
              width: { xs: "100%", md: "25%" },
              flexShrink: { xs: 0, md: 0 },
              borderRight: { xs: "none", md: "1px solid #e0e0e0" },
              borderTop: { xs: "1px solid #e0e0e0", md: "none" },
              order: { xs: 2, md: 2 },
              display: { xs: "block", md: "block" },
              paddingBottom: { xs: 4, md: 0 },
              marginBottom: { xs: 4, md: 0 },
              position: "relative",
            }}
          >
            <Sidecarriage
              selectedUser={selectedUser}
              riskTypevalue={riskTypevalue}
              formatDate={formatDate}
            />
          </Box>
        </Box>

        {/* Sticky Action - Fixed position on right side in desktop */}
        <Box
          sx={{
            width: { xs: "100%", sm: "100%", md: "5%" },
            order: { xs: 3, md: 3 },
            // position: { xs: "fixed", sm: "fixed", md: "fixed" },

            bottom: { xs: 0, sm: 0, md: "auto" },
            left: { xs: 0, sm: 0, md: "auto" },
            right: { xs: 0, sm: 0, md: 0 },
            // zIndex: { xs: 1000, sm: 1000, md: 50 },
            backgroundColor: { xs: "white", sm: "white", md: "white" },
            borderTop: {
              xs: "1px solid #e0e0e0",
              sm: "1px solid #e0e0e0",
              md: "none",
            },
            borderLeft: {
              xs: "none",
              sm: "none",
              md: "1px solid #e0e0e0",
            },
            boxShadow: {
              xs: "0 -2px 10px rgba(0,0,0,0.1)",
              sm: "0 -2px 10px rgba(0,0,0,0.1)",
              md: "2px 0 8px rgba(0,0,0,0.1)",
            },
            padding: { xs: "8px 16px", sm: "12px 20px", md: 0 },
            height: { xs: "auto", sm: "auto", md: "calc(100vh - 120px)" },
            maxHeight: { xs: "auto", sm: "auto", md: "calc(100vh - 120px)" },
            overflowY: { xs: "visible", sm: "visible", md: "auto" },
          }}
        >
          <StickyAction
            handleTaskAttachmentModal={handleTaskAttachmentModal}
            handleOpenAddLogsModal={handleOpenAddLogsModal}
            handleOpenAddLinksModal={handleOpenAddLinksModal}
            handleOpenWorkflowModal={handleOpenWorkflowModal}
            handleOpenTaskListModal={handleOpenTaskListModal}
            handleOpenPlannerTaskModal={handleOpenPlannerTaskModal}
            handleOpenAssetListModal={() => {
              getAssetListData();
            }}
            cardDatamain={cardDatamain}
            getUsersList={getUsersList}
            selectedUser={selectedUser}
            handleOpenAssetsModal={handleOpenAssetsModal}
            getTaskList={handleGetTaskList}
            workflowName={cardDatamainState?.workflowName}
            // setSelectedUser={setSelectedUser}
            // userList={userList}
          />
        </Box>
      </Box>
      <AddLogsModal
        cardDatamain={initialFormData}
        open={isAddLogsModalOpen}
        handleClose={handleCloseAddLogsModal}
      />
      <AddTaskAttachmentModal
        taskId={initialFormData?.pendingTask?.taskId}
        open={isAddTaskAttachmentModalOpen}
        handleClose={handleCloseAddTaskAttachmentModal}
      />
      <AssignUserModal
        open={openModal}
        handleClose={handleAssignUserModalClose}
        defaultValues={assignUserPayload}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        userListing={userList}
        getUsersList={getUsersList}
      />
      <AddLinksModal
        cardDatamain={initialFormData}
        open={isAddLinksModalOpen}
        handleClose={handleCloseAddLinksModal}
      />
      <Drawer
        anchor="right"
        open={isOpenWorkflowModal}
        onClose={() => setIsOpenWorkflowModal(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "75%",
            backgroundColor: "#fff",
            padding: "20px",
            height: "96vh",
          },
        }}
      >
        {cardDatamain?.workflowFilePath && (
          <BpmnPopUp
            workflowFilePath={cardDatamain.workflowFilePath}
            isOpen={isOpenWorkflowModal}
            handleClose={() => setIsOpenWorkflowModal(false)}
            taskStatusData={taskStatus}
          />
        )}
      </Drawer>
      <Drawer
        anchor="right"
        open={isOpenPlannerTaskModal}
        onClose={() => setIsOpenPlannerTaskModal(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "45%",
            backgroundColor: "#fff",
            padding: "20px",
            height: "calc(100vh - 28.5px)",
          },
        }}
      >
        <PlannerTaskChangesDrawer
          handleClose={() => setIsOpenPlannerTaskModal(false)}
        />
      </Drawer>
      <CustomDrawer
        anchor="right"
        open={isOpenAssetsModal}
        onClose={handleCloseAssetsModal}
        sx={{
          "& .MuiDrawer-paper": {
            padding: "20px",
          },
        }}
      >
        <AssetDrawer
          isOpen={isOpenAssetsModal}
          handleClose={handleCloseAssetsModal}
        />
      </CustomDrawer>

      <TaskListDrawer
        open={isOpenTaskListModal}
        onClose={handleCloseTaskListModal}
        title="Task List"
        option={taskListData}
      />

      {(selectedAssetvalue?.selectedAsset || assetlistData?.length > 0) && (
        <AssetListDrawer
          open={isOpenModalassetList}
          onClose={() => dispatch(setIsOpenAssetListModal(false))}
          title={t("Asset_List", { ns: ["AllTickets"] }) as string}
          option={assetlistData || []}
        />
      )}
      <DrawerTab
        isOpenModal={isOpenModaltaskList}
        setIsOpenModal={setIsOpenModaltaskList}
        Tiitle={t("Task_List", { ns: ["AllTickets"] })}
        option={tasklistData || []}
      />
    </GradientBox>
  );
};

export default ModernTicketInterface;
