export const formatDate = (
  inputDate: any,
  format: string,
  includeTime: boolean = true
) => {
  const date = new Date(inputDate);
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  let formattedDate = "";

  switch (format.toUpperCase()) {
    case "MDY":
      formattedDate = `${month}-${day}-${year}`;
      break;
    case "DMY":
      formattedDate = `${day}-${month}-${year}`;
      break;
    case "YMD":
      formattedDate = `${year}-${month}-${day}`;
      break;
    case "USA":
      formattedDate = `${month}/${day}/${year}`;
      break;
    case "EUR":
      formattedDate = `${day}. ${month}. ${year}`;
      break;
    default:
      formattedDate = `${day}-${month}-${year}`;
  }

  if (includeTime) {
    formattedDate += ` ${hours}:${minutes}:${seconds}`;
  }

  return formattedDate;
};

export const DateRange = (
  type: string,
  formatStyle: string = "YMD",
  includeTime: boolean = false
) => {
  let startDate, endDate;

  const today = new Date();

  switch (type) {
    case "today":
      startDate = endDate = today;
      break;
    case "currentMonth":
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0); // Last day of the current month
      break;
    case "lastMonth":
      startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      endDate = new Date(today.getFullYear(), today.getMonth(), 0); // Last day of the previous month
      break;
    case "lastWeek":
      endDate = new Date(today);
      startDate = new Date(today);
      startDate.setDate(today.getDate() - 7); // Go back 7 days
      break;
    case "nextMonth":
      startDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 2, 0); // Last day of the next month
      break;
    default:
      return null; // Handle unsupported types
  }
  return {
    startDate: formatDateRange(startDate, formatStyle, includeTime),
    endDate: formatDateRange(endDate, formatStyle, includeTime),
  };
};

const formatDateRange = (date: any, formatStyle: any, includeTime: any) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  switch (formatStyle) {
    case "YMD":
      return includeTime
        ? `${year}-${month}-${day} ${hours}:${minutes}`
        : `${year}-${month}-${day}`;
    case "MDY":
      return includeTime
        ? `${month}/${day}/${year} ${hours}:${minutes}`
        : `${month}/${day}/${year}`;
    default:
      return `${year}-${month}-${day}`; // Fallback to YMD
  }
};

export const HexToRgba = (hex: any, opacity: any) => {
  // Remove the hash at the start if it's there
  hex = hex.replace(/^#/, "");

  // Parse the hex string into RGB components
  let r = parseInt(hex.slice(0, 2), 16);
  let g = parseInt(hex.slice(2, 4), 16);
  let b = parseInt(hex.slice(4, 6), 16);

  // Return the RGBA string
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

export const sortFunction = (array: any, sortName: string) => {
  return [...(array ?? [])].sort((a, b) =>
    a[sortName].localeCompare(b[sortName])
  );
};

export const getColumnPreferences = (
  defaultColumns: any,
  currentColumnsPreference: Record<string, boolean>
) => {
  const columnsEnabled: Record<string, boolean> = {};
  let isSame = true;

  const defaultKeys = Object.keys(defaultColumns);
  const currentKeys = currentColumnsPreference
    ? Object.keys(currentColumnsPreference)
    : [];

  for (const key of defaultKeys) {
    const userPref = currentColumnsPreference?.[key];

    const enabled = userPref !== false;
    columnsEnabled[key] = enabled;

    if (typeof userPref !== "boolean") {
      isSame = false;
    }
  }

  if (!Object.values(columnsEnabled).includes(true)) {
    const lastKey = defaultKeys[defaultKeys.length - 1];
    columnsEnabled[lastKey] = true;
  }
  if (defaultKeys.length !== currentKeys.length) {
    isSame = false;
  }

  return { columnsEnabled, isSame };
};

export const getDate = (date: Date) => {
  let newDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  let timeOffset = newDate.getTimezoneOffset() * 60000;
  let localDate = new Date(newDate.getTime() - timeOffset)
    .toISOString()
    .slice(0, -1);
  let localstring = new Date(localDate).toLocaleDateString();
  return localstring;
};

/**
 * Cache for Intl.DateTimeFormat instances to improve performance
 */
const formatterCache = new Map<string, Intl.DateTimeFormat>();
const MAX_CACHE_SIZE = 50;

/**
 * Checks and manages cache size to prevent memory leaks
 */
const checkCacheSize = (): void => {
  if (formatterCache.size > MAX_CACHE_SIZE) {
    // Remove oldest entries (first half)
    const entries = Array.from(formatterCache.entries());
    const toRemove = entries.slice(0, MAX_CACHE_SIZE / 2);
    toRemove.forEach(([key]) => formatterCache.delete(key));
  }
};

export const getSiteTimeZone = (defaultSite: any): string => {
  const siteDetails = defaultSite?.allSitesId?.find(
    (site: any) => site.name === defaultSite?.defaultSite
  );
  let timeZone = siteDetails?.timeZone;
  timeZone =
    timeZone && timeZone.trim() !== ""
      ? timeZone
      : Intl.DateTimeFormat().resolvedOptions().timeZone;
  return timeZone;
};

export const getSiteLocale = (defaultSite: any): string => {
  const siteDetails = defaultSite?.allSitesId?.find(
    (site: any) => site.name === defaultSite?.defaultSite
  );
  const dateFormat = siteDetails?.dateFormat ?? "en-GB";
  let locale =
    dateFormat && dateFormat.trim() !== "" ? dateFormat : navigator.language;
  return locale;
};

export const getTimeZoneAndLocale = (
  defaultSite: any
): {
  timeZoneId: string;
  locale: string;
} => {
  return {
    timeZoneId: getSiteTimeZone(defaultSite),
    locale: getSiteLocale(defaultSite),
  };
};

export const getformattedDateTime = ({
  date = new Date(),
  showTime = true,
  defaultSite = [],
  options = {},
  dontLocalise = false,
  onlyTime = false,
}: {
  date: Date | string | number | null | undefined;
  showTime: boolean;
  defaultSite?: any;
  options?: Intl.DateTimeFormatOptions;
  dontLocalise?: boolean;
  onlyTime?: boolean;
}): string => {
  if (!date) return "-";

  if (onlyTime) showTime = true;

  const siteDetails = defaultSite?.allSitesId?.find(
    (site: any) => site.name === defaultSite?.defaultSite
  );

  let timeZone = "";
  let dateFormat = "en-GB";

  if (dontLocalise) {
    date = date + "Z";
    timeZone = "UTC";
  } else {
    timeZone = siteDetails?.timeZone;
  }

  dateFormat = siteDetails?.dateFormat ?? "en-GB";

  timeZone =
    timeZone && timeZone.trim() !== ""
      ? timeZone
      : options?.timeZone
      ? options?.timeZone
      : Intl.DateTimeFormat().resolvedOptions().timeZone;
  let locale =
    dateFormat && dateFormat.trim() !== "" ? dateFormat : navigator.language;

  try {
    let dateObj: Date;

    // Parse date string input
    if (typeof date === "string") {
      const hasTimeZone =
        date.endsWith("Z") ||
        /[+-]\d{2}:\d{2}$/.test(date) ||
        /[+-]\d{4}$/.test(date);

      if (hasTimeZone) {
        dateObj = new Date(date);
      } else {
        const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(date);
        dateObj = new Date(isDateOnly ? `${date}T00:00:00Z` : `${date}Z`);
        if (isDateOnly) {
          timeZone = options.timeZone = "UTC";
        }
      }
    } else if (typeof date === "number") {
      dateObj = new Date(date);
    } else {
      dateObj = date;
    }

    // Validate parsed date
    if (isNaN(dateObj.getTime())) {
      console.error("Invalid date:", date);
      return "-";
    }

    // Build default options
    const baseOptions: Intl.DateTimeFormatOptions = {
      timeZone: timeZone,
      ...(!onlyTime && { year: "numeric", month: "2-digit", day: "2-digit" }),
    };

    if (showTime) {
      baseOptions.hour12 = false;
      baseOptions.hour = "2-digit";
      baseOptions.minute = "2-digit";
    }

    // Merge options
    const mergedOptions = { ...baseOptions, ...options };

    // Build a unique key for the formatter cache
    const cacheKey = JSON.stringify({ locale, ...mergedOptions });

    // Get or create formatter
    let formatter = formatterCache.get(cacheKey);
    if (!formatter) {
      formatter = new Intl.DateTimeFormat(locale, mergedOptions);
      formatterCache.set(cacheKey, formatter);
      checkCacheSize();
    }

    const formatted = formatter.format(dateObj);
    return formatted;
  } catch (error) {
    console.error("exception occured");
    return "-";
  }
};
