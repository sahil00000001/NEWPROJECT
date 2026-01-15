import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  locationData: {
    siteName: null,
    buildingName: null,
    floorName: null,
    roomName: null,
    siteId: "",
  },
};

export const AssetLocationRedux = createSlice({
  name: "AssetLocationRedux",
  initialState,
  reducers: {
    setLocationData: (state, action) => {
      state.locationData = { ...state.locationData, ...action.payload };
    },
  },
});

export const { setLocationData } = AssetLocationRedux.actions;

export default AssetLocationRedux.reducer;
