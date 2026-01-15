import { createSlice } from "@reduxjs/toolkit";

const initialState: any = {
  nativeLogin: false,
  menuItems: [],
  subMenuId: null,
  openMenuIds: [], // Track multiple open menus
  permissions: [],
  defaultSite: null,
  defaultSiteID: 0,
  allSites: [],
  allSitesId: [],
  userEmail: null,
  currencySymbol: null,
  notification: null,
  appName: null,
  currentSiteId: 0,
  selectedMenuId: null,
  openSubMenuId: null,
  userName: null,
  notificationItems: [],
  userProfilePicture: null,
  temperature: null, 
  unit: null,
};

export const AppRedux = createSlice({
  name: "AppRedux",
  initialState,
  reducers: {
    setNativeLogin: (state, action) => {
      state.nativeLogin = action.payload;
    },
    setMenuItems: (state, action) => {
      state.menuItems = action.payload;
    },
    setuserName: (state, action) => {
      state.userName = action.payload;
    },
    resetSubMenuId: (state) => {
      state.subMenuId = null;
      state.openMenuIds = []; 
    },
    setSubMenuId: (state, action) => {
      state.subMenuId = action.payload;
      // to openMenuIds array if not already there
      if (action.payload && !state.openMenuIds.includes(action.payload)) {
        state.openMenuIds.push(action.payload);
      }
    },
    // Toggle menu in array
    toggleMenuId: (state, action) => {
      const menuId = action.payload;
      const index = state.openMenuIds.indexOf(menuId);
      if (index > -1) {
        state.openMenuIds.splice(index, 1);
      } else {
        state.openMenuIds.push(menuId);
      }
    },
    setPermissions: (state, action) => {
      state.permissions = action.payload;
    },
    setSiteName: (state, action) => {
      state.defaultSite = action.payload;
    },
    setdefaultSiteID: (state, action) => {
      state.defaultSiteID = action.payload;
    },
    setAllSites: (state, action) => {
      state.allSites = action.payload;
    },
    setAllSitesId: (state, action) => {
      state.allSitesId = action.payload;
    },
    setUserEmail: (state, action) => {
      state.userEmail = action.payload;
    },
    setCurrencySymbol: (state, action) => {
      state.currencySymbol = action.payload;
    },
    setNotification: (state, action) => {
      state.notification = action.payload;
    },
    setAppName: (state, action) => {
      state.appName = action.payload;
    },
    setCurrentSiteId: (state, action) => {
      state.currentSiteId = action.payload;
    },
    setSelectedMenuId: (state, action) => {
      state.selectedMenuId = action.payload;
    },
    setOpenSubMenuId: (state, action) => {
      state.openSubMenuId = action.payload;
    },
    closeAllMenus: (state) => {
      state.selectedMenuId = null;
      state.openSubMenuId = null;
      state.subMenuId = null;
      state.openMenuIds = []; 
    },
    setNotificationList: (state, action) => {
      state.notificationItems = action.payload;
    },
    setUserProfilePicture: (state, action) => {
      state.userProfilePicture = action.payload;
      if (action.payload) {
        localStorage.setItem('userProfilePicture', action.payload);
      } else {
        localStorage.removeItem('userProfilePicture');
      }
    },
    settemperature: (state, action) => {
      state.temperature = action.payload;
    },
    setunit: (state, action) => {
      state.unit = action.payload;
    },
  },
});

export const {
  setNativeLogin,
  setMenuItems,
  resetSubMenuId,
  setSubMenuId,
  toggleMenuId, 
  setPermissions,
  setSiteName,
  setAllSites,
  setAllSitesId,
  setUserEmail,
  setCurrencySymbol,
  setNotification,
  setAppName,
  setdefaultSiteID,
  setCurrentSiteId,
  setSelectedMenuId,
  setOpenSubMenuId,
  closeAllMenus,
  setuserName,
  setNotificationList,
  setUserProfilePicture,
  settemperature,
  setunit,
} = AppRedux.actions;

export default AppRedux.reducer;