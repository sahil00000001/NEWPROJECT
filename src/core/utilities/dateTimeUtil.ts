import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { useSelector } from "react-redux";
import { useMemo } from "react";

dayjs.extend(utc);
dayjs.extend(timezone);

interface Site {
  name: string;
  timeZone?: string;
  dateFormat?: string;
  [key: string]: any;
}

interface SiteData {
  defaultSite?: string;
  allSitesId?: Site[];
  [key: string]: any;
}

interface TimeZoneAndLocale {
  timeZone: string;
  locale: string;
}

interface FormatDateTimeOptions {
  date?: Date | string | number | null;
  showTime?: boolean;
  options?: Intl.DateTimeFormatOptions;
  dontLocalise?: boolean;
  considerUTC?: boolean;
  onlyTime?: boolean;
  returnObj?: boolean;
  format?: string;
}

const DEFAULT_LOCALE = "en-GB";
const DEFAULT_DATE_FORMAT = "YYYY-MM-DDTHH:mm:ss";
const DEFAULT_ERROR_VALUE = "-";

const getBrowserDefaults = (() => {
  let cached: { timeZone: string; locale: string } | null = null;

  return () => {
    if (!cached) {
      cached = {
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        locale: navigator.language,
      };
    }
    return cached;
  };
})();

export const getSiteTimeZone = (siteData: SiteData): string => {
  const siteDetails = siteData?.allSitesId?.find(
    (site) => site.name === siteData.defaultSite
  );

  const timeZone = siteDetails?.timeZone?.trim();
  return timeZone || getBrowserDefaults().timeZone;
};

export const getSiteLocale = (siteData: SiteData): string => {
  const siteDetails = siteData?.allSitesId?.find(
    (site) => site.name === siteData.defaultSite
  );

  const dateFormat = siteDetails?.dateFormat?.trim();
  return dateFormat || DEFAULT_LOCALE;
};

export const getTimeZoneAndLocale = (
  siteData: SiteData
): TimeZoneAndLocale => ({
  timeZone: getSiteTimeZone(siteData),
  locale: getSiteLocale(siteData),
});

const convertDateToDayjsObject = (
  date: Date | string | number | null | undefined,
  considerUTC: boolean = false
): Dayjs | null => {
  if (date == null) return null;

  const originalDate = considerUTC ? dayjs(date) : dayjs.utc(date);

  return originalDate.isValid()
    ? dayjs.utc(originalDate.format(DEFAULT_DATE_FORMAT))
    : null;
};

const useDateTimeUtil = () => {
  const sitesData = useSelector((store: any) => store.appState) as SiteData;

  const { timeZone, locale } = useMemo(
    () => getTimeZoneAndLocale(sitesData),
    [sitesData?.defaultSite, sitesData?.allSitesId]
  );

  const getFormattedDateTime = useMemo(
    () =>
      ({
        date,
        showTime = true,
        options = {},
        dontLocalise = false,
        considerUTC = false,
        onlyTime = false,
        returnObj = false,
        format,
      }: FormatDateTimeOptions): Date | string => {
        try {
          const currentTimeZone = dontLocalise ? "UTC" : timeZone;
          if(onlyTime) showTime = true;

          const dayjsDate =
            date == null
              ? dayjs().tz(currentTimeZone)
              : convertDateToDayjsObject(date, considerUTC)?.tz(
                  currentTimeZone
                );

          if (!dayjsDate?.isValid()) {
            throw new Error("Invalid Date Provided");
          }

          if (returnObj) {
            return dayjsDate.toDate();
          }

          if (format) {
            return dayjsDate.format(format);
          }

          const baseOptions: Intl.DateTimeFormatOptions = {
            timeZone: currentTimeZone,
          };

          if (!onlyTime) {
            Object.assign(baseOptions, {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });
          }

          if (showTime) {
            Object.assign(baseOptions, {
              hour12: false,
              hour: "2-digit",
              minute: "2-digit",
            });
          }

          const mergedOptions = { ...baseOptions, ...options };

          return dayjsDate.toDate().toLocaleString(locale, mergedOptions);
        } catch (error) {
          console.error("Error formatting date:", error);
          return DEFAULT_ERROR_VALUE;
        }
      },
    [timeZone, locale]
  );

  return { getFormattedDateTime, timeZone, locale };
};

export default useDateTimeUtil;
