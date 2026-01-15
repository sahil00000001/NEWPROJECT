import {
  Box,
  Typography,
  Switch,
  TextField,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Autocomplete,
  CircularProgress,
  Checkbox,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import dayjs from "dayjs";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import Button from "../../../../components/formComponents/Button";
import { showToast } from "../../../toast/Toast";
import AddCoverHandler from "./AddCoverHandler";
import useDateTimeUtil from "../../../../core/utilities/dateTimeUtil";

interface AddCoverProps {
  onSave?: (coverData: CoverData) => void;
  onCancel?: () => void;
}

interface CoverData {
  id?: string;
  startDate: Date | null;
  endDate: Date | null;
  delegatedUserEmail: string;
  reason: string;
  status: boolean;
}

const AddCover: React.FC<AddCoverProps> = ({ onCancel }) => {
  const { t } = useTranslation(["users"]);
  const [coverEnabled, setCoverEnabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { getFormattedDateTime } = useDateTimeUtil();

  const {
    userOptions,
    isLoadingUsers,
    usersError,
    coverRecords,
    isLoadingCovers,
    createCover,
    getUserNameByEmail,
  } = AddCoverHandler({});

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isDirty },
    watch,
    setValue,
    reset,
  } = useForm<CoverData>({
    defaultValues: {
      startDate: null,
      endDate: null,
      delegatedUserEmail: "",
      reason: "",
      status: true,
    },
    mode: "onSubmit",
  });

  const watchedStartDate = watch("startDate");

  const handleToggleChange = (checked: boolean) => {
    setCoverEnabled(checked);
    if (!checked) {
      setValue("startDate", null);
      setValue("endDate", null);
      setValue("delegatedUserEmail", "");
      setValue("reason", "");
    }
  };

  const onSubmit = async (
    data: CoverData,
    event?: React.BaseSyntheticEvent
  ) => {
    if (!data.startDate || !data.endDate) return;
    data.startDate = new Date(data.startDate);
    data.endDate = new Date(data.endDate);

    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    setIsSubmitting(true);

    try {
      const success = await createCover(data);
      if (success) {
        showToast(t("coverSavedSuccess", { ns: ["users"] }), "success");
        reset();
      } else {
      }
    } catch (error) {
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    reset();
    onCancel?.();
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return "";
    return String(getFormattedDateTime({ date, showTime: false }))!;
  };

  const watchedValues = watch();
  const isMandatoryFieldsFilled =
    watchedValues.startDate &&
    watchedValues.endDate &&
    watchedValues.delegatedUserEmail &&
    watchedValues.reason?.trim();

  const isSaveDisabled =
    !isValid || !isDirty || !isMandatoryFieldsFilled || isSubmitting;

  const formControlOverrides = {
    "& .MuiFormControl-root": {
      height: "auto !important",
      minHeight: "auto !important",
    },
    "& .MuiTextField-root": {
      height: "auto !important",
      minHeight: "auto !important",
    },
    "& .MuiOutlinedInput-root": {
      height: "auto !important",
      minHeight: "40px !important",
    },
    "& .MuiInputBase-root": {
      height: "auto !important",
      minHeight: "40px !important",
    },
    "& .MuiInputBase-multiline": {
      height: "auto !important",
      minHeight: "auto !important",
    },
  };

  return (
    <Box
      sx={{
        position: "relative",
        zIndex: 1,
        maxWidth: "100%",
        overflow: "hidden",
        ...formControlOverrides,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          mt: 1,
          backgroundColor: "#F0F6FA",
          borderRadius: coverEnabled ? "10px 10px 10px 10px" : "10px",
          margin: "auto",
          position: "relative",
          zIndex: 2,
          maxWidth: "100%",
          overflow: "hidden",
        }}
      >
        <Stack spacing={0}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              borderRadius: coverEnabled ? "10px 10px 0px 0px" : "10px",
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
                {t("addCover", { ns: ["users"] })}
              </Typography>
            </Box>
            <Switch
              checked={coverEnabled}
              onChange={(e) => handleToggleChange(e.target.checked)}
              sx={{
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

          {/* Content - Only show when enabled */}
          {coverEnabled && (
            <Box
              sx={{
                pt: 2,
                px: 2,
                pb: 0,
                backgroundColor: "#F0F6FA",
                maxWidth: "100%",
                overflow: "hidden",
                position: "relative",
                ...formControlOverrides,
              }}
            >
              <form
                onSubmit={handleSubmit(onSubmit)}
                id="add-cover-form"
                noValidate
              >
                {/* Date Fields Row - Fixed layout */}
                <Box
                  sx={{
                    display: "flex",
                    gap: 2,
                    mb: 2,
                    width: "100%",
                    maxWidth: "100%",
                    overflow: "hidden",
                    ...formControlOverrides,
                    "@media (max-width: 600px)": {
                      flexDirection: "column",
                      gap: 1,
                    },
                  }}
                >
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      maxWidth: "50%",
                      ...formControlOverrides,
                    }}
                  >
                    <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                      {t("startDate", { ns: ["common"] })}
                      <span style={{ color: "red" }}>*</span>
                    </Typography>

                    <CDatePicker
                      name="startDate"
                      control={control}
                      isRequired={true}
                      hideLabel={true}
                      formData={{}}
                      errors={errors}
                      rules={{
                        required: t("startDateRequired", { ns: ["users"] }),
                      }}
                      minDate={dayjs().add(1, "day").startOf("day")}
                      datatestid="cover-startDate-picker"
                    />
                  </Box>

                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      maxWidth: "50%",
                      ...formControlOverrides,
                    }}
                  >
                    <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                      {t("endDate", { ns: ["common"] })}
                      <span style={{ color: "red" }}>*</span>
                    </Typography>
                    <CDatePicker
                      name={"endDate"}
                      control={control}
                      formData={{}}
                      hideLabel={true}
                      isRequired={true}
                      errors={errors}
                      minDate={
                        watchedStartDate ? dayjs(watchedStartDate) : dayjs()
                      }
                      rules={{
                        required: t("startDateRequired", { ns: ["users"] }),
                      }}
                      datatestid="cover-endDate-picker"
                    />
                  </Box>
                </Box>

                {/* User Dropdown Field - Full width */}
                <Box
                  sx={{
                    mb: 2,
                    width: "100%",
                    maxWidth: "100%",
                    overflow: "hidden",
                    ...formControlOverrides,
                  }}
                >
                  <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                    {t("delegateToUser", { ns: ["users"] })}
                    <span style={{ color: "red" }}>*</span>
                  </Typography>
                  <Controller
                    name="delegatedUserEmail"
                    control={control}
                    rules={{
                      required: t("selectUserRequired", { ns: ["users"] }),
                    }}
                    render={({ field: { onChange, value, ...fieldProps } }) => (
                      <Autocomplete
                        {...fieldProps}
                        fullWidth
                        options={userOptions}
                        loading={isLoadingUsers}
                        getOptionLabel={(option) =>
                          `${option.name} (${option.email})`
                        }
                        value={
                          userOptions.find(
                            (user) =>
                              user.email === value || user.userName === value
                          ) || null
                        }
                        onChange={(_, newValue) => {
                          onChange(newValue?.email || newValue?.userName || "");
                        }}
                        filterOptions={(options, { inputValue }) => {
                          return options.filter(
                            (option) =>
                              option.name
                                .toLowerCase()
                                .includes(inputValue.toLowerCase()) ||
                              option.email
                                .toLowerCase()
                                .includes(inputValue.toLowerCase()) ||
                              (option.userName &&
                                option.userName
                                  .toLowerCase()
                                  .includes(inputValue.toLowerCase()))
                          );
                        }}
                        renderOption={(props, option) => {
                          const { key, ...otherProps } = props;
                          return (
                            <Box component="li" key={option.id} {...otherProps}>
                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{ fontWeight: 500 }}
                                >
                                  {option.name}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{ color: "#666" }}
                                >
                                  {option.email}
                                </Typography>
                                {option.userName &&
                                  option.userName !== option.email && (
                                    <Typography
                                      variant="caption"
                                      sx={{ color: "#999", display: "block" }}
                                    >
                                      @{option.userName}
                                    </Typography>
                                  )}
                              </Box>
                            </Box>
                          );
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            placeholder={
                              isLoadingUsers
                                ? t("loadingUsers", { ns: ["users"] })
                                : t("searchSelectUser", { ns: ["users"] })
                            }
                            size="small"
                            error={!!errors.delegatedUserEmail || !!usersError}
                            helperText={
                              errors.delegatedUserEmail?.message ||
                              (usersError && !isLoadingUsers
                                ? `${t("error", {
                                    ns: ["users"],
                                  })}: ${usersError}`
                                : "")
                            }
                            sx={{
                              bgcolor: "white",
                              maxWidth: "100%",
                              height: "auto !important",
                              minHeight: "auto !important",
                              overflow: "hidden",
                              borderRadius: "8px",
                              "& .MuiFormControl-root": {
                                height: "auto !important",
                                minHeight: "auto !important",
                              },
                              "& .MuiOutlinedInput-root": {
                                height: "auto !important",
                                minHeight: "40px !important",
                                borderRadius: "8px",
                                overflow: "hidden",
                                "& fieldset": {
                                  borderColor: "#e0e0e0",
                                  borderRadius: "8px",
                                },
                                "& .MuiInputBase-input": {
                                  paddingY: 1.2,
                                  paddingX: 2,
                                  fontWeight: 500,
                                  height: "auto !important",
                                },
                              },
                              "& .MuiInputBase-root": {
                                height: "auto !important",
                                minHeight: "40px !important",
                                borderRadius: "8px",
                                overflow: "hidden",
                              },
                            }}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {isLoadingUsers ? (
                                    <CircularProgress
                                      color="inherit"
                                      size={20}
                                    />
                                  ) : null}
                                  {params.InputProps.endAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                        size="small"
                        clearOnBlur
                        selectOnFocus
                        handleHomeEndKeys
                        disabled={isLoadingUsers}
                        noOptionsText={
                          isLoadingUsers
                            ? t("loading", { ns: ["users"] })
                            : usersError
                            ? t("errorLoadingUsers", { ns: ["users"] })
                            : t("noUsersFound", { ns: ["users"] })
                        }
                      />
                    )}
                  />
                </Box>

                {/* Reason Field - Full width */}
                <Box
                  sx={{
                    mb: 3,
                    width: "100%",
                    maxWidth: "100%",
                    overflow: "hidden",
                    ...formControlOverrides,
                  }}
                >
                  <Typography variant="body2" sx={{ color: "#666", mb: 1 }}>
                    {t("reasonForDelegate", { ns: ["users"] })}
                    <span style={{ color: "red" }}>*</span>
                  </Typography>
                  <Controller
                    name="reason"
                    control={control}
                    rules={{
                      required: t("reasonRequired", { ns: ["users"] }),
                    }}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={4}
                        size="small"
                        placeholder={t("reasonPlaceholder", { ns: ["users"] })}
                        error={!!errors.reason}
                        helperText={errors.reason?.message}
                        sx={{
                          bgcolor: "white",
                          maxWidth: "100%",
                          height: "auto !important",
                          minHeight: "auto !important",
                          overflow: "hidden",
                          borderRadius: "8px",
                          "& .MuiFormControl-root": {
                            height: "auto !important",
                            minHeight: "auto !important",
                          },
                          "& .MuiOutlinedInput-root": {
                            height: "auto !important",
                            minHeight: "auto !important",
                            borderRadius: "8px",
                            overflow: "hidden",
                            "& fieldset": {
                              borderColor: "#e0e0e0",
                              borderRadius: "8px",
                            },
                            "& .MuiInputBase-input": {
                              paddingY: 1.2,
                              paddingX: 0,
                              fontWeight: 400,
                              height: "auto !important",
                            },
                          },
                          "& .MuiInputBase-root": {
                            height: "auto !important",
                            minHeight: "auto !important",
                            borderRadius: "8px",
                            overflow: "hidden",
                          },
                          "& .MuiInputBase-multiline": {
                            height: "auto !important",
                            minHeight: "auto !important",
                          },
                        }}
                      />
                    )}
                  />
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "8px",
                    marginBottom: "20px",
                    padding: "6px 0",
                  }}
                >
                  <Button
                    variant="outlined"
                    type="button"
                    onClick={handleCancel}
                    label={t("cancelForm", { ns: ["users"] })}
                    disabled={isSubmitting}
                  />
                  <Button
                    variant="contained"
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    label={t("Save", { ns: ["users"] })}
                    disabled={isSaveDisabled}
                  />
                </Box>
              </form>
            </Box>
          )}
        </Stack>
      </Paper>

      {/* Only show table if there are records or currently loading */}
      {(coverRecords.length > 0 || isLoadingCovers) && (
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            borderRadius: "10px",
            maxWidth: "100%",
            overflow: "hidden",
            position: "relative",
            zIndex: 2,
          }}
        >
          <TableContainer sx={{ maxWidth: "100%", overflowX: "auto" }}>
            <Table sx={{ minWidth: 650, tableLayout: "fixed" }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#e0e0e0" }}>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      fontSize: "14px",
                      width: "18%",
                    }}
                  >
                    {t("delegateUser", { ns: ["users"] })}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      fontSize: "14px",
                      width: "18%",
                    }}
                  >
                    {t("startDate", { ns: ["common"] })}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      fontSize: "14px",
                      width: "18%",
                    }}
                  >
                    {t("endDate", { ns: ["common"] })}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      fontSize: "14px",
                      width: "15%",
                    }}
                  >
                    {t("reason", { ns: ["users"] })}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      fontSize: "14px",
                      width: "7%",
                    }}
                  >
                    {t("status", { ns: ["users"] })}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoadingCovers ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: "center", py: 3 }}>
                      <CircularProgress size={24} />
                      <Typography variant="body2" sx={{ mt: 1, color: "#666" }}>
                        {t("loadingCovers", { ns: ["users"] })}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  coverRecords.map((record, index) => (
                    <TableRow
                      key={record.id}
                      sx={{
                        backgroundColor:
                          index % 2 === 0 ? "#f5f5f5" : "#fafafa",
                        "&:hover": { backgroundColor: "#f0f0f0" },
                        borderBottom: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        sx={{
                          fontSize: "13px",
                          color: "#333",
                          wordBreak: "break-word",
                          padding: "6px 16px",
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {getUserNameByEmail(record.delegatedUserEmail)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "#666" }}>
                            {record.delegatedUserEmail}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: "13px",
                          color: "#333",
                          padding: "6px 16px",
                        }}
                      >
                        {formatDate(record.startDate)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: "13px",
                          color: "#333",
                          padding: "6px 16px",
                        }}
                      >
                        {formatDate(record.endDate)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: "13px",
                          color: "#333",
                          wordBreak: "break-word",
                          padding: "6px 16px",
                        }}
                      >
                        {record.reason}
                      </TableCell>
                      <TableCell
                        sx={{
                          padding: "6px 16px",
                        }}
                      >
                        <Checkbox
                          checked={record.status}
                          onChange={() => {}}
                          size="small"
                          sx={{
                            color: "#ccc",
                            "&.Mui-checked": {
                              color: "#000",
                            },
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
};

export default AddCover;
