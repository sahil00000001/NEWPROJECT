import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  FormData: {},
  RefreshLog: false,
  RefreshLink: false,
  RefreshAttachment: false,
  TicketTimeline: [],
  RefreshTicketTimeline: false,
  taskAttachstate: [],
  typeIncidentId: 0,
  cardDatamainState: {},
  assignee: "",
  assetTypeData: {},
  selectedAsset: null,
  attendedAssetsList: [],
  tabValue: 0,
  isOpenAssetListModal: false,
  assetListData: [],
  workflowTaskData: {},
  siteTimeZoneData: "",
  assetDrawerDetails: {},
  taskListFormData: null,
  formErrors: {},
  approvaltype: "",
};

export const TicketsRedux = createSlice({
  name: "TicketsRedux",
  initialState,
  reducers: {
    setAssetDrawerDetails: (state, action) => {
      state.assetDrawerDetails = action.payload;
    },
    setSiteTimeZoneData: (state, action) => {
      state.siteTimeZoneData = action.payload;
    },
    setSelectedAsset: (state, action) => {
      state.selectedAsset = action.payload;
    },
    setAssignee: (state, action) => {
      state.assignee = action.payload;
    },
    setAttendedAssetsList: (state, action) => {
      state.attendedAssetsList = action.payload;
    },
    setFormData: (state, action) => {
      state.FormData = { ...state.FormData, ...action.payload };
    },
    setCardDatamainState: (state, action) => {
      state.cardDatamainState = action.payload;
    },
    setTypeIncidentId: (state, action) => {
      state.typeIncidentId = action.payload;
    },
    setRefreshLog: (state, action) => {
      state.RefreshLog = action.payload;
    },
    setRefreshLink: (state, action) => {
      state.RefreshLink = action.payload;
    },
    setTaskAttachstate: (state, action) => {
      state.taskAttachstate = action.payload;
    },
    setRefreshAttachment: (state, action) => {
      state.RefreshAttachment = action.payload;
    },
    setTicketTimeline: (state, action) => {
      state.TicketTimeline = action.payload;
    },
    setRefreshTicketTimeline: (state, action) => {
      state.RefreshTicketTimeline = action.payload;
    },
    setAssetTypeData: (state, action) => {
      state.assetTypeData = action.payload;
    },
    setTabValue: (state, action) => {
      state.tabValue = action.payload;
    },
    setIsOpenAssetListModal: (state, action) => {
      state.isOpenAssetListModal = action.payload;
    },
    setAssetListData: (state, action) => {
      state.assetListData = action.payload;
    },
    setWorkflowTaskData: (state, action) => {
      state.workflowTaskData = action.payload;
    },
    setTaskListFormData: (state, action) => {
      state.taskListFormData = action.payload;
    },
    setFormErrors: (state, action) => {
      state.formErrors = action.payload;
    },
    setApprovalType: (state, action) => {
      state.approvaltype = action.payload;
    },
  },
});

export const {
  setFormData,
  setRefreshLog,
  setRefreshLink,
  setRefreshAttachment,
  setTaskAttachstate,
  setTicketTimeline,
  setRefreshTicketTimeline,
  setTypeIncidentId,
  setCardDatamainState,
  setAssignee,
  setAssetTypeData,
  setSelectedAsset,
  setAttendedAssetsList,
  setTabValue,
  setIsOpenAssetListModal,
  setAssetListData,
  setWorkflowTaskData,
  setSiteTimeZoneData,
  setAssetDrawerDetails,
  setTaskListFormData,
  setFormErrors,
  setApprovalType,
} = TicketsRedux.actions;

export default TicketsRedux.reducer;
