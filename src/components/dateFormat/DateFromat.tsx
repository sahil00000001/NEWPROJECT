export const getUserDateFormat = (
  siteLocale?: string,
  showTime?: boolean
): string => {
  const locale = siteLocale
    ? siteLocale
    : Intl.DateTimeFormat().resolvedOptions().locale;

  let formatter = showTime
    ? new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
    : new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

  const parts = formatter.formatToParts(new Date());
  const formatOrder = parts
    .map((part) => (part.type === "literal" ? part.value : part.type))
    .join("");

  return formatOrder
    .replace("day", "DD")
    .replace("month", "MM")
    .replace("year", "YYYY")
    .replace("hour", "HH")
    .replace("minute", "mm");
};
