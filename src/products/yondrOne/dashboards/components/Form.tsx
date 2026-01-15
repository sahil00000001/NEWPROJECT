import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import CInput from "../../../../components/formComponents/Input";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import Button from "../../../../components/formComponents/Button";
import FormHandler from "./../handlers/FormHandlers";
import { TextField, Autocomplete, Checkbox } from "@mui/material";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { Controller } from "react-hook-form";
import { TestId } from "../constants/DashboardsConstants";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

const DashboardForm: React.FC<any> = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  userList,
}: any) => {
  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    watchedInputValue,
    userSiteRelations,
    setWarningDialogOpen,
    register,
    onSubmit,
    handleSubmit,
  } = FormHandler({
    defaultValues,
    handleDrawerClose,
    updateList,
  });
  const { t } = useTranslation(["common", "dashboard", "home"]);
  const colors = palette();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        height: "auto",
      }}
    >
      <Box
        sx={{
          backgroundColor: colors.grey[1000],
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid " + colors.grey[300],
        }}
      >
        {defaultValues.id === 0 ? (
          <Typography sx={{ fontWeight: "bold" }}>
            {t("createNewDashboard", { ns: ["dashboard"] })}
          </Typography>
        ) : (
          <Typography sx={{ fontWeight: "bold" }}>
            {" "}
            {t("editDashboard", { ns: ["dashboard"] })}{" "}
          </Typography>
        )}
      </Box>
      <Box
        sx={{
          padding: "30px 20px 12px 20px",
          overflowY: "scroll",
          flex: 1,
        }}
      >
        <form onSubmit={handleSubmit(onSubmit)} id="DashboardForm">
          <input
            type="hidden"
            {...register("id")}
            name="id"
            value={defaultValues?.id}
          />
          <Box>
            <CInput
              name="name"
              placeholder={t("namePlaceholder", { ns: ["dashboard"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={t("dashboardNameLabel", { ns: ["dashboard"] })}
              isRequired={true}
              maxLength={50}
              disabled={false}
              datatestid={TestId.name}
            />
          </Box>

          <Box sx={{marginTop: 2}}>
            <CInput
              name="description"
              placeholder={t("descriptionPlaceholder", { ns: ["dashboard"] })}
              control={control}
              formData={defaultValues}
              errors={errors}
              backGroundColor={colors.common.white}
              label={t("description", { ns: ["dashboard"] })}
              maxLength={1000}
              multiline={true}
              rows={2}
              disabled={false}
              datatestid={TestId.description}
            />
          </Box>

          <Box
            sx={{
              marginTop: 4,
              padding: "8px 0px 0px 0px",
              boxSizing: "border-box",
            }}
          >
            <Controller
              name="userSiteRelation"
              control={control}
              render={({ field: { onChange, value } }) => (
                <Autocomplete
                  multiple
                  data-testId={TestId.userSiteRelation}
                  limitTags={2}
                  sx={{
                    "& .MuiChip-filled ": {
                      borderRadius: "10px",
                      height: "28px",
                      background: colors.common.white,
                      border: "1px solid" + colors.grey[300],
                      "& .MuiSvgIcon-fontSizeMedium": {
                        fill: colors.common.pink,
                      },
                    },

                    "& .MuiFormLabel-root": {
                      zIndex: "9999999",
                      color: `${
                        errors?.userSiteRelation
                          ? colors.error.main
                          : colors.grey[600]
                      } !important`,
                    },

                    "& .Mui-focused": {
                      color: colors.grey[600],
                    },
                    "& .MuiInputBase-root": {
                      background: colors.common.white,
                      zIndex: "99",
                      borderRadius: "10px",
                      color: colors.grey[600],
                      borderColor: colors.grey[400],
                      "&:hover .MuiInputBase-root": {
                        borderColor: colors.grey[400],
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.grey[400],
                        color: colors.grey[100],
                      },
                      "&.MuiInputLabel-root": {
                        color: `${colors.grey[100]} !important`,
                      },
                      "&.MuiInputLabel-root ": {
                        color: colors.grey[100],
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.grey[400],
                        color: colors.grey[100],
                      },
                    },
                  }}
                  options={userList ? userList : []}
                  disableCloseOnSelect
                  getOptionLabel={(option) => option.user.name}
                  isOptionEqualToValue={(option, value) =>
                    option.user.id === value.user.id
                  }
                  value={userList?.filter((item: any) =>
                    value.some((v: any) => v.userId === item.user.id)
                  )}
                  onChange={(_, newValue) => {
                    const newSelectedIds = newValue.map((item) => ({
                      userId: item.user.id,
                      sites:
                        value.find((v: any) => v.userId === item.user.id)
                          ?.sites || [],
                    }));

                    const updatedUserSites =
                      watchedInputValue?.userSiteRelation?.filter((up: any) =>
                        newSelectedIds.find(
                          (item: any) => item.userId === up.userId
                        )
                      );

                    if (updatedUserSites?.length === newSelectedIds?.length) {
                      onChange(updatedUserSites);
                    } else if (
                      watchedInputValue?.userSiteRelation?.some((up: any) =>
                        newSelectedIds.some(
                          (item: any) => item.userId === up.userId
                        )
                      )
                    ) {
                      const mergedValues = newSelectedIds.map((item: any) => {
                        const matchingRelation =
                          watchedInputValue?.userSiteRelation?.find(
                            (up: any) => up.userId === item.userId
                          );
                        return {
                          userId: item.userId,
                          sites: matchingRelation
                            ? matchingRelation.sites
                            : item.sites,
                        };
                      });

                      onChange(mergedValues);
                    } else {
                      onChange(newSelectedIds);
                    }
                  }}
                  renderOption={(props, option, { selected }) => (
                    <li style={{ fontSize: "14px" }} {...props}>
                      <Checkbox
                        sx={{
                          "&, &.Mui-checked": {
                            color: colors.common.black,
                          },
                        }}
                        icon={icon}
                        checkedIcon={checkedIcon}
                        checked={selected}
                      />
                      {option.user.name}
                    </li>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={`${t("selectUsers", { ns: ["dashboard"] })}`}
                      error={!!errors?.userSiteRelation}
                      helperText={
                        errors?.userSiteRelation?.message?.toString() || ""
                      }
                    />
                  )}
                />
              )}
            />
          </Box>

          <Box
            sx={{
              marginTop: 1,
              flexGrow: 1,
            }}
          >
            {userSiteRelations?.length > 0 && (
              <h4>{t("assignSites", { ns: ["dashboard"] })}</h4>
            )}
            <Box
              sx={{
                height: "auto",
                maxHeight: {
                  xs: "80px",
                  sm: "120px",
                  md: "250px",
                  lg: "500px",
                },
                marginBottom: 10,
                overflowY: "auto",
                padding: "0px 10px 30px 0px",
                boxSizing: "border-box",
              }}
            >
              {userSiteRelations?.map((userSite: any, index: number) => {
                const userData = userList?.find(
                  (data: any) => data?.user.id === userSite?.userId
                );
                if (!userData) return null;

                return (
                  <Box key={index} sx={{ display: "flex" }}>
                    <Box sx={{ width: "40%" }}>
                      <CustomTooltip value={userData?.user?.name}>
                        <Typography
                          variant="body2"
                          sx={{
                            marginTop: 2,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: "2",
                            WebkitBoxOrient: "vertical",
                            maxWidth: {
                              xs: "80px",
                              sm: "120px",
                              md: "200px",
                              lg: "300px",
                            },
                            wordWrap: "break-word",
                            overflowWrap: "break-word",
                          }}
                        >
                          {userData?.user?.name}
                        </Typography>
                      </CustomTooltip>
                    </Box>
                    <Box
                      sx={{
                        width: "60%",
                        marginTop: 1,
                        overflowY: "auto",
                        padding: 2,
                        maxHeight: 200,
                        transition: "max-height 0.3s ease",
                        "& .MuiAutocomplete-tag": {
                          flexWrap: "wrap",
                        },
                      }}
                    >
                      <Controller
                        name={`userSiteRelation.${index}.sites`}
                        control={control}
                        render={({ field: { onChange } }) => (
                          <>
                            <Autocomplete
                              limitTags={2}
                              multiple
                              sx={{
                                "& .MuiChip-filled ": {
                                  borderRadius: "10px",
                                  height: "28px",
                                  background: colors.common.white,
                                  border: "1px solid" + colors.grey[300],
                                  "& .MuiSvgIcon-fontSizeMedium": {
                                    fill: colors.common.pink,
                                  },
                                },

                                "& .MuiFormLabel-root": {
                                  color: `${
                                    (
                                      errors.userSiteRelation as unknown as Array<any>
                                    )?.[index]?.sites
                                      ?colors.grey[600]
                                      :colors.error.main
                                  } !important`,
                                },
                                "& .Mui-focused": {
                                  color: colors.grey[600],
                                },
                                "& .MuiInputBase-root": {
                                  borderRadius: "10px",
                                  color: colors.grey[600],
                                  borderColor: colors.grey[400],
                                  "&:hover .MuiInputBase-root": {
                                    borderColor: colors.grey[400],
                                  },
                                  "&:hover .MuiOutlinedInput-notchedOutline": {
                                    borderColor: colors.grey[400],
                                    color: colors.grey[100],
                                  },
                                  "&.MuiInputLabel-root": {
                                    color: `${colors.grey[100]} !important`,
                                  },
                                  "&.MuiInputLabel-root ": {
                                    color: colors.grey[100],
                                  },
                                  "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                    {
                                      borderColor: colors.grey[400],
                                      color: colors.grey[100],
                                    },
                                },
                              }}
                              options={userData?.sites || []}
                              disableCloseOnSelect
                              getOptionLabel={(option) => option?.name || ""}
                              isOptionEqualToValue={(option, value) => {
                                return option.id === value.id;
                              }}
                              value={userData?.sites.filter(
                                (site: { id: any }) => {
                                  return userSite.sites?.includes(site.id);
                                }
                              )}
                              onChange={(_, newValue) => {
                                onChange(newValue.map((item) => item.id));
                              }}
                              renderOption={(props, option, { selected }) => (
                                <li style={{ fontSize: "14px" }} {...props}>
                                  <Checkbox
                                    icon={icon}
                                    className="options-list"
                                    checkedIcon={checkedIcon}
                                    checked={selected}
                                    sx={{
                                      "&, &.Mui-checked": {
                                        color: colors.common.black,
                                      },
                                    }}
                                  />
                                  {option.name}
                                </li>
                              )}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label={`${t("selectSites", {
                                    ns: ["dashboard"],
                                  })}*`}
                                  error={
                                    Array.isArray(errors.userSiteRelation) &&
                                    !!errors.userSiteRelation[index]?.sites
                                  }
                                  helperText={
                                    Array.isArray(errors.userSiteRelation) &&
                                    errors.userSiteRelation[index]?.sites
                                      ?.message
                                  }
                                />
                              )}
                            />
                          </>
                        )}
                      />
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              padding: "16px",
              backgroundColor: colors.grey[100],
              display: "flex",
              zIndex: "99999",
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="outlined"
              type="button"
              customStyle={{ marginRight: "8px" }}
              datatestid={TestId.cancelbtn}
              onClick={() => {
                isDirty ? setWarningDialogOpen(true) : handleDrawerClose();
              }}
              label={t("cancel", { ns: ["common"] })}
            />
            <Button
              onClick={onSubmit}
              variant="contained"
              type="submit"
              form="DashboardForm"
              label={t("save", { ns: ["common"] })}
              disabled={!isValid || !isDirty}
              datatestid={TestId.savebtn}
            />
          </Box>
        </form>
      </Box>
      <DeleteConfirmationPopup
        open={warningDialogOpen}
        dialogCancelContent={dialogCancelContent}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={() => handleDrawerClose()}
        warning={true}
      />
    </Box>
  );
};

export default DashboardForm;
