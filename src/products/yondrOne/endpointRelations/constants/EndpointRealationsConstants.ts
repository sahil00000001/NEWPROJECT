// API Endpoints
export const API_USER_PREFERENCE = "user-preference";
export const API_DATA = "RelationsRedis";
export const API_MetricName = "EndpointRelations/metricName";
export const API_MetricLocation = "EndpointRelations/metricLocation";
export const API_EXPORT_TO_EXCEL = "RelationsRedis/export-to-excel";
export const ENDPOINT_DETAILS = "EndPoints/EndpointDetails";

// Default payload structure with filter support
export const PAYLOAD = {
  siteId: 0,
  pageNumber: 1,
  pageSize: 50,
  sortOrder: "",
  sortColumn: "",
  searchQuery: "",
  filter: {
    metricName: "",
    metricLocation: "",
  },
};

// Pagination configuration
export const PAGINATION = {
  size: [10, 20, 50, 100],
  currentPage: 0,
  pageSize: 50,
};

// Sorting configuration
export const SORTING = {
  sortOrder: "",
  sortColumn: "",
};

// Default column visibility settings
export const DEFAULTCOLUMN = {
  metricName: true,
  metricLocation: true,
  endpointName: true,
  unit: true,
  linkedAsset: true,
  recordedAt: true,
  value: true,
  ingestedAt: true,
};

// Dropdown configuration constants
export const DROPDOWN_CONFIG = {
  METRIC_NAME: {
    API_ENDPOINT: API_MetricName,
    FIELD_NAME: "metricId",
    LABEL_KEY: "MetricName",
  },
  METRIC_LOCATION: {
    API_ENDPOINT: API_MetricLocation,
    FIELD_NAME: "metricLocation",
    LABEL_KEY: "metricLocation",
  },
};

// Filter field mappings
export const FILTER_FIELDS = {
  METRIC_NAME: "metricName",
  METRIC_LOCATION: "metricLocation",
} as const;

// API response transformation keys - handles various API response formats
export const API_RESPONSE_KEYS = {
  ID_KEYS: ["value", "id", "metricId", "metricLocation"],
  NAME_KEYS: ["label", "name", "metricId", "metricLocation", "value"],
} as const;
