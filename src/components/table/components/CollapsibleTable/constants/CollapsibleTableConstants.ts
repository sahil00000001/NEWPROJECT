//string consts
export const TOOGLE = "toogle";

export const TOOGLE_COLUMN = {
  field: TOOGLE,
  width: 45,
};
export const DEFAULT_COL_WIDTH = 100;
export const MIN_COL_WIDTH = 47;
export const LAST_COL_WIDTH = 280;
export const TABLE_HEADER_HEIGHT = 42; //remember to change in tableHeaderCell in styles
export const TABLE_ROW_HEIGHT = 42; //remember to change in tableHeaderCell in styles
export const TABLE_HEADER_COLUMN_DONT_RESIZE = ["toogle"]; //last column is automatically take care for
export const INNER_TABLE_HEIGHT = 457.1;
export const INNER_TABLE_INITIAL_ROWS_PER_PAGE = 10;
export const OUTER_TABLE_INITIAL_ROWS_PER_PAGE = 20;
export const PAGINATION_OPTIONS = [5, 10, 20, 50, 100];

export const SORT_OPTIONS = ["asc", "desc"];

export interface ColDef {
  field: string;
  headerName?: string;
  width?: number;
  date?: boolean;
}
