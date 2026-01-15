// ProfileConstants.tsx
export const COUNTRIES = "/Users/countries";
export const UPDATE_MY_PROFILE = "/Users/my-profile";
export const GET_MY_PROFILE = "/Users/my-profile-details";
export const GET_ALL_USERS = "/Users/users";
export const GET_USER_BY_EMAIL = (userName: string) => `/Users/${userName}`;

// ADD THESE NEW COVER CONSTANTS:
export const CREATE_COVER = "/ShiftCover";
export const GET_COVER_BY_ID = (id: number) => `/ShiftCover/${id}`;
export const GET_MY_COVERS = "/ShiftCover/my-covers";

export const URL_SEGMENTS = {
  ADMINISTRATION: "administration",
} as const;
export const LOCALSTORAGE = {
  SITENAME: "siteName",
} as const;
