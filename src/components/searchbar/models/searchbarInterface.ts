export interface ISearchInput {
  SiteId: number;
  SearchQuery: string;
}

export interface ISearchResult {
  Id: number;
  Name: string;
  Type: string;
}

export interface SearchResult {
  id: number;
  name: string;
  type: "Ticket" | "Asset";
  isV2Ticket: boolean;
}

export interface SearchbarHandlerProps {
  siteId?: number | string | { id: number; name: string } | null;
}

export type SiteIdInput =
  | number
  | string
  | { id: number; name: string }
  | null
  | undefined;

export interface SiteObject {
  id: number;
  name: string;
}

export interface DisplayTextSplit {
  first: string;
  second: string;
}

export interface LoadMoreResult {
  newItems: SearchResult[];
  hasMoreItems: boolean;
}

export type SearchItemType = "Ticket" | "Asset";
