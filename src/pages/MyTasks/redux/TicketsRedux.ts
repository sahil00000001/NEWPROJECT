import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  FormData: {},
  RefreshLog: false,
  RefreshAttachment: false,
  TicketTimeline: [],
  RefreshTicketTimeline: false,
  taskAttachstate: [],
};

export const TicketsRedux = createSlice({
  name: "TicketsRedux",
  initialState,
  reducers: {
    setUserEmail: (state, action) => {
      state.userEmail = action.payload;
    },
    setFormData: (state, action) => {
      state.FormData = { ...state.FormData, ...action.payload };
    },
    setRefreshLog: (state, action) => {
      state.RefreshLog = action.payload;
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
  },
});

export const {
  setUserEmail,
  setFormData,
  setRefreshLog,
  setRefreshAttachment,
  setTaskAttachstate,
  setTicketTimeline,
  setRefreshTicketTimeline,
} = TicketsRedux.actions;

export default TicketsRedux.reducer;
