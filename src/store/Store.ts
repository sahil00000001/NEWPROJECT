import { configureStore } from "@reduxjs/toolkit";
import AppRedux from "../app/redux/AppRedux";
import HomeRedux from "../products/yondrOne/home/redux/HomeRedux";
import AssetLocationRedux from "../pages/sites/redux/AssetLocationRedux";
import ClientTable from "../products/yondrOne/home/redux/ClientTableSlice";
import Tickets from "../pages/tickets/redux/TicketsRedux";
import PlannerRedux from "../pages/planner/redux/PlannerRedux";

export const Store = configureStore({
  reducer: {
    homeState: HomeRedux,
    appState: AppRedux,
    assetLocationState: AssetLocationRedux,
    ClientTableState: ClientTable,
    TicketsState: Tickets,
    PlannerState: PlannerRedux
  },
  //For removeing error from console(serializeblecheck)
  middleware: (getDefaultMiddleware: any) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export type RootState = ReturnType<typeof Store.getState>;
