import React, { useState, useEffect, useMemo, useRef } from "react";
import { Box, Drawer, Typography, CircularProgress } from "@mui/material";
import { styled } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../../store/Store";
import {
  setUserProfilePicture,
  setuserName,
} from "../../../../app/redux/AppRedux";
import { palette } from "../../../../theme/palette";
import CInput from "../../../formComponents/Input";
import CAutocomplete from "../../../formComponents/AutoComplete";
import Button from "../../../formComponents/Button";
import CDropzone from "../../../formComponents/Dropzone";
import EditProfileHandler from "../../handlers/EditProfileHandler";
import DeleteConfirmationPopup from "../../../popup/DeleteConfirmationPopup";
import { TestId } from "../../../../pages/users/constants/FormConstants";
import { showToast } from "../../../toast/Toast";
import { GetUserByEmail } from "../../providers/ProfileProvider";
import AddCover from "./AddCover";

const CustomDrawer = styled(Drawer)(() => ({
  width: "45%",
  flexShrink: 0,
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px 0px 0px 0px",
    width: "45%",
    top: "64px",
    height: "calc(100vh - 64px - 28px)",
    maxHeight: "calc(100vh - 64px - 28px)",
    borderRadius: "8px",
    "@media (max-width: 600px)": {
      borderRadius: "0px",
      width: "100%",
    },
  },
}));

interface UserProfileData {
  firstName: string;
  lastName: string;
  countryCode: string;
  phoneNumber: string;
  email: string;
  primarySite: number | undefined;
  coverEnabled: boolean;
  profilePicture?: string | File | null;
}

interface EditProfileProps {
  open: boolean;
  onClose: () => void;
  userEmail?: string;
}

interface CoverData {
  id?: string;
  startDate: Date | null;
  endDate: Date | null;
  delegatedUserEmail: string;
  reason: string;
  status: boolean;
}

const EditProfile: React.FC<EditProfileProps> = ({
  open,
  onClose,
  userEmail,
}) => {
  const dispatch = useDispatch();
  const allSites = useSelector((store: RootState) => store.appState.allSitesId);
  const userName = useSelector((store: RootState) => store.appState.userName);
  const userEmailFromRedux = useSelector(
    (store: RootState) => store.appState.userEmail
  );
  const { t } = useTranslation(["common", "users"]);
  const colors = palette();

  const effectiveUserEmail = userEmail || userEmailFromRedux || userName;

  const [profileData, setProfileData] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [profilePictureError, setProfilePictureError] = useState<string | null>(
    null
  );

  const isFetchingRef = useRef(false);
  const hasFetchedForCurrentOpenRef = useRef(false);

  const primarySiteOptions = useMemo(() => {
    const options =
      allSites?.map((site: { id: any; name: any; countryId?: any }) => ({
        id: site.id,
        name: site.name,
        value: site.id,
        countryId: site.countryId,
        siteId: site.id,
      })) || [];
    return options;
  }, [allSites]);

  useEffect(() => {
    if (!open || !userEmail) return;
    if (hasFetchedForCurrentOpenRef.current || isFetchingRef.current) {
      return;
    }

    const fetchProfileData = async () => {
      isFetchingRef.current = true;
      hasFetchedForCurrentOpenRef.current = true;
      setIsLoading(true);

      try {
        const response = await GetUserByEmail();

        if (response?.data) {
          const profileData = {
            firstName: response.data.firstName || "",
            lastName: response.data.lastName || "",
            countryCode: response.data.countryCode || "+44",
            phoneNumber: response.data.phoneNumber || "",
            email: response.data.email || effectiveUserEmail,
            primarySite:
              response.data.primarySiteId || response.data.PrimarySiteId,
            coverEnabled: response.data.coverEnabled || false,
            profilePicture:
              response.data.profilePicture || response.data.imageUrl || null,
          };

          setProfileData(profileData);
        }
      } catch (error) {
        console.error("API Error:", error);
      } finally {
        setIsLoading(false);
        isFetchingRef.current = false;
      }
    };
    fetchProfileData();
  }, [open, effectiveUserEmail, userName]);

  useEffect(() => {
    if (!open) {
      setProfileData(null);
      setProfilePictureError(null);
      hasFetchedForCurrentOpenRef.current = false;
    }
  }, [open]);

  const handleSuccess = async () => {
    onClose();
    showToast(t("Profile updated successfully", { ns: ["users"] }), "success");

    try {
      const response = await GetUserByEmail();

      if (response.data.firstName) {
        const firstName = response.data.firstName || "";
        const lastName = response.data.lastName;
        const fullName = lastName
          ? `${firstName} ${lastName}`.trim()
          : firstName.trim();
        dispatch(setuserName(fullName));
      }
      if (response?.data?.imageUrl) {
        const imagePath = response.data.imageUrl.startsWith("/")
          ? response.data.imageUrl.substring(1)
          : response.data.imageUrl;

        const apiUrl = import.meta.env.VITE_API_URL;
        const baseUrl = apiUrl.replace("/api/", "").replace("/api", "");

        const fullImageUrl = response.data.imageUrl.startsWith("http")
          ? response.data.imageUrl
          : `${baseUrl}/${imagePath}`;

        dispatch(setUserProfilePicture(fullImageUrl));
      } else {
        dispatch(setUserProfilePicture(null));
      }
    } catch (error) {
      console.error("Failed to update profile picture in Redux:", error);
    }

    setTimeout(() => {
      setProfileData(null);
    }, 500);
  };

  const defaultFormValues = {
    firstName: "",
    lastName: "",
    countryCode: "+44",
    phoneNumber: "",
    email: effectiveUserEmail || "",
    primarySite: undefined,
    coverEnabled: false,
    profilePicture: null,
  };

  const {
    control,
    errors,
    isValid,
    isDirty,
    warningDialogOpen,
    dialogCancelContent,
    setWarningDialogOpen,
    watchedValues,
    onSubmit,
    handleSubmit,
    setValue,

    countryCodeOptions,
    isSubmitting,
  } = EditProfileHandler({
    defaultValues: profileData || defaultFormValues,
    onSuccess: handleSuccess,
    allSites,
    enabled: !!profileData,
  });

  const handleCoverSave = (coverData: CoverData) => {
    console.log("Cover saved:", coverData);
    showToast(t("Cover saved successfully", { ns: ["users"] }), "success");
  };

  const handleCoverCancel = () => {
    console.log("Cover creation cancelled");
  };

  if (open && isLoading) {
    return (
      <CustomDrawer anchor="right" open={open} onClose={onClose}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            backgroundColor: colors.common.white,
          }}
        >
          <Box
            sx={{
              backgroundColor: colors.grey[300],
              padding: "16px",
              borderBottom: `1px solid ${colors.grey[300]}`,
            }}
          >
            <Typography
              variant="h6"
              sx={{ color: colors.common.white, fontWeight: 600 }}
            >
              {t("EditProfile", { ns: ["users"] })}
            </Typography>
          </Box>

          <Box
            sx={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <CircularProgress />
          </Box>
        </Box>
      </CustomDrawer>
    );
  }

  if (!profileData || countryCodeOptions.length === 0) {
    return null;
  }

  const validateProfileImage = (files: File[]): boolean => {
    if (!files || files.length === 0) {
      setProfilePictureError(null);
      return true;
    }

    const file = files[0];
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const ALLOWED_TYPES = ["image/png", "image/jpg", "image/jpeg"];

    if (!ALLOWED_TYPES.includes(file.type)) {
      const errorMsg = t(
        "Invalid file format. Only PNG, JPG, and JPEG files are allowed.",
        { ns: ["users"] }
      );
      setProfilePictureError(errorMsg);
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      const errorMsg = t("UserImageMessage", { ns: ["users"] });
      setProfilePictureError(errorMsg);
      return false;
    }

    setProfilePictureError(null);
    return true;
  };

  const handleProfileImageDrop = (acceptedFiles: File[]) => {
    if (!validateProfileImage(acceptedFiles)) return;
    if (acceptedFiles && acceptedFiles.length > 0) {
      setValue("profilePicture", acceptedFiles[0], { shouldDirty: true });
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setWarningDialogOpen(true);
    } else {
      onClose();
    }
  };

  const getCurrentFileForDropzone = () => {
    if (!profileData?.profilePicture) return null;

    if (profileData.profilePicture instanceof File) {
      return profileData.profilePicture;
    }

    if (typeof profileData.profilePicture === "string") {
      let imageUrl = profileData.profilePicture;

      if (!imageUrl.startsWith("http")) {
        const apiUrl = import.meta.env.VITE_API_URL || "";
        const baseUrl = apiUrl.replace("/api/", "").replace("/api", "");
        const imagePath = imageUrl.startsWith("/")
          ? imageUrl.substring(1)
          : imageUrl;
        imageUrl = `${baseUrl}/${imagePath}`;
      }
      return imageUrl;
    }

    return null;
  };

  const currentFileForDropzone =
    watchedValues?.profilePicture instanceof File
      ? watchedValues.profilePicture
      : getCurrentFileForDropzone();

  const isSaveDisabled =
    !isValid || !isDirty || isSubmitting || !!profilePictureError;

  const drawerStyles = {
    formrootBox: {
      display: "flex",
      flexDirection: "column",
      height: "100%",
      backgroundColor: colors.common.white,
    },
    formContainer: {
      flex: 1,
      padding: "30px 20px 100px 20px",
      overflowY: "auto",
      backgroundColor: colors.common.white,
    },
    inputGroup: {
      display: "flex",
      gap: "10px",
      "@media (max-width: 600px)": {
        flexDirection: "column",
      },
    },
    phoneGroup: {
      display: "flex",
      gap: "10px",
      alignItems: "flex-start",
      marginBottom: "10px",
      "@media (max-width: 600px)": {
        flexDirection: "column",
      },
    },
  };

  return (
    <>
      <CustomDrawer anchor="right" open={open} onClose={onClose}>
        <Box sx={drawerStyles.formrootBox}>
          <Box
            sx={{
              backgroundColor: colors.grey[1000],
              padding: "16px",
              borderBottom: `1px solid ${colors.grey[300]}`,
              position: "sticky",
              top: 0,
              zIndex: 99999,
            }}
          >
            <Typography
              variant="h6"
              sx={{ color: colors.common.black, fontWeight: 600 }}
            >
              {t("EditProfile", { ns: ["users"] })}
            </Typography>
          </Box>

          <Box sx={drawerStyles.formContainer}>
            <form onSubmit={handleSubmit(onSubmit)} id="profileForm">
              <Box>
                <CDropzone
                  accept={{ "image/*": [".jpg", ".jpeg", ".png"] }}
                  variant="img"
                  fileType="image"
                  setValue={setValue as any}
                  currentFile={currentFileForDropzone}
                  onDrop={handleProfileImageDrop}
                  onDelete={() => {
                    setValue("profilePicture", null, { shouldDirty: true });
                    setProfilePictureError(null);
                  }}
                  helperText={t("ProfileImageHelperText", { ns: ["users"] })}
                />
                {profilePictureError && (
                  <Typography
                    variant="body2"
                    color="error"
                    sx={{
                      marginTop: "-20px",
                      marginBottom: "10px",
                      marginLeft: "0px",
                      fontSize: "0.75rem",
                      lineHeight: "1.4",
                    }}
                  >
                    {profilePictureError}
                  </Typography>
                )}
              </Box>

              <Box sx={drawerStyles.inputGroup}>
                <CInput
                  name="firstName"
                  placeholder={t("EnterFirstName", { ns: ["users"] })}
                  control={control}
                  formData={profileData}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={t("FirstName", { ns: ["users"] })}
                  isRequired={true}
                  maxLength={100}
                  datatestid={TestId.firstnameInput}
                />
                <CInput
                  name="lastName"
                  placeholder={t("EnterLastName", { ns: ["users"] })}
                  control={control}
                  formData={profileData}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={t("LastName", { ns: ["users"] })}
                  maxLength={100}
                  datatestid={TestId.lastnameInput}
                />
              </Box>

              <Box sx={drawerStyles.phoneGroup}>
                <Box
                  sx={{
                    minWidth: "180px",
                    marginTop: "10px",
                    marginBottom: "10px",
                    "& .MuiFormHelperText-root": {
                      marginBottom: "0px !important",
                      marginTop: "3px",
                    },
                    "& .MuiFormControl-root": {
                      marginBottom: "0px !important",
                    },
                  }}
                >
                  <CAutocomplete
                    name="countryCode"
                    control={control}
                    options={countryCodeOptions}
                    label={t("CountryCode", { ns: ["users"] })}
                    placeholder={t("SelectCountryCode", { ns: ["users"] })}
                    clearable={true}
                    isRequired={true}
                  />
                </Box>
                <Box
                  sx={{
                    flex: 1,
                    marginTop: "10px",
                    "& .MuiFormHelperText-root": {
                      marginTop: "6px",
                    },
                  }}
                >
                  <CInput
                    name="phoneNumber"
                    placeholder={t("EnterPhoneNumber", { ns: ["users"] })}
                    control={control}
                    formData={profileData}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label={t("phoneNumber", { ns: ["users"] })}
                    maxLength={15}
                    datatestid={TestId.phonenoInput}
                  />
                </Box>
              </Box>

              <Box sx={drawerStyles.inputGroup}>
                <Box sx={{ flex: 1 }}>
                  <CInput
                    name="email"
                    placeholder={t("NoEmailProvided", { ns: ["users"] })}
                    control={control}
                    formData={profileData}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label={t("EmailAddress", { ns: ["users"] })}
                    maxLength={100}
                    disabled={true}
                    datatestid={TestId.emailInput}
                  />
                </Box>
                <Box
                  sx={{
                    flex: 1,
                    "& .MuiFormHelperText-root": {
                      marginBottom: "0px !important",
                      marginTop: "3px",
                    },
                    "& .MuiFormControl-root": {
                      marginBottom: "0px !important",
                    },
                  }}
                >
                  <CAutocomplete
                    name="primarySite"
                    control={control}
                    options={primarySiteOptions}
                    label={t("PrimarySite", { ns: ["users"] })}
                    placeholder={t("SelectPrimarySite", { ns: ["users"] })}
                    clearable={true}
                    isRequired={true}
                    datatestid={TestId.primarysiteInput}
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                  marginTop: "-7px",
                  padding: "16px 0",
                }}
              >
                <Button
                  variant="outlined"
                  type="button"
                  onClick={handleCancel}
                  label={t("cancelForm", { ns: ["users"] })}
                  data-testid={TestId.cancelbtn}
                  disabled={isSubmitting}
                />
                <Button
                  variant="contained"
                  type="submit"
                  form="profileForm"
                  label={t("save", { ns: ["common"] })}
                  data-testid={TestId.savebtn}
                  disabled={isSaveDisabled}
                />
              </Box>

              {/* AddCover component with adjusted width */}
              <Box
                sx={{
                  marginTop: "20px",
                  width: "100%",
                  maxWidth: "100%",
                  overflow: "hidden",
                }}
              >
                <AddCover
                  onSave={handleCoverSave}
                  onCancel={handleCoverCancel}
                />
              </Box>
            </form>
          </Box>
        </Box>
      </CustomDrawer>

      <DeleteConfirmationPopup
        open={warningDialogOpen}
        handleCancel={() => setWarningDialogOpen(false)}
        handleClose={() => {
          setWarningDialogOpen(false);
          onClose();
        }}
        dialogCancelContent={dialogCancelContent}
        variant="cancel"
        warning={true}
      />
    </>
  );
};

export default EditProfile;
