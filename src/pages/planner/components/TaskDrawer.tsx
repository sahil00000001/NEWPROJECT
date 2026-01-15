import { Drawer, Box, Typography, Button, IconButton } from "@mui/material";
import { useTranslation } from "react-i18next";
import CloseIcon from "@mui/icons-material/Close";
import dayjs from "dayjs";

// Custom components
import CInput from "../../../components/formComponents/Input";
import CDatePicker from "../../../components/formComponents/DatePicker";
import { palette } from "../../../theme/palette";

// Import interfaces and handler
import { TaskDrawerProps } from "../models/TaskDrawerModel";
import { TaskDrawerHandler } from "../handlers/TaskDrawerHandler";
import RepeatSettingsUI from "./RepeatSettingsUI";
import { boxStyles, usePlannerStyles } from "../PlannerStyles";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";

const TaskDrawer: React.FC<TaskDrawerProps> = ({
  open,
  onClose,
  task,
  onSave,
  statusList,
  formatDate,
  siteLocale,
  datesOffset,
}) => {
  const { t } = useTranslation(["planner", "common"]);
  const colors = palette();

  // Use the custom hook for form handling
  const {
    control,
    handleSubmit,
    formData,
    errors,
    isValid,
    isDirty,
    statusOptions,
    isRestricted,
    repeatEnabled,
    validationDates,
    onSubmit,
    handleCancel,
    Controller,
    shouldShowRepeatSettings,
    formatFrequency,
    dateFormat,
    // forecastStartDate,
    handleRepeatToggleChange,
    getMaxEndDate,
    warningDialogOpen,
    setWarningDialogOpen,
    dialogCancelContent,
    handleWarningDialog,
  } = TaskDrawerHandler(task, statusList,siteLocale, onSave, onClose,datesOffset);
  const classes = usePlannerStyles();
  const showRepeatSettings = shouldShowRepeatSettings(task?.frequency);

  return (
    <Drawer
      sx={{
        flexShrink: 0,
        zIndex: 1300,
        "& .MuiDrawer-paper": {
          width: "40%",
          backgroundColor: colors.common.white,
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 92px)",
          maxHeight: "calc(100vh - 92px)",
          marginTop: "64px",
          marginBottom: "28px",
        },
      }}
      anchor="right"
      open={open}
      onClose={handleCancel}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          backgroundColor: colors.common.white,
          borderBottom: `1px solid ${colors.grey[200]}`,
          padding: "10px 18px 10px 18px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography
            variant="h6"
            component="h2"
            fontWeight={500}
            sx={{ color: colors.grey[900] }}
          >
            <i className="fas fa-calendar-check"></i>{" "}
            {[formatFrequency(task?.frequency), task?.assetName]
              .filter(Boolean)
              .join(" | ")}
          </Typography>
          <IconButton
            edge="end"
            color="inherit"
            onClick={onClose}
            aria-label="close"
            sx={{
              p: 1,
              "&:hover": {
                backgroundColor: "rgba(255, 128, 0, 0.08)",
              },
            }}
          >
            <CloseIcon sx={{ fontSize: "28px", color: colors.common.orange }} />
          </IconButton>
        </Box>
      </Box>
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          p: 4,
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-track": {
            background: colors.grey[100],
          },
          "&::-webkit-scrollbar-thumb": {
            background: colors.grey[400],
            borderRadius: "4px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: colors.grey[600],
          },
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="task-drawer-form">
          <Box className={classes?.maintenanceinputGroup}>
            <Controller
              name="assetType"
              control={control}
              render={({ field }) => (
                <CInput
                  name={field.name}
                  label={t("assetType", {
                    ns: "planner",
                    defaultValue: "Asset Type",
                  })}
                  placeholder={t("assetType", {
                    ns: "planner",
                    defaultValue: "Asset Type",
                  })}
                  control={control}
                  formData={formData}
                  errors={errors.assetType?.message}
                  disabled={true}
                  datatestid="assetType-input"
                />
              )}
            />
            <Controller
              name="assetName"
              control={control}
              render={({ field }) => (
                <CInput
                  name={field.name}
                  label={t("assetName", {
                    ns: "planner",
                    defaultValue: "Asset Name",
                  })}
                  placeholder={t("asset", {
                    ns: "planner",
                    defaultValue: "Asset",
                  })}
                  control={control}
                  formData={formData}
                  errors={errors.assetName?.message}
                  disabled={true}
                  datatestid="asset-input"
                />
              )}
            />
          </Box>
          <Box className={classes?.maintenanceinputGroup}>
            <Controller
              name="text"
              control={control}
              render={({ field }) => (
                <CInput
                  name={field.name}
                  label={t("task", { ns: "planner", defaultValue: "Task" })}
                  placeholder={t("task", {
                    ns: "planner",
                    defaultValue: "Task",
                  })}
                  control={control}
                  formData={formData}
                  errors={errors.text?.message}
                  disabled={true}
                  datatestid="task-input"
                />
              )}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <CAutocomplete
                  name={field.name}
                  label={"Status"}
                  options={statusOptions}
                  control={control}
                  disabled={isRestricted}
                  multiple={false}
                  defaultValue={task?.status}
                  datatestid="status-autocomplete"
                />
              )}
            />
          </Box>
          <Box sx={{ mb: 2 }}>
            <Controller
              name="comment"
              control={control}
              render={({ field }) => (
                <CInput
                  name={field.name}
                  label={t("comment", {
                    ns: "planner",
                    defaultValue: "Comment",
                  })}
                  placeholder={t("enterComment", {
                    ns: "planner",
                    defaultValue: "Enter Comment",
                  })}
                  control={control}
                  formData={formData}
                  errors={errors.comment?.message}
                  multiline
                  rows={2}
                  maxLength={500}
                  datatestid="comment-input"
                />
              )}
            />
          </Box>
          <Box sx={{ mb: 2 }}>
            <Box sx={boxStyles.container}>
              <Box sx={boxStyles.header}>
                <Typography sx={{ fontWeight: 500 }}>
                  {t("plannedTask", {
                    ns: "planner",
                    defaultValue: "Planned Task",
                  })}
                </Typography>
              </Box>
              {/* Content */}
              <Box sx={boxStyles.content}>
                {/* Date Pickers Container */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-around",
                    gap: 2,
                    flexWrap: "wrap",
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: "250px" }}>
                    <Controller
                      name="startDate"
                      control={control}
                      render={({ field }) => (
                        <CDatePicker
                          name={field.name}
                          label={t("plannedStartDate", {
                            ns: "planner",
                            defaultValue: "Planned Start Date",
                          })}
                          placeholder={t("selectStartDate", {
                            ns: "planner",
                            defaultValue: "Select Start Date",
                          })}
                          control={control}
                          formData={formData}
                          errors={errors}
                          format={dateFormat}
                          disabled={isRestricted}
                          datatestid="startDate-picker"
                          minDate={dayjs(validationDates?.minDate).startOf(
                            "day"
                          )}
                          maxDate={dayjs(
                            getMaxEndDate(
                              task?.frequency,
                              new Date(task?.forecastEndDate)
                            )
                          ).startOf("day")}
                        />
                      )}
                    />
                  </Box>

                  {/* Conditionally render Planned End Date based on repeat status */}
                  {!repeatEnabled && (
                    <Box sx={{ flex: 1, minWidth: "250px" }}>
                      <Controller
                        name="endDate"
                        control={control}
                        render={({ field }) => (
                          <CDatePicker
                            name={field.name}
                            label={t("plannedEndDate", {
                              ns: "planner",
                              defaultValue: "Planned End Date",
                            })}
                            placeholder={t("selectEndDate", {
                              ns: "planner",
                              defaultValue: "Select End Date",
                            })}
                            control={control}
                            formData={formData}
                            errors={errors}
                            format={dateFormat}
                            minDate={
                              formData.startDate
                                ? dayjs(formData?.startDate).startOf("day")
                                : dayjs(validationDates?.minDate).startOf("day")
                            }
                            maxDate={dayjs(
                              getMaxEndDate(
                                task?.frequency,
                                new Date(task?.forecastEndDate)
                              )
                            ).startOf("day")}
                            disabled={isRestricted}
                            datatestid="endDate-picker"
                          />
                        )}
                      />
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Box>
          {showRepeatSettings && (
            <RepeatSettingsUI
              task={task}
              disableRepeat={isRestricted}
              formData={formData}
              formatDate={formatDate}
              onRepeatToggleChange={handleRepeatToggleChange}
            />
          )}
        </form>
      </Box>
      <Box
        sx={{
          position: "sticky",
          bottom: 0,
          backgroundColor: colors.common.white,
          p: 2,
          borderTop: `1px solid ${colors.grey[200]}`,
          boxShadow: "0 -2px 4px rgba(0,0,0,0.1)",
          display: "flex",
          justifyContent: "flex-end",
          gap: 2,
        }}
      >
        <Button
          sx={{
            textTransform: "capitalize",
            borderRadius: "8px",
            borderColor: colors.grey[600],
            color: colors.grey[600],
            "&:hover": {
              borderColor: colors.grey[600],
              backgroundColor: `${colors.grey[600]}1A`,
            },
          }}
          variant="outlined"
          onClick={handleWarningDialog}
        >
          {t("cancel", { ns: "common", defaultValue: "Cancel" })}
        </Button>
        <Button
          sx={{
            textTransform: "capitalize",
            backgroundColor: colors.common.orange,
            borderRadius: "8px",
            "&:hover": {
              backgroundColor: colors.buttonStates.active.hover,
            },
          }}
          disabled={!isValid || !isDirty}
          type="submit"
          form="task-drawer-form"
          variant="contained"
        >
          {t("save", { ns: "common", defaultValue: "Save" })}
        </Button>
      </Box>
      <DeleteConfirmationPopup
        open={warningDialogOpen}
        dialogCancelContent={dialogCancelContent}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={() => handleCancel()}
        warning={true}
      />
    </Drawer>
  );
};

export default TaskDrawer;