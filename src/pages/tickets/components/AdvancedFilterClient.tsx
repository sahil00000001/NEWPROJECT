import React from "react";
import { Box, Divider, IconButton, Typography } from "@mui/material";
import { palette } from "../../../theme/palette";
import Button from "../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import FilterListIcon from "@mui/icons-material/FilterList";
import { useTranslation } from "react-i18next";
import CInput from "../../../components/formComponents/Input";
import { AdvancedFiltersProps } from "../model/TicketsInterface";
import AdvancedFilterTicketsHandler from "../handlers/AdvancedFilterTicketsHandler";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import DateRangePickerWrapper from "../../../components/formComponents/DateRangePickerWrapper";
import { useThemeContext } from "../../../theme/ThemeProvider";

const AdvancedFilterClientTicket: React.FC<AdvancedFiltersProps> = ({
  assetOptions,
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
}) => {
  const colors = palette();
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const { control, errors, isDirty, isValid ,register } =
    AdvancedFilterTicketsHandler({
      defaultValues,
      handleApplyAdvancedFilter,
      handleResetAdvancedFilter,
      setAdvancedFilterValues,
    });

  const { t } = useTranslation([
    "common",
    "search",
    "AllTickets",
    "assetregister",
  ]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "23px 20px 20px 20px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <FilterListIcon />
          <Typography sx={{ fontWeight: "bold" }}>{t("Filters")}</Typography>
        </Box>
        <IconButton onClick={handleDrawerClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ padding: "0px 10px 12px 10px", overflowY: "auto", flex: 1 }}>
        <Divider sx={{ my: 2 }} />
        <form>
          <Box
            sx={{
              marginTop: 2,
              border: 1,
              borderColor: "#ddd",
              padding: 2,
              borderRadius: 2,
              backgroundColor: "#f5f5f5",
            }}
          >
            {[
              {
                name: "TicketId",
                label: t("TicketId", { ns: "AllTickets" }),
                placeholder: t("TicketIdPlaceholder", { ns: "AllTickets" }),
                maxLength: 100,
              },
              {
                name: "Title",
                label: t("Title", { ns: "AllTickets" }),
                placeholder: t("Enter title...", { ns: "AllTickets" }),
                maxLength: 100,
              }
            ].map(({ name, label, placeholder, maxLength }) => (
              <Box key={name} sx={{ marginBottom: "-10px" }}>
                <CInput
                  name={name}
                  placeholder={placeholder}
                  control={control}
                  formData={defaultValues}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={label}
                  maxLength={maxLength}
                  size="small"
                  height="50px"
                />
              </Box>
            ))}
            {[
              {
                name: "TicketType",
                label: t("TicketType", { ns: "AllTickets" }),
                optionName: "TicketType",
                placeholder: t("SelectTicketTypePlaceholder", {
                  ns: "AllTickets",
                }),
              },
              {
                name: "Status",
                optionName: "Status",
                label: t("Status", { ns: "AllTickets" }),
                placeholder: t("SelectStatus", { ns: "AllTickets" }),
              },
            ].map(({ name, label, optionName }) => (
              <Box key={name} sx={{ marginBottom: "-10px" }}>
                <CAutocomplete
                  {...register(name)}
                  name={name}
                  label={label}
                  control={control}
                  options={assetOptions[optionName] || []}
                  defaultValue={defaultValues?.[name] || []}
                  multiple={true}
                />
              </Box>
            ))}
            {[
              {
                name: "TargetStartDate",
                label: t("TargetStartDate", { ns: "AllTickets" }),
                formData: null,
              },
              {
                name: "TargetEndDate",
                label: t("TargetEndDate", { ns: "AllTickets" }),
                formData: null,
              }
            ].map(({ name, label, formData }) => (
              <Box
                key={name}
                sx={{
                  mb: 0,
                  "& .MuiStack-root": {
                    mb: 0,
                  },
                }}
              >
                <DateRangePickerWrapper
                  name={name}
                  control={control}
                  label={label}
                  formData={formData}
                  errors={errors}
                  backgroundColor={colors.common.white}
                />
              </Box>
            ))}
          </Box>
        </form>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          padding: "15px 20px",
          borderTop: `1px solid ${colors.grey[300]}`,
          backgroundColor: colors.common.white,
        }}
      >
        <Button
          variant="outlined"
          sx={{
            textTransform: "capitalize",
            borderRadius: "8px",
            width: "100%",
            borderColor: buttonTheme.background,
            color: buttonTheme.background,
            "&:hover": {
              borderColor: buttonTheme.background,
              backgroundColor: `${buttonTheme.background}1A`,
            },
          }}
          label={t("Clear", { ns: "assetregister" })}
          disabled={!isDirty}
          onClick={() => {
            handleResetAdvancedFilter();
          }}
        ></Button>
        <Button
          variant="contained"
          disabled={!isValid || !isDirty}
          sx={{
            textTransform: "capitalize",
            borderRadius: "8px",
            width: "100%",
            backgroundColor: buttonTheme.background,
            "&:hover": {
              backgroundColor: buttonTheme.background,
            },
          }}
          label={t("save&apply", { ns: "assetregister" })}
        ></Button>
      </Box>
    </Box>
  );
};

export default AdvancedFilterClientTicket;
