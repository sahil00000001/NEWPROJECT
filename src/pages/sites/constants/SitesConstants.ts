export const SITES_LIST = "site/sites";
export const BUILDINGS_LIST = "building/buildings";
export const FLOORS_LIST = "floor/floors";
export const ROOMS_LIST = "room/rooms";
export const LOCATIONS_LIST = "location/locations";
export const SUCCESS = "success";
export const ERROR = "error";
export const SITE = "site";
export const CURRENCY = "site/currency";
export const SITESTATUS = "site/site-status";
export const SITES = "/administration/sites";
export const BUILDINGS = "/administration/sites/buildings";
export const FLOORS = "/administration/sites/buildings/floors";
export const ROOMS = "/administration/sites/buildings/floors/rooms";
export const LOCATIONS =
  "/administration/sites/buildings/floors/rooms/locations";
export const SEARCHABLE_FIELDS = ["name", "description", "city", "currency"];
export const BUILDING = "building";
export const FLOOR = "floor";
export const ROOM = "room";
export const LOCATION = "location";
export const BUILDING_ATTRIBUTES = "building/building-attribute";
export const API_USER_PREFERENCE = "user-preference";
export const API_EXPORT_TO_EXCEL = "site/export-to-excel";

export const INITIAL_ASSETBUILDING_DATA = {
  buildingId: 0,
  name: "",
  description: "",
  buildingContact: "",
  gpsCoordinates: "",
  siteId: 0,
};
export const INITIAL_ASSETFLOOR_DATA = {
  floorId: 0,
  name: "",
  description: "",
  buildingId: 0,
};
export const INITIAL_ASSETROOM_DATA = {
  roomId: 0,
  name: "",
  description: "",
  floorId: 0,
};
export const INITIAL_ASSETLOCATION_DATA = {
  locationId: 0,
  name: "",
  description: "",
  clientLocationAlias: "",
  siteLocationAlias: "",
  roomId: 0,
};

export const TestId ={
  cancelbtn:"cancel-btn",
  savebtn:"save-btn",
  siteaddButton:"siteaddButton",
  name:"name",
  city:"city",
  currencyId:"currencyId",
  siteURL:"siteURL",
  siteStatus:"siteStatus",
  latitude:"latitude",
  longitude:"longitude",
  description:"description",
  addbuildingbtn:"addbuilding-btn",
  buildingdescription:"buildingdescription",
  buildingname:"buildingname",
  floorDescription:"floorDescription",
  floorname:"floorname",
  roomDescription:"roomDescription",
  roomName:"roomName",
  locationName:"locationName",
  siteLocationAlias:"siteLocationAlias",
  clientLocationAlias:"clientLocationAlias",
  locationDescription:"locationDescription"
}
export const COLUMNS = ["name", "description", "city", "currency"];
export const FLOOR_COLUMNS = ["name", "description", "buildingName"];
export const LOCATION_COLUMNS = [
  "name",
  "description",
  "clientLocationAlias",
  "siteLocationAlias",
  "roomName",
];
export const BUILDING_COLUMNS = ["name", "description", "siteName"];
export const ROOM_COLUMNS = ["name", "description", "floorName"];
