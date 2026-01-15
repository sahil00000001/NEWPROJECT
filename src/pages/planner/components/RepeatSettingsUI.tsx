import {
  Box,
  Typography,
  Switch,
  FormControl,
  Select,
  MenuItem,
  TextField,
  Paper,
  Stack,
  Radio,
  RadioGroup,
  FormControlLabel,
  Divider,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import RepeatHandler from "../handlers/RepeatHandler";
import InfoIcon from "@mui/icons-material/Info";
import { RepeatSettingsUIProps } from "../models/TaskDrawerModel";
import { useEffect, useMemo } from "react";
import {
  langDefaultValues,
  MONTH_END_OPTION,
} from "../constants/PlannerConstants";
import dayjs from "dayjs";

const RepeatSettingsUI: React.FC<RepeatSettingsUIProps> = ({
  task,
  disableRepeat,
  formData,
  formatDate,
  onRepeatToggleChange,
}) => {
  const { t } = useTranslation(["planner", "common"]);
  const {
    repeatType,
    repeatEnabled,
    repeatEvery,
    daysOfWeek,
    plannedStartDay,
    plannedEndDay,
    scheduleMode,
    fixedStartDay,
    fixedEndDay,
    dynamicStartWeek,
    dynamicStartDay,
    dynamicEndWeek,
    dynamicEndDay,
    weekNumbers,
    weekdays,
    plannedMonth,
    monthOptions,
    setRepeatEnabled,
    setRepeatEvery,
    handleStartDayChange,
    handleEndDayChange,
    getRepeatSummary,
    getDayFullName,
    getFrequencyDisplayName,
    handleScheduleModeChange,
    handleFixedStartDayChange,
    handleFixedEndDayChange,
    handleDynamicStartWeekChange,
    handleDynamicStartDayChange,
    handleDynamicEndWeekChange,
    handleDynamicEndDayChange,
    getMonthlyRepeatSummary,
    ordinalSuffix,
    handleMonthChange,
    getFilteredEndWeeks,
    getFilteredEndDays,
    getAvailableDaysForMonth,
  } = RepeatHandler(task);

  // Notify parent component when repeat toggle changes
  const repeatData = useMemo(
    () => ({
      weekOption: { startDay: plannedStartDay, endDay: plannedEndDay },
      repeatEnabled: repeatEnabled,
      monthOption: {
        type: scheduleMode,
        startDate: fixedStartDay,
        endDate: fixedEndDay,
        startOccurrence: dynamicStartWeek,
        startDay: dynamicStartDay,
        endOccurrence: dynamicEndWeek,
        endDay: dynamicEndDay,
      },
      yearOption: {
        type: scheduleMode,
        plannedMonth: plannedMonth,
        startDate: fixedStartDay,
        endDate: fixedEndDay,
        startOccurrence: dynamicStartWeek,
        startDay: dynamicStartDay,
        endOccurrence: dynamicEndWeek,
        endDay: dynamicEndDay,
      },
    }),
    [
      repeatEnabled,
      plannedStartDay,
      plannedEndDay,
      scheduleMode,
      fixedStartDay,
      fixedEndDay,
      dynamicStartWeek,
      dynamicStartDay,
      dynamicEndWeek,
      dynamicEndDay,
      plannedMonth,
    ]
  );
  useEffect(() => {
    if (onRepeatToggleChange) {
      onRepeatToggleChange(repeatData);
    }
  }, [repeatData, onRepeatToggleChange]);

  // Handle repeat toggle with notification to parent
  const handleRepeatToggle = (checked: boolean) => {
    setRepeatEnabled(checked);
    if (onRepeatToggleChange) {
      onRepeatToggleChange({
        weekOption: { startDay: plannedStartDay, endDay: plannedEndDay },
        repeatEnabled: true,
        monthOption: {
          type: scheduleMode,
          startDate: fixedStartDay,
          endDate: fixedEndDay,
          startOccurrence: dynamicStartWeek,
          startDay: dynamicStartDay,
          endOccurrence: dynamicEndWeek,
          endDay: dynamicEndDay,
        },
        yearOption: {
          type: scheduleMode,
          plannedMonth: plannedMonth,
          startDate: fixedStartDay,
          endDate: fixedEndDay,
          startOccurrence: dynamicStartWeek,
          startDay: dynamicStartDay,
          endOccurrence: dynamicEndWeek,
          endDay: dynamicEndDay,
        },
      });
    }
  };

  // Get start date from formData (if available) or fall back to task data
  const getStartDate = (): string => {
    let dateToFormat = null;

    // If formData has a valid startDate, use it
    if (formData?.startDate) {
      dateToFormat = dayjs.isDayjs(formData?.startDate)
        ? formData.startDate.toDate()
        : formData.startDate;
    } else {
      // Otherwise fall back to task's start_date
      dateToFormat = task?.start_date ? task.start_date : new Date();
    }

    return formatDate(dateToFormat);
  };

  // Get start date dynamically
  const startDate = getStartDate();
  // Generate summary from handler
  const summary = getRepeatSummary();

  // Weekly specific UI
  const renderWeeklyUI = () => (
    <Box>
      <Box sx={{ display: "flex", gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" sx={{ color: "#666" }}>
            {t("plannedStartDay", {
              ns: "planner",
              defaultValue: langDefaultValues.PLANNED_START_DAY,
            })}
          </Typography>
          <FormControl fullWidth size="small">
            <Select
              value={plannedStartDay}
              onChange={(e) => handleStartDayChange(e.target.value as string)}
              sx={{
                bgcolor: "white",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#e0e0e0",
                },
                "& .MuiSelect-select": {
                  paddingY: 1.2,
                  paddingX: 2,
                  fontWeight: 500,
                },
              }}
            >
              {daysOfWeek.map((day) => (
                <MenuItem key={day.value} value={day.value}>
                  {day.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" sx={{ color: "#666" }}>
            {t("plannedEndDay", {
              ns: "planner",
              defaultValue: langDefaultValues.PLANNED_END_DAY,
            })}
          </Typography>
          <FormControl fullWidth size="small">
            <Select
              value={plannedEndDay}
              onChange={(e) => handleEndDayChange(e.target.value as string)}
              sx={{
                bgcolor: "white",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#e0e0e0",
                },
                "& .MuiSelect-select": {
                  paddingY: 1.2,
                  paddingX: 2,
                  fontWeight: 500,
                },
              }}
            >
              {daysOfWeek.map((day) => (
                <MenuItem key={day.value} value={day.value}>
                  {day.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          bgcolor: "white",
          border: "1px solid #e0e0e0",
          borderRadius: 1,
        }}
      >
        <Typography variant="body2" sx={{ color: "#666" }}>
          {t("thisTaskWillBeScheduledToRepeatToRepeatEvery", {
            ns: "planner",
            defaultValue:
              langDefaultValues.THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT_EVERY,
          })}{" "}
          <b>{getFrequencyDisplayName()}</b>,{" "}
          {t("startingFrom", {
            ns: "planner",
            defaultValue: langDefaultValues.STARTING_FROM,
          })}{" "}
          <b>{startDate}</b>.{" "}
          {t("eachOccurrenceWillStartOn", {
            ns: "planner",
            defaultValue: langDefaultValues.EACH_OCCURRENCE_WILL_START_ON,
          })}{" "}
          <b>{getDayFullName(summary.startDay)}</b>{" "}
          {t("and", { ns: "common", defaultValue: langDefaultValues.AND })}{" "}
          {t("endOn", {
            ns: "planner",
            defaultValue: langDefaultValues.END_ON,
          })}{" "}
          <b>{getDayFullName(summary.endDay)}</b>.
        </Typography>
      </Paper>
    </Box>
  );

  // Monthly specific UI
  const renderMonthlyUI = () => {
    const monthlyRepeatSummary = getMonthlyRepeatSummary();

    return (
      <Box>
        {/* Schedule Type Selection */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
            {t("scheduleType", {
              ns: "planner",
              defaultValue: langDefaultValues.SCHEDULE_TYPE,
            })}
          </Typography>
          <RadioGroup
            value={scheduleMode}
            onChange={(e) => handleScheduleModeChange(e.target.value)}
            row
          >
            <FormControlLabel
              value="fixed"
              control={<Radio size="small" />}
              label={
                <Typography variant="body2">
                  {t("fixedDates", {
                    ns: "planner",
                    defaultValue: langDefaultValues.FIXED_DATES,
                  })}
                </Typography>
              }
            />
            <FormControlLabel
              value="dynamic"
              control={<Radio size="small" />}
              label={
                <Typography variant="body2">
                  {t("dynamicWeekdays", {
                    ns: "planner",
                    defaultValue: langDefaultValues.DYNAMIC_WEEKDAYS,
                  })}
                </Typography>
              }
            />
          </RadioGroup>
        </Box>

        {/* Fixed Dates Mode */}
        {scheduleMode === "fixed" && (
          <Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              {/* Start Date */}
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                  {t("plannedStartDate", {
                    ns: "planner",
                    defaultValue: langDefaultValues.PLANNED_START_DATE,
                  })}
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={fixedStartDay}
                    onChange={(e) =>
                      handleFixedStartDayChange(e.target.value as string)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {getAvailableDaysForMonth("January").map((day) => (
                      <MenuItem key={day.value} value={day.value}>
                        {day.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              {/* End Date */}
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                  {t("plannedEndDate", {
                    ns: "planner",
                    defaultValue: langDefaultValues.PLANNED_END_DATE,
                  })}
                </Typography>
                <FormControl fullWidth size="small">
                  <Select
                    value={fixedEndDay}
                    onChange={(e) =>
                      handleFixedEndDayChange(e.target.value as string)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {getFilteredEndDays().map((day) => (
                      <MenuItem key={day.value} value={day.value}>
                        {day.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* Fixed Mode Summary */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mt: 2,
                bgcolor: "white",
                border: "1px solid #e0e0e0",
                borderRadius: 1,
              }}
            >
              <Typography variant="body2" sx={{ color: "#666" }}>
                {t("thisTaskWillBeScheduledToRepeat", {
                  ns: "planner",
                  defaultValue:
                    langDefaultValues.THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT,
                })}{" "}
                <b>
                  {t("every", {
                    ns: "common",
                    defaultValue: langDefaultValues.EVERY,
                  })}{" "}
                  {getFrequencyDisplayName()}
                </b>
                ,{" "}
                {t("startingFrom", {
                  ns: "planner",
                  defaultValue: langDefaultValues.STARTING_FROM,
                })}{" "}
                <b>{startDate}</b>.
              </Typography>
              <Typography variant="body2" sx={{ color: "#666", mt: 1 }}>
                {t("eachOccurrenceWillStartOnThe", {
                  ns: "planner",
                  defaultValue:
                    langDefaultValues.EACH_OCCURRENCE_WILL_START_ON_THE,
                })}{" "}
                <b>{monthlyRepeatSummary.startDay}</b>{" "}
                {t("day", {
                  ns: "common",
                  defaultValue: langDefaultValues.DAY,
                })}{" "}
                {t("and", {
                  ns: "common",
                  defaultValue: langDefaultValues.AND,
                })}{" "}
                {t("endOnThe", {
                  ns: "planner",
                  defaultValue: langDefaultValues.END_ON_THE,
                })}{" "}
                <b>
                  {monthlyRepeatSummary.endDay ===
                  ordinalSuffix(parseInt(MONTH_END_OPTION.value))
                    ? t("last", {
                        ns: "common",
                        defaultValue: langDefaultValues.LAST,
                      })
                    : monthlyRepeatSummary.endDay}
                </b>{" "}
                {t("dayOfEachScheduledMonth", {
                  ns: "planner",
                  defaultValue: langDefaultValues.DAY_OF_EACH_SCHEDULED_MONTH,
                })}
                .
              </Typography>
            </Paper>
          </Box>
        )}

        {/* Dynamic Weekdays Mode */}
        {scheduleMode === "dynamic" && (
          <Box>
            {/* Start Day */}
            <Box>
              <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                {t("plannedStartDay", {
                  ns: "planner",
                  defaultValue: langDefaultValues.PLANNED_START_DAY,
                })}
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", mb: 1, ml: 1 }}
                  >
                    {t("occurrence", {
                      ns: "planner",
                      defaultValue: langDefaultValues.OCCURRENCE,
                    })}
                  </Typography>
                  <Select
                    value={dynamicStartWeek}
                    onChange={(e) =>
                      handleDynamicStartWeekChange(e.target.value as number)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {weekNumbers.map((week) => (
                      <MenuItem key={week.value} value={week.value}>
                        {week.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", mb: 1, ml: 1 }}
                  >
                    {t("Day", {
                      ns: "common",
                      defaultValue: langDefaultValues.DAY,
                    })}
                  </Typography>
                  <Select
                    value={dynamicStartDay}
                    onChange={(e) =>
                      handleDynamicStartDayChange(e.target.value as string)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {weekdays.map((day) => (
                      <MenuItem key={day.value} value={day.value}>
                        {day.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* End Day */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                {t("plannedEndDay", {
                  ns: "planner",
                  defaultValue: langDefaultValues.PLANNED_END_DAY,
                })}
              </Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", mb: 1, ml: 1 }}
                  >
                    {t("occurrence", {
                      ns: "planner",
                      defaultValue: langDefaultValues.OCCURRENCE,
                    })}
                  </Typography>
                  <Select
                    value={dynamicEndWeek}
                    onChange={(e) =>
                      handleDynamicEndWeekChange(e.target.value as number)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {getFilteredEndWeeks().map((week) => (
                      <MenuItem key={week.value} value={week.value}>
                        {week.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", mb: 1, ml: 1 }}
                  >
                    {t("Day", {
                      ns: "common",
                      defaultValue: langDefaultValues.DAY,
                    })}
                  </Typography>
                  <Select
                    value={dynamicEndDay}
                    onChange={(e) =>
                      handleDynamicEndDayChange(e.target.value as string)
                    }
                    sx={{
                      bgcolor: "white",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#e0e0e0",
                      },
                      "& .MuiSelect-select": {
                        paddingY: 1.2,
                        paddingX: 2,
                        fontWeight: 500,
                      },
                    }}
                  >
                    {weekdays.map((day) => (
                      <MenuItem key={day.value} value={day.value}>
                        {day.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </Box>

            {/* Dynamic Mode Summary */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                mt: 2,
                bgcolor: "white",
                border: "1px solid #e0e0e0",
                borderRadius: 1,
              }}
            >
              <Typography variant="body2" sx={{ color: "#666" }}>
                {t("thisTaskWillBeScheduledToRepeatToRepeat", {
                  ns: "planner",
                  defaultValue:
                    langDefaultValues.THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT,
                })}{" "}
                <b>
                  {t("every", {
                    ns: "planner",
                    defaultValue: langDefaultValues.EVERY,
                  })}{" "}
                  {getFrequencyDisplayName()}
                </b>
                ,{" "}
                {t("startingFrom", {
                  ns: "planner",
                  defaultValue: langDefaultValues.STARTING_FROM,
                })}{" "}
                <b>{startDate}</b>.{" "}
                {t("eachOccurrenceWillStartOnThe", {
                  ns: "planner",
                  defaultValue:
                    langDefaultValues.EACH_OCCURRENCE_WILL_START_ON_THE,
                })}{" "}
                <b>
                  {monthlyRepeatSummary.startWeek}{" "}
                  {monthlyRepeatSummary.startDay}
                </b>{" "}
                {t("and", {
                  ns: "common",
                  defaultValue: langDefaultValues.AND,
                })}{" "}
                {t("endOnThe", {
                  ns: "planner",
                  defaultValue: langDefaultValues.END_ON_THE,
                })}{" "}
                <b>
                  {monthlyRepeatSummary.endWeek} {monthlyRepeatSummary.endDay}
                </b>{" "}
                {t("ofEachScheduledMonth", {
                  ns: "planner",
                  defaultValue: langDefaultValues.OF_EACH_SCHEDULED_MONTH,
                })}
                .
              </Typography>
            </Paper>
          </Box>
        )}
      </Box>
    );
  };

  // Yearly UI
  const renderYearlyUI = () => (
    <Box>
      <Box>
        <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
          {t("plannedMonth", {
            ns: "planner",
            defaultValue: langDefaultValues.PLANNED_MONTH,
          })}
        </Typography>
        <FormControl fullWidth size="small">
          <Select
            value={plannedMonth}
            onChange={(e) => handleMonthChange(e.target.value as string)}
            sx={{
              bgcolor: "white",
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: "#e0e0e0",
              },
              "& .MuiSelect-select": {
                paddingY: 1.2,
                paddingX: 2,
                fontWeight: 500,
              },
            }}
          >
            {monthOptions.map((month) => (
              <MenuItem key={month} value={month}>
                {month}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Schedule Type */}
      <Box sx={{ mt: 2, mb: 2 }}>
        <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
          {t("scheduleType", {
            ns: "planner",
            defaultValue: langDefaultValues.SCHEDULE_TYPE,
          })}
        </Typography>
        <RadioGroup
          value={scheduleMode}
          onChange={(e) => handleScheduleModeChange(e.target.value)}
          row
        >
          <FormControlLabel
            value="fixed"
            control={<Radio size="small" />}
            label={
              <Typography variant="body2">
                {t("fixedDates", {
                  ns: "planner",
                  defaultValue: langDefaultValues.FIXED_DATES,
                })}
              </Typography>
            }
          />
          <FormControlLabel
            value="dynamic"
            control={<Radio size="small" />}
            label={
              <Typography variant="body2">
                {t("dynamicWeekdays", {
                  ns: "planner",
                  defaultValue: langDefaultValues.DYNAMIC_WEEKDAYS,
                })}
              </Typography>
            }
          />
        </RadioGroup>
      </Box>

      {/* Fixed Dates Mode */}
      {scheduleMode === "fixed" && (
        <Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            {/* Start Date */}
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                {t("plannedStartDate", {
                  ns: "planner",
                  defaultValue: langDefaultValues.PLANNED_START_DATE,
                })}
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={fixedStartDay}
                  onChange={(e) =>
                    handleFixedStartDayChange(e.target.value as string)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {getAvailableDaysForMonth(plannedMonth).map((day) => (
                    <MenuItem key={day.value} value={day.value}>
                      {day.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* End Date */}
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                {t("plannedEndDate", {
                  ns: "planner",
                  defaultValue: langDefaultValues.PLANNED_END_DATE,
                })}
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={fixedEndDay}
                  onChange={(e) =>
                    handleFixedEndDayChange(e.target.value as string)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {getFilteredEndDays().map((day) => (
                    <MenuItem key={day.value} value={day.value}>
                      {day.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Fixed Mode Summary */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mt: 2,
              bgcolor: "white",
              border: "1px solid #e0e0e0",
              borderRadius: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: "#666" }}>
              {t("thisTaskWillBeScheduledToRepeat", {
                ns: "planner",
                defaultValue:
                  langDefaultValues.THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT,
              })}{" "}
              <b>
                {t("every", {
                  ns: "common",
                  defaultValue: langDefaultValues.EVERY,
                })}{" "}
                {getFrequencyDisplayName()}
              </b>
              ,{" "}
              {t("startingFrom", {
                ns: "planner",
                defaultValue: langDefaultValues.STARTING_FROM,
              })}{" "}
              <b>{startDate}</b>.
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1 }}>
              {t("eachOccurrenceWillStartOn", {
                ns: "planner",
                defaultValue: langDefaultValues.EACH_OCCURRENCE_WILL_START_ON,
              })}{" "}
              <b>
                {ordinalSuffix(parseInt(fixedStartDay))} {"of"} {plannedMonth}
              </b>{" "}
              {t("and", { ns: "common", defaultValue: langDefaultValues.AND })}{" "}
              {t("endOn", {
                ns: "planner",
                defaultValue: langDefaultValues.END_ON,
              })}{" "}
              <b>
                {fixedEndDay === MONTH_END_OPTION.value
                  ? t("last", {
                      ns: "common",
                      defaultValue: langDefaultValues.LAST,
                    }) +
                    " " +
                    t("day", {
                      ns: "common",
                      defaultValue: langDefaultValues.DAY,
                    })
                  : ordinalSuffix(parseInt(fixedEndDay))}{" "}
                {"of"} {plannedMonth}
              </b>{" "}
              {t("everyYear", {
                ns: "planner",
                defaultValue: langDefaultValues.EVERY_YEAR,
              })}
              .
            </Typography>
          </Paper>

          {/* February warning */}
          {plannedMonth === "February" &&
            (parseInt(fixedStartDay) > 28 || parseInt(fixedEndDay) > 28) && (
              <Box sx={{ display: "flex", alignItems: "start", gap: 1, mt: 2 }}>
                <InfoIcon
                  sx={{ color: "warning.main", fontSize: "1rem", mt: 0.5 }}
                />
                <Typography variant="caption" sx={{ color: "#666" }}>
                  {t("februaryDaysWarning", {
                    ns: "planner",
                    defaultValue: langDefaultValues.FEBRUARY_DAYS_WARNING,
                  })}
                </Typography>
              </Box>
            )}
        </Box>
      )}

      {/* Dynamic Weekdays Mode */}
      {scheduleMode === "dynamic" && (
        <Box>
          {/* Start Day */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
              {t("plannedStartDay", {
                ns: "planner",
                defaultValue: langDefaultValues.PLANNED_START_DAY,
              })}
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <FormControl size="small" sx={{ flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ color: "#666", mb: 1, ml: 1 }}
                >
                  {t("occurrence", {
                    ns: "planner",
                    defaultValue: langDefaultValues.OCCURRENCE,
                  })}
                </Typography>
                <Select
                  value={dynamicStartWeek}
                  onChange={(e) =>
                    handleDynamicStartWeekChange(e.target.value as number)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {weekNumbers.map((week) => (
                    <MenuItem key={week.value} value={week.value}>
                      {week.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ color: "#666", mb: 1, ml: 1 }}
                >
                  {t("Day", {
                    ns: "common",
                    defaultValue: langDefaultValues.DAY,
                  })}
                </Typography>
                <Select
                  value={dynamicStartDay}
                  onChange={(e) =>
                    handleDynamicStartDayChange(e.target.value as string)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {weekdays.map((day) => (
                    <MenuItem key={day.value} value={day.value}>
                      {day.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* End Day */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
              {t("plannedEndDay", {
                ns: "planner",
                defaultValue: langDefaultValues.PLANNED_END_DAY,
              })}
            </Typography>
            <Box sx={{ display: "flex", gap: 1 }}>
              <FormControl size="small" sx={{ flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ color: "#666", mb: 1, ml: 1 }}
                >
                  {t("occurrence", {
                    ns: "planner",
                    defaultValue: langDefaultValues.OCCURRENCE,
                  })}
                </Typography>
                <Select
                  value={dynamicEndWeek}
                  onChange={(e) =>
                    handleDynamicEndWeekChange(e.target.value as number)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {getFilteredEndWeeks().map((week) => (
                    <MenuItem key={week.value} value={week.value}>
                      {week.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{ color: "#666", mb: 1, ml: 1 }}
                >
                  {t("Day", {
                    ns: "common",
                    defaultValue: langDefaultValues.DAY,
                  })}
                </Typography>
                <Select
                  value={dynamicEndDay}
                  onChange={(e) =>
                    handleDynamicEndDayChange(e.target.value as string)
                  }
                  sx={{
                    bgcolor: "white",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#e0e0e0",
                    },
                    "& .MuiSelect-select": {
                      paddingY: 1.2,
                      paddingX: 2,
                      fontWeight: 500,
                    },
                  }}
                >
                  {weekdays.map((day) => (
                    <MenuItem key={day.value} value={day.value}>
                      {day.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          {/* Dynamic Mode Summary */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mt: 2,
              bgcolor: "white",
              border: "1px solid #e0e0e0",
              borderRadius: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: "#666" }}>
              {t("thisTaskWillBeScheduledToRepeat", {
                ns: "planner",
                defaultValue:
                  langDefaultValues.THIS_TASK_WILL_BE_SCHEDULED_TO_REPEAT,
              })}{" "}
              <b>
                {t("every", {
                  ns: "planner",
                  defaultValue: langDefaultValues.EVERY,
                })}{" "}
                {getFrequencyDisplayName()}
              </b>
              ,{" "}
              {t("startingFrom", {
                ns: "planner",
                defaultValue: langDefaultValues.STARTING_FROM,
              })}{" "}
              <b>{startDate}</b>.
            </Typography>
            <Typography variant="body2" sx={{ color: "#666", mt: 1 }}>
              {t("eachOccurrenceWillStartOnThe", {
                ns: "planner",
                defaultValue:
                  langDefaultValues.EACH_OCCURRENCE_WILL_START_ON_THE,
              })}{" "}
              <b>
                {getMonthlyRepeatSummary().startWeek}{" "}
                {getMonthlyRepeatSummary().startDay}
              </b>{" "}
              {t("and", { ns: "common", defaultValue: langDefaultValues.AND })}{" "}
              {t("endOnThe", {
                ns: "planner",
                defaultValue: langDefaultValues.END_ON_THE,
              })}{" "}
              <b>
                {getMonthlyRepeatSummary().endWeek}{" "}
                {getMonthlyRepeatSummary().endDay}
              </b>{" "}
              {t("of", { ns: "common", defaultValue: langDefaultValues.OF })}{" "}
              <b>{plannedMonth}</b>{" "}
              {t("everyYear", {
                ns: "planner",
                defaultValue: langDefaultValues.EVERY_YEAR,
              })}
              .
            </Typography>
          </Paper>
        </Box>
      )}
    </Box>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        mt: 1,
        backgroundColor: "#F0F6FA",
        borderRadius: repeatEnabled ? "10px 10px 0px 0px" : "10px",
        margin: "auto",
      }}
    >
      <Stack spacing={0}>
        <Box
          sx={{
            display: "flex",
            borderRadius: repeatEnabled ? "10px 10px 0px 0px" : "10px",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "#DDE6ED",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography
              variant="body1"
              sx={{ fontWeight: 500, color: "#333", padding: 1.2 }}
            >
              {t("Repeat", {
                ns: "planner",
                defaultValue: langDefaultValues.REPEAT,
              })}
            </Typography>
          </Box>
          <Switch
            checked={repeatEnabled}
            disabled={disableRepeat}
            onChange={(e) => handleRepeatToggle(e.target.checked)}
            sx={{
              "& .Mui-disabled": {
                color: "grey",
                ".MuiSwitch-thumb": {
                  backgroundColor: "lightgray",
                },
                ".MuiSwitch-track": {
                  backgroundColor: "lightgray",
                },
              },
              "& .MuiSwitch-switchBase.Mui-checked": {
                color: "#fff",
              },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                backgroundColor: "#FA4616",
                opacity: 1,
              },
              "& .MuiSwitch-track": {
                backgroundColor: "#ccc",
                opacity: 1,
              },
            }}
          />
        </Box>
        {repeatEnabled && (
          <Box sx={{ p: 2, backgroundColor: "#F0F6FA" }}>
            {/* Frequency Type Indicator (replacing dropdown) */}
            <Box sx={{ mb: 2, display: "flex", alignItems: "center" }}>
              <InfoIcon sx={{ color: "#666", fontSize: "1rem", mr: 0.5 }} />{" "}
              <Typography variant="body2" sx={{ color: "#666", mr: 2 }}>
                {" "}
                {t("repeatsEvery", {
                  ns: "planner",
                  defaultValue: langDefaultValues.REPEATS_EVERY,
                })}{" "}
                {getFrequencyDisplayName()}
              </Typography>
            </Box>
            <Divider sx={{ mb: 2, borderColor: "#e0e0e0" }} />
            {/* Optional repeat every setting - currently hidden */}
            <Box sx={{ mb: 2, display: "none" }}>
              <Typography variant="body2" sx={{ color: "#666" }}>
                {t("repeatEvery", {
                  ns: "planner",
                  defaultValue: langDefaultValues.REPEAT_EVERY,
                })}
              </Typography>
              <TextField
                fullWidth
                size="small"
                type="number"
                value={repeatEvery}
                onChange={(e) => setRepeatEvery(parseInt(e.target.value, 10))}
                inputProps={{ min: 1, max: 12 }}
                sx={{
                  bgcolor: "white",
                  "& .MuiOutlinedInput-root": {
                    "& fieldset": {
                      borderColor: "#e0e0e0",
                    },
                  },
                }}
              />
            </Box>

            {/* Render different UI based on detected frequency */}
            {repeatType === "weekly" && renderWeeklyUI()}
            {repeatType === "monthly" && renderMonthlyUI()}
            {repeatType === "yearly" && renderYearlyUI()}
          </Box>
        )}
      </Stack>
    </Paper>
  );
};

export default RepeatSettingsUI;
