import { createSlice, PayloadAction } from "@reduxjs/toolkit";
interface ColumnTableState {
  columnTable: any[];
}

const initialState: ColumnTableState = {
  columnTable: [],
};

export const ClientTable = createSlice({
  name: "ClientTable",
  initialState,
  reducers: {
    setColumnTable: (state, action: PayloadAction<any[]>) => {
      state.columnTable = action.payload;
    },
  },
});

export const { setColumnTable } = ClientTable.actions;

export default ClientTable.reducer;
