import { useEffect, useRef, useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { DateRange, formatDate, getformattedDateTime } from "../../core/utilities/Misc";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { FormattedDate, FormattedTime, useIntl } from "react-intl";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import "./DateDropDown.scss";
import { setCustomDateSelection } from "../../products/yondrOne/home/redux/HomeRedux";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { useTranslation } from "react-i18next";
import CustomTooltip from "../Tooltip/portalTooltip";
// import { palette } from "../../theme/palette";

// Extend dayjs with the plugin
dayjs.extend(isSameOrBefore);

interface FormattedDateTimeProps {
  date: string | number | Date;
  showTime?: boolean;
}

export const CustomFormattedDateTime = ({
  date,
  showTime = false,
}: FormattedDateTimeProps) => {
  const parseAsLocalDate = (dateString: string) => {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const parsedDate =
    typeof date === "string" && date.match(/^\d{4}-\d{2}-\d{2}$/)
      ? parseAsLocalDate(date)
      : new Date(date);

  return (
    <>
      <FormattedDate
        value={parsedDate}
        day="2-digit"
        month="2-digit"
        year="numeric"
      />{" "}
      {showTime && (
        <FormattedTime
          value={parsedDate}
          hour="2-digit"
          minute="2-digit"
          second="2-digit"
          hour12={false}
        />
      )}
    </>
  );
};

export const FormattedDateTime = ({
  date,
  showTime = false,
}: FormattedDateTimeProps) => {
  return (
    <>
      <FormattedDate
        value={new Date(date)}
        day="2-digit"
        month="2-digit"
        year="numeric"
      />{" "}
      {showTime && (
        <FormattedTime
          value={new Date(date)}
          hour="2-digit"
          minute="2-digit"
          second="2-digit"
          hour12={false}
        />
      )}
    </>
  );
};

export const NewFormattedDateTimeGrid = ({
  date,
  showTime = false,
  formatDate
}: {
  date: string | Date | number;
  showTime?: boolean;
  formatDate?: any;
}) => {
  
  if (formatDate) {
    const result = formatDate(date, showTime);
    return <span>{result}</span>;
  }
  
  const dateValue =
    typeof date === "string" ? new Date(date + "Z") : new Date(date);

  const dateRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<HTMLDivElement | null>(null);
  const [tooltipValue, setTooltipValue] = useState<string>("");

  useEffect(() => {
    const dateString = dateRef.current?.textContent || "";
    const timeString = timeRef.current?.textContent || "";

    setTooltipValue(dateString + " " + timeString);
  }, [dateRef, timeRef, dateRef.current, timeRef.current]);

  return (
    <>
      <CustomTooltip value={tooltipValue}>
        <span ref={dateRef}>
          <FormattedDate
            value={dateValue}
            day="2-digit"
            month="2-digit"
            year="numeric"
          />
        </span>{" "}
        {showTime && (
          <span ref={timeRef}>
            <FormattedTime
              value={dateValue}
              hour="2-digit"
              minute="2-digit"
              second="2-digit"
              hour12={false}
            />
          </span>
        )}
      </CustomTooltip>
    </>
  );
};

export const FormattedDateTimeGrid = ({
  date,
  showTime = false,
  siteTimeZone,
}: {
  date: string | Date | number;
  showTime?: boolean;
  siteTimeZone?: string;
}) => {
  if (siteTimeZone) {
    const result = getformattedDateTime({date, showTime, options:{timeZone:siteTimeZone}});
    return <span>{result}</span>;
  }
  const dateValue =
    typeof date === "string" ? new Date(date + "Z") : new Date(date);

  const dateRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef<HTMLDivElement | null>(null);
  const [tooltipValue, setTooltipValue] = useState<string>("");

  useEffect(() => {
    const dateString = dateRef.current?.textContent || "";
    const timeString = timeRef.current?.textContent || "";

    setTooltipValue(dateString + " " + timeString);
  }, [dateRef, timeRef, dateRef.current, timeRef.current]);

  return (
    <>
      <CustomTooltip value={tooltipValue}>
        <span ref={dateRef}>
          <FormattedDate
            value={dateValue}
            day="2-digit"
            month="2-digit"
            year="numeric"
          />
        </span>{" "}
        {showTime && (
          <span ref={timeRef}>
            <FormattedTime
              value={dateValue}
              hour="2-digit"
              minute="2-digit"
              second="2-digit"
              hour12={false}
            />
          </span>
        )}
      </CustomTooltip>
    </>
  );
};

// const DateDropdown = ({
//   defaultDate,
//   onDateRangeSelected,
//   dropdownOptions,
//   customDatepickerId,
// }: any) => {
//   const intl = useIntl();
//   const { t } = useTranslation(["common"]);
//   const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
//   const colors = palette();
//   const [options, _setOptions] = useState<any[]>(
//     dropdownOptions?.length > 0
//       ? dropdownOptions
//       : [
//           {
//             name: "Today",
//             value: "today",
//           },
//           {
//             name: "Last Week",
//             value: "lastWeek",
//           },
//           {
//             name: "Current Month",
//             value: "currentMonth",
//           },
//           {
//             name: "Last Month",
//             value: "lastMonth",
//           },
//           {
//             name: "Next Month",
//             value: "nextMonth",
//           },
//         ]
//   );

//   const getInitialSelection = () => {
//     if (defaultDate?.startDate && defaultDate?.endDate) {
//       const today = DateRange("today", "YMD", false);
//       const lastWeek = DateRange("lastWeek", "YMD", false);
//       const currentMonth = DateRange("currentMonth", "YMD", false);
//       const lastMonth = DateRange("lastMonth", "YMD", false);
//       const nextMonth = DateRange("nextMonth", "YMD", false);

//       if (
//         defaultDate.startDate === today?.startDate &&
//         defaultDate.endDate === today?.endDate
//       ) {
//         return "today";
//       }
//       if (
//         defaultDate.startDate === lastWeek?.startDate &&
//         defaultDate.endDate === lastWeek?.endDate
//       ) {
//         return "lastWeek";
//       }
//       if (
//         defaultDate.startDate === currentMonth?.startDate &&
//         defaultDate.endDate === currentMonth?.endDate
//       ) {
//         return "currentMonth";
//       }
//       if (
//         defaultDate.startDate === lastMonth?.startDate &&
//         defaultDate.endDate === lastMonth?.endDate
//       ) {
//         return "lastMonth";
//       }
//       if (
//         defaultDate.startDate === nextMonth?.startDate &&
//         defaultDate.endDate === nextMonth?.endDate
//       ) {
//         return "nextMonth";
//       }
//       return "custom";
//     }
//     return "today";
//   };
//   const [errorMessage, setErrorMessage] = useState<string | null>(null);
//   const [selectedOption, setSelectedOption] = useState<string>(
//     getInitialSelection()
//   );
//   const dispatch = useDispatch();
//   const customEndDates = useSelector(
//     (store: RootState) => store.homeState.customEndDates
//   );

//   const initialDateRange = defaultDate || DateRange("today", "YMD", false);
//   const [startDate, setStartDate] = useState<any>(
//     dayjs(initialDateRange.startDate)
//   );
//   const [endDate, setEndDate] = useState<any>(dayjs(initialDateRange.endDate));
//   const [customStartDate, setCustomStartDate] = useState<any>(dayjs(startDate));
//   const [customEndDate, setCustomEndDate] = useState<any>(null);
//   const [customOpen, setCustomOpen] = useState<boolean>(false);
//   const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleCloseMenu = () => {
//     setAnchorEl(null);
//   };

//   const handleSelectOption = (option: string) => {
//     setSelectedOption(option);
//     handleCloseMenu();

//     if (option !== "custom") {
//       const date = DateRange(option, "YMD", false);
//       onDateRangeSelected(date?.startDate, date?.endDate);
//       setStartDate(dayjs(date?.startDate));
//       setEndDate(dayjs(date?.endDate));
//       const customEndDatePayload = {
//         id: customDatepickerId,
//         date: null,
//       };
//       dispatch(setCustomDateSelection(customEndDatePayload));
//     } else {
//       setCustomStartDate(dayjs(startDate));
//       const selectedDateObj = customEndDates?.find(
//         (obj) => obj.id === customDatepickerId
//       );
//       if (selectedDateObj?.date) {
//         setCustomEndDate(dayjs(selectedDateObj?.date));
//       } else {
//         setCustomEndDate(null);
//       }
//       setCustomOpen(true);
//     }
//   };

//   useEffect(() => {
//     if (customDatepickerId === 2) {
//       const isRangeWithinLimit = () => {
//         if (!customStartDate || !customEndDate) return false;
//         const start = dayjs(customStartDate);
//         const end = dayjs(customEndDate);
//         const rangeInDays = end.diff(start, "day");
//         return rangeInDays <= 45;
//       };

//       if (!isRangeWithinLimit() && customEndDate !== null) {
//         setErrorMessage(t("dateRangeMessage", { ns: ["common"] }));
//         return;
//       }
//       setErrorMessage(null);
//     }
//   }, [customEndDate]);

//   const handleApplyCustom = () => {
//     if (customDatepickerId === 2) {
//       const isRangeWithinLimit = () => {
//         if (!customStartDate || !customEndDate) return false;
//         const start = dayjs(customStartDate);
//         const end = dayjs(customEndDate);
//         const rangeInDays = end.diff(start, "day");
//         return rangeInDays <= 45;
//       };

//       if (!isRangeWithinLimit()) {
//         setErrorMessage(t("dateRangeMessage", { ns: ["common"] }));
//         return;
//       }
//       setErrorMessage(null);
//     }

//     onDateRangeSelected(
//       formatDate(customStartDate, "YMD", false),
//       formatDate(customEndDate, "YMD", false)
//     );
//     setStartDate(customStartDate);
//     setEndDate(customEndDate);
//     setStartDate(customStartDate);
//     setEndDate(customEndDate);
//     const customEndDatePayload = {
//       id: customDatepickerId,
//       date: customEndDate,
//     };
//     dispatch(setCustomDateSelection(customEndDatePayload));
//     setCustomOpen(false);
//   };

//   // Add validation function
//   const isDateRangeValid = () => {
//     // Check if both dates exist
//     if (!customStartDate || !customEndDate) return false;

//     // Convert to dayjs objects if they aren't already
//     const start = dayjs(customStartDate);
//     const end = dayjs(customEndDate);

//     // Check if dates are valid
//     if (!start.isValid() || !end.isValid()) return false;

//     // Check if start date is before or equal to end date
//     if (!start.isSameOrBefore(end)) return false;

//     // Ensure start date is not older than 2015
//     const minimumStartDate = dayjs("2015-01-01");
//     if (start.isBefore(minimumStartDate)) return false;

//     // Ensure neither start nor end dates are in the future
//     const today = dayjs();
//     if (start.isAfter(today) || end.isAfter(today)) return false;

//     return true;
//   };

//   const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

//   useEffect(() => {
//     const detectLocale = () => {
//       return Intl.DateTimeFormat().resolvedOptions().locale;
//     };

//     const deriveDateFormat = (locale: string) => {
//       const formatter = new Intl.DateTimeFormat(locale, {
//         day: "2-digit",
//         month: "2-digit",
//         year: "numeric",
//       });

//       // The format order can be inferred from the resulting formatted date
//       const parts = formatter.formatToParts(new Date());
//       const formatOrder = parts
//         .map((part) => (part.type === "literal" ? part.value : part.type))
//         .join("");

//       // Replace mapped types with corresponding format specifiers
//       return formatOrder
//         .replace("day", "DD")
//         .replace("month", "MM")
//         .replace("year", "YYYY");
//     };

//     const userLocale = detectLocale();
//     const userDateFormat = deriveDateFormat(userLocale);
//     setDateFormat(userDateFormat);
//   }, []);

//   return (
//     <div>
//       <Button
//         size="small"
//         variant="outlined"
//         className="date-dropdown"
//         onClick={handleOpenMenu}
//         endIcon={
//           <ArrowDropDownIcon
//             sx={{ marginRight: "2px", color: colors.common.orange }}
//           />
//         }
//       >
//         <span className="datespan">
//           <FormattedDateTime date={startDate} />
//           {" - "}
//           <FormattedDateTime date={endDate} />
//         </span>
//       </Button>
//       <Menu
//         anchorEl={anchorEl}
//         open={Boolean(anchorEl)}
//         onClose={handleCloseMenu}
//         className="date-dropdown"
//       >
//         {options?.map((item: any, i: number) => (
//           <MenuItem
//             key={i}
//             sx={{
//               fontSize: 11,
//               padding: "6px 12px",
//               "@media (max-width: 768px)": {
//                 padding: "4px 8px",
//               },
//             }}
//             selected={selectedOption === item.value ? true : false}
//             onClick={() => handleSelectOption(item.value)}
//           >
//             {t(item?.name, { ns: ["common"] })}
//           </MenuItem>
//         ))}
//         <MenuItem
//           sx={{
//             fontSize: 11,
//             padding: "6px 12px",
//             "@media (max-width: 768px)": {
//               padding: "4px 8px",
//             },
//           }}
//           selected={selectedOption === "custom" ? true : false}
//           onClick={() => handleSelectOption("custom")}
//         >
//           {t("Custom", { ns: ["common"] })}
//         </MenuItem>
//       </Menu>

//       <Dialog
//         open={customOpen}
//         onClose={() => setCustomOpen(false)}
//         className="select-date-range"
//       >
//         <DialogTitle className="dialong-title">
//           {t("selectDate", { ns: ["common"] })}
//         </DialogTitle>
//         <DialogContent
//           className="dialong-content"
//           sx={{
//             "@media (max-width: 768px)": {
//               display: "flex",
//               flexDirection: "column",
//               gap: 2,
//             },
//           }}
//         >
//           <LocalizationProvider
//             dateAdapter={AdapterDayjs}
//             adapterLocale={intl.locale}
//           >
//             <DatePicker
//               label={t("startDate", { ns: ["common"] })}
//               value={customStartDate}
//               onChange={(newValue) => setCustomStartDate(newValue)}
//               minDate={dayjs("2015-01-01")}
//               maxDate={customEndDate ? dayjs(customEndDate) : dayjs()}
//               sx={{
//                 "& .MuiFormLabel-root": {
//                   lineHeight: "11px",
//                   fontSize: "14px",
//                 },
//                 "@media (max-width: 768px)": {
//                   marginTop: "10px",
//                 },
//               }}
//               format={dateFormat}
//             />

//             <DatePicker
//               label={t("endDate", { ns: ["common"] })}
//               defaultValue={customEndDate}
//               onChange={(newValue) => setCustomEndDate(newValue)}
//               minDate={
//                 customDatepickerId === 2 ? undefined : dayjs(customStartDate)
//               }
//               maxDate={customDatepickerId === 2 ? dayjs() : undefined}
//               sx={{
//                 "& .MuiFormLabel-root": {
//                   lineHeight: "11px",
//                   fontSize: "14px",
//                 },
//               }}
//               format={dateFormat}
//             />
//           </LocalizationProvider>
//           {errorMessage && <div className="error-text">{errorMessage}</div>}
//         </DialogContent>
//         <DialogActions className="dialong-action">
//           <Button
//             className="cancel"
//             onClick={() => setCustomOpen(false)}
//             color="primary"
//           >
//             {t("cancel", { ns: ["common"] })}
//           </Button>
//           <Button
//             disabled={!isDateRangeValid()}
//             className="apply"
//             onClick={handleApplyCustom}
//             color="primary"
//           >
//             {t("apply", { ns: ["common"] })}
//           </Button>
//         </DialogActions>
//       </Dialog>
//     </div>
//   );
// };

const DateDropdown = ({
  defaultDate,
  onDateRangeSelected,
  dropdownOptions,
  customDatepickerId,
  isGlobal,
  enableDateRangeLimit = true, // Default to true to maintain existing functionality
  dateRangeLimit = 45, // Default limit of 45 days
}: any) => {
  const intl = useIntl();
  const { t } = useTranslation(["common"]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // const colors = palette();
  const [options, _setOptions] = useState<any[]>(
    dropdownOptions?.length > 0
      ? dropdownOptions
      : [
          {
            name: "Today",
            value: "today",
          },
          {
            name: "Last Week",
            value: "lastWeek",
          },
          {
            name: "Current Month",
            value: "currentMonth",
          },
          {
            name: "Last Month",
            value: "lastMonth",
          },
          {
            name: "Next Month",
            value: "nextMonth",
          },
        ]
  );

  const getInitialSelection = () => {
    if (defaultDate?.startDate && defaultDate?.endDate) {
      const today = DateRange("today", "YMD", false);
      const lastWeek = DateRange("lastWeek", "YMD", false);
      const currentMonth = DateRange("currentMonth", "YMD", false);
      const lastMonth = DateRange("lastMonth", "YMD", false);
      const nextMonth = DateRange("nextMonth", "YMD", false);

      if (
        defaultDate.startDate === today?.startDate &&
        defaultDate.endDate === today?.endDate
      ) {
        return "today";
      }
      if (
        defaultDate.startDate === lastWeek?.startDate &&
        defaultDate.endDate === lastWeek?.endDate
      ) {
        return "lastWeek";
      }
      if (
        defaultDate.startDate === currentMonth?.startDate &&
        defaultDate.endDate === currentMonth?.endDate
      ) {
        return "currentMonth";
      }
      if (
        defaultDate.startDate === lastMonth?.startDate &&
        defaultDate.endDate === lastMonth?.endDate
      ) {
        return "lastMonth";
      }
      if (
        defaultDate.startDate === nextMonth?.startDate &&
        defaultDate.endDate === nextMonth?.endDate
      ) {
        return "nextMonth";
      }
      return "custom";
    }
    return "today";
  };
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<string>(
    getInitialSelection()
  );
  const dispatch = useDispatch();
  const customEndDates = useSelector(
    (store: RootState) => store.homeState.customEndDates
  );

  const initialDateRange = defaultDate || DateRange("today", "YMD", false);
  const [startDate, setStartDate] = useState<any>(
    dayjs(initialDateRange.startDate)
  );
  const [endDate, setEndDate] = useState<any>(dayjs(initialDateRange.endDate));
  const [customStartDate, setCustomStartDate] = useState<any>(dayjs(startDate));
  const [customEndDate, setCustomEndDate] = useState<any>(null);
  const [customOpen, setCustomOpen] = useState<boolean>(false);
  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleSelectOption = (option: string) => {
    setSelectedOption(option);
    handleCloseMenu();

    if (option !== "custom") {
      const date = DateRange(option, "YMD", false);
      onDateRangeSelected(date?.startDate, date?.endDate);
      setStartDate(dayjs(date?.startDate));
      setEndDate(dayjs(date?.endDate));
      const customEndDatePayload = {
        id: customDatepickerId,
        date: null,
      };
      dispatch(setCustomDateSelection(customEndDatePayload));
    } else {
      // Reset error message when opening custom dialog
      setErrorMessage(null);
      setCustomStartDate(dayjs(startDate));
      const selectedDateObj = customEndDates?.find(
        (obj) => obj.id === customDatepickerId
      );
      if (selectedDateObj?.date) {
        setCustomEndDate(dayjs(selectedDateObj?.date));
      } else {
        setCustomEndDate(null);
      }
      setCustomOpen(true);
    }
  };

  // Function to check if date range is within 45 days
  const isRangeWithinLimit = (start: any, end: any) => {
    if (!enableDateRangeLimit) return true; // Skip validation if disabled
    if (!start || !end) return false;
    const startDate = dayjs(start);
    const endDate = dayjs(end);
    const rangeInDays = endDate.diff(startDate, "day");
    return rangeInDays <= dateRangeLimit;
  };

  // Validate when end date changes, but only if validation is enabled
  useEffect(() => {
    if (enableDateRangeLimit && customStartDate && customEndDate) {
      if (!isRangeWithinLimit(customStartDate, customEndDate)) {
        setErrorMessage(
          t("dateRangeMessage", { ns: ["common"] }) ||
            `Date range cannot exceed ${dateRangeLimit} days`
        );
      } else {
        setErrorMessage(null);
      }
    }
  }, [customStartDate, customEndDate, t, enableDateRangeLimit, dateRangeLimit]);

  // Unified validation function that combines all validation rules
  const isDateRangeValid = () => {
    // Check if both dates exist
    if (!customStartDate || !customEndDate) return false;

    // Convert to dayjs objects if they aren't already
    const start = dayjs(customStartDate);
    const end = dayjs(customEndDate);

    // Check if dates are valid
    if (!start.isValid() || !end.isValid()) return false;

    // Check if start date is before or equal to end date
    if (!start.isSameOrBefore(end)) return false;

    // Ensure start date is not older than 2015
    const minimumStartDate = dayjs("2015-01-01");
    if (start.isBefore(minimumStartDate)) return false;

    // Check 45-day limit only if validation is enabled
    if (enableDateRangeLimit) {
      const rangeInDays = end.diff(start, "day");
      if (rangeInDays > dateRangeLimit) return false;
    }

    return true;
  };

  const handleApplyCustom = () => {
    if (!customStartDate || !customEndDate) {
      setErrorMessage(
        t("selectBothDates", { ns: ["common"] }) ||
          "Please select both start and end dates"
      );
      return;
    }

    const start = dayjs(customStartDate);
    const end = dayjs(customEndDate);

    // Validate start date is before or equal to end date
    if (!start.isSameOrBefore(end)) {
      setErrorMessage(
        t("startDateBeforeEndDate", { ns: ["common"] }) ||
          "Start date must be before end date"
      );
      return;
    }

    // Ensure start date is not older than 2015
    const minimumStartDate = dayjs("2015-01-01");
    if (start.isBefore(minimumStartDate)) {
      setErrorMessage(
        t("dateTooOld", { ns: ["common"] }) ||
          "Start date cannot be before 2015"
      );
      return;
    }

    // Check 45-day limit only if validation is enabled
    if (
      enableDateRangeLimit &&
      !isRangeWithinLimit(customStartDate, customEndDate)
    ) {
      setErrorMessage(
        t("dateRangeMessage", { ns: ["common"] }) ||
          `Date range cannot exceed ${dateRangeLimit} days`
      );
      return;
    }

    // If all validations pass
    onDateRangeSelected(
      formatDate(customStartDate, "YMD", false),
      formatDate(customEndDate, "YMD", false)
    );
    setStartDate(customStartDate);
    setEndDate(customEndDate);
    const customEndDatePayload = {
      id: customDatepickerId,
      date: customEndDate,
    };
    dispatch(setCustomDateSelection(customEndDatePayload));
    setCustomOpen(false);
  };

  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  useEffect(() => {
    const detectLocale = () => {
      return Intl.DateTimeFormat().resolvedOptions().locale;
    };

    const deriveDateFormat = (locale: string) => {
      const formatter = new Intl.DateTimeFormat(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

      // The format order can be inferred from the resulting formatted date
      const parts = formatter.formatToParts(new Date());
      const formatOrder = parts
        .map((part) => (part.type === "literal" ? part.value : part.type))
        .join("");

      // Replace mapped types with corresponding format specifiers
      return formatOrder
        .replace("day", "DD")
        .replace("month", "MM")
        .replace("year", "YYYY");
    };

    const userLocale = detectLocale();
    const userDateFormat = deriveDateFormat(userLocale);
    setDateFormat(userDateFormat);
  }, []);

  return (
    <div>
      <Button
        size="small"
        variant="outlined"
        className={isGlobal ? "global-date-dropdown" : "date-dropdown"}
        onClick={handleOpenMenu}
        endIcon={
          <ArrowDropDownIcon
          // sx={{ marginRight: "2px", color: colors.common.white }}
          />
        }
        // sx={{
        //   color: "white",
        //   borderColor: "white !important",
        //   "&:hover": {
        //     borderColor: "white",
        //   },
        //   "& .datespan": {
        //     color: "white",
        //   },
        //   "& .MuiOutlinedInput-notchedOutline": {
        //     borderColor: "white",
        //   },
        // }}
      >
        <span className="datespan">
          <FormattedDateTime date={startDate} />
          {" - "}
          <FormattedDateTime date={endDate} />
        </span>
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        className="date-dropdown"
      >
        {options?.map((item: any, i: number) => (
          <MenuItem
            key={i}
            sx={{
              fontSize: 11,
              padding: "6px 12px",
              "@media (max-width: 768px)": {
                padding: "4px 8px",
              },
            }}
            selected={selectedOption === item.value ? true : false}
            onClick={() => handleSelectOption(item.value)}
          >
            {t(item?.name, { ns: ["common"] })}
          </MenuItem>
        ))}
        <MenuItem
          sx={{
            fontSize: 11,
            padding: "6px 12px",
            "@media (max-width: 768px)": {
              padding: "4px 8px",
            },
          }}
          selected={selectedOption === "custom" ? true : false}
          onClick={() => handleSelectOption("custom")}
        >
          {t("Custom", { ns: ["common"] })}
        </MenuItem>
      </Menu>

      <Dialog
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        className="select-date-range"
      >
        <DialogTitle className="dialong-title">
          {t("selectDate", { ns: ["common"] })}
        </DialogTitle>
        <DialogContent
          className="dialong-content"
          sx={{
            "@media (max-width: 768px)": {
              display: "flex",
              flexDirection: "column",
              gap: 2,
            },
          }}
        >
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            adapterLocale={intl.locale}
          >
            <DatePicker
              label={t("startDate", { ns: ["common"] })}
              value={customStartDate}
              onChange={(newValue) => {
                setCustomStartDate(newValue);
                // Reset error when date changes
                if (enableDateRangeLimit && customEndDate) {
                  // Re-validate if end date exists
                  if (!isRangeWithinLimit(newValue, customEndDate)) {
                    setErrorMessage(
                      t("dateRangeMessage", { ns: ["common"] }) ||
                        `Date range cannot exceed ${dateRangeLimit} days`
                    );
                  } else {
                    setErrorMessage(null);
                  }
                } else {
                  setErrorMessage(null);
                }
              }}
              minDate={dayjs("2015-01-01")}
              sx={{
                "& .MuiFormLabel-root": {
                  lineHeight: "11px",
                  fontSize: "14px",
                },
                "@media (max-width: 768px)": {
                  marginTop: "10px",
                },
              }}
              format={dateFormat}
            />

            <DatePicker
              label={`${t("endDate", { ns: ["common"] })}`}
              value={customEndDate}
              onChange={(newValue) => {
                setCustomEndDate(newValue);
                // Validate on change only if validation is enabled
                if (enableDateRangeLimit && customStartDate && newValue) {
                  if (!isRangeWithinLimit(customStartDate, newValue)) {
                    setErrorMessage(
                      t("dateRangeMessage", { ns: ["common"] }) ||
                        `Date range cannot exceed ${dateRangeLimit} days`
                    );
                  } else {
                    setErrorMessage(null);
                  }
                } else {
                  setErrorMessage(null);
                }
              }}
              minDate={customStartDate || undefined}
              sx={{
                "& .MuiFormLabel-root": {
                  lineHeight: "11px",
                  fontSize: "14px",
                },
              }}
              format={dateFormat}
            />
          </LocalizationProvider>
          {errorMessage && <div className="error-text">{errorMessage}</div>}
        </DialogContent>
        <DialogActions className="dialong-action">
          <Button
            className="cancel"
            onClick={() => setCustomOpen(false)}
            color="primary"
          >
            {t("cancel", { ns: ["common"] })}
          </Button>
          <Button
            disabled={!isDateRangeValid() || errorMessage !== null}
            className="apply"
            onClick={handleApplyCustom}
            color="primary"
          >
            {t("apply", { ns: ["common"] })}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default DateDropdown;
