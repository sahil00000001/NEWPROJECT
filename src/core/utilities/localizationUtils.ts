export interface LocalizationSettings {
  timeZoneId: string;
  locale: string;
}
export const getSiteTimeZone = (defaultSite: any) => {
  return defaultSite?.allSitesId?.find(
    (site: any) => site.name === defaultSite?.defaultSite
  )?.timeZone;
};

const TIMEZONE_MAPPING: { [key: string]: string } = {
  'MYT': 'Asia/Kuala_Lumpur', 
};

const mapTimeZone = (timeZone: string): string => {
  return TIMEZONE_MAPPING[timeZone] || timeZone;
};

/**
 * Gets the browser's current timezone and locale
 */
export const getLocalization = (siteTimeZone?: string): LocalizationSettings => {
  const isValidTimeZone = siteTimeZone && siteTimeZone !== "null" && siteTimeZone.trim() !== "";
  return {
    timeZoneId: isValidTimeZone ? siteTimeZone : Intl.DateTimeFormat().resolvedOptions().timeZone,
    locale: navigator.language,
  };
};

/**
 * Gets only the timezone
 */
export const getTimeZone = (): string => {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
};

/**
 * Gets only the locale
 */
export const getLocale = (): string => {
  return navigator.language;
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

/**
 * Formats a date according to the browser's locale and timezone.
 * Caches formatter instances for better performance.
 *
 * @param date - The date to format (Date object, ISO string, or null/undefined)
 * @param showTime - Whether to include time in the output (default: true)
 * @param options - Additional Intl.DateTimeFormat options to override defaults
 * @returns Formatted date string or "-" for invalid/null dates
 *
 * @example
 * // Date with time
 * formatDateTime("2025-07-28T07:01:41.7597786"); // "28/07/2025, 08:01"
 *
 * // Date only
 * formatDateTime("2025-07-28T07:01:41.7597786", false); // "28/07/2025"
 *
 * // With custom options
 * formatDateTime(new Date(), true, { weekday: 'short' }); // "Mon, 28/07/2025, 08:01"
 */
export const formatDateTime = (
  date: Date | string | number | null | undefined,
  showTime: boolean = true,
siteTimeZone?: string,
options?: Intl.DateTimeFormatOptions
): string => {
  if (!date) return "-";

  const mappedTimeZone = siteTimeZone ? mapTimeZone(siteTimeZone) : undefined;
  const { timeZoneId, locale } = getLocalization(mappedTimeZone);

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
      timeZone: timeZoneId,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    };

    if (showTime) {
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

    return formatter.format(dateObj);
  } catch (error) {
    console.error("Date formatting error:", error, "Date:", date, "Timezone:", siteTimeZone, "Mapped:", mappedTimeZone);
    return "-";
  }
};

export const extractTimeFromDate = (
  date: string | Date | number, 
  siteTimeZone?: string
): string => {
  const fullDateTime = formatDateTime(date, true,siteTimeZone);

  // Extract time portion - handle different locale formats
  const timeMatch = fullDateTime.match(/(\d{1,2}):(\d{2})/);
  if (timeMatch) {
    const hours = timeMatch[1].padStart(2, "0");
    const minutes = timeMatch[2];
    return `${hours}:${minutes}`;
  }

  // Fallback: create Date object and format manually (should not be needed)
  const dateObj = typeof date === "string" ? new Date(date) : 
                  typeof date === "number" ? new Date(date) : 
                  date;
  const hours = dateObj.getHours().toString().padStart(2, "0");
  const minutes = dateObj.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
};