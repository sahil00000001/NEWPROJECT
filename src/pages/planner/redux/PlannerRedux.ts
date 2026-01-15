import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  history: []
};

export const PlannerRedux = createSlice({
  name: "AssetLocationRedux",
  initialState,
  reducers: {
    setHistoryData: (state, action) => {
      state.history = action.payload;
    },
  },
});

export const { setHistoryData } = PlannerRedux.actions;

export default PlannerRedux.reducer;
