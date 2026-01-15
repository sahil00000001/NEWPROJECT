import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { USER_EMAIL } from "../../../core/utilities/Regex";
import { showToast } from "../../toast/Toast";
import { ERROR } from "../../../pages/users/constants/FormConstants";
import { GetCountries, UpdateMyProfile } from "../providers/ProfileProvider";

interface EditProfileHandlerProps {
  defaultValues: {
    firstName: string;
    lastName: string;
    countryCode: string;
    phoneNumber: string;
    email: string;
    primarySite: number | undefined;
    coverEnabled: boolean;
    profilePicture?: File | string | null;
  };
  onSuccess: () => void;
  allSites?: any[];
  enabled?: boolean;
}

interface CountryDto {
  id: number;
  name: string;
  isoCode: string;
  countryCode: string;
  flagEmoji: string;
}

const EditProfileHandler = ({
  defaultValues,
  onSuccess,
  enabled = true,
}: EditProfileHandlerProps) => {
  const { t } = useTranslation(["users", "common"]);
  
  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [countriesData, setCountriesData] = useState<CountryDto[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  useEffect(() => {
    if (!enabled) return;
    
    const fetchCountries = async () => {
      try {
        const response = await GetCountries();
        setCountriesData(response.data || []);
      } catch (error) {
        console.error("Failed to fetch countries:", error);
        showToast("Failed to load countries", ERROR);
      }
    };

    fetchCountries();
  }, [enabled]);

  // Transform countries data
  const countryCodeOptions = useMemo(() => {
    const options = countriesData.map((country: CountryDto) => ({
      id: country.countryCode,
      name: `${country.countryCode} (${country.isoCode})`,
      value: country.countryCode,
      code: country.countryCode,
      country: country.isoCode,
      countryId: country.id
    }));
    return options;
  }, [countriesData]);

  const schema = useMemo(() => {
    return yup.object().shape({
      firstName: yup
        .string()
        .trim()
        .required(t("FirstNameRequired", { ns: ["users"] }))
        .max(100, t("FirstNameMaxLength", { ns: ["users"] }))
        .matches(/^(?!.*\s{2,})/,
          t("singleSpaceAllowed", { ns: ["users"] })
        ),
      lastName: yup
        .string()
        .trim()
        .nullable()
        .notRequired()
        .max(100, t("LastNameMaxLength", { ns: ["users"] }))
        .matches(/^(?!.*\s{2,})/,
          t("singleSpaceAllowed", { ns: ["users"] })
        ),
      countryCode: yup
        .string()
        .required(t("CountryCodeRequired", { ns: ["users"] })),
      phoneNumber: yup
        .string()
        .nullable()
         .max(
          15,
          t("PhoneNumberMaxLength", {
            ns: ["users"],
            field: "Phone Number",
            max: 15,
          })
        )
        .matches(/^[+0-9()\-\s]*$/, t("PhoneNumberInvalid", { ns: ["users"] })),
      email: yup
        .string()
        .trim()
        .required(t("EmailRequired", { ns: ["users"] }))
        .max(100, t("EmailMaxLength", { ns: ["users"] }))
        .matches(USER_EMAIL, t("EmailInvalid", { ns: ["users"] })),
      primarySite: yup
        .number()
        .nullable()
        .required(t("PrimarySiteIdsRequired", { ns: ["users"] })),
        // .required("Primary site is required"),
      coverEnabled: yup.boolean(),
      profilePicture: yup.mixed().nullable(),
    });
  }, []);

  // Form setup - work with numbers directly
  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues: {
      firstName: defaultValues.firstName || '',
      lastName: defaultValues.lastName || '',
      countryCode: defaultValues.countryCode || '+44',
      phoneNumber: defaultValues.phoneNumber || '',
      email: defaultValues.email || '',
      primarySite: defaultValues.primarySite, // Keep as number or null
      coverEnabled: defaultValues.coverEnabled || false,
      profilePicture: defaultValues.profilePicture || null,
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    if (enabled) {
      const safeDefaultValues = {
        firstName: defaultValues.firstName || '',
        lastName: defaultValues.lastName || '',
        countryCode: defaultValues.countryCode || '+44',
        phoneNumber: defaultValues.phoneNumber || '',
        email: defaultValues.email || '',
        primarySite: defaultValues.primarySite ?? undefined,
        coverEnabled: defaultValues.coverEnabled || false,
        profilePicture: defaultValues.profilePicture || null,
      };
      reset(safeDefaultValues, { 
        keepDirty: false, 
        keepTouched: false 
      });
    }
  }, [reset, defaultValues, enabled]);

  // Form submission - primarySite stays as number
  const onSubmit = async (data: any) => {
    if (isSubmitting) return;
    
    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      
      // Add fields to FormData
      const firstName = data.firstName?.trim();
      if (!firstName) {
        showToast("First name is required", ERROR);
        return;
      }
      formData.append('FirstName', firstName);
      
      if (data.lastName?.trim()) {
        formData.append('LastName', data.lastName.trim());
      }
      
      if (data.phoneNumber?.trim()) {
        formData.append('PhoneNumber', data.phoneNumber.trim());
      }
      
      if (data.countryCode?.trim()) {
        formData.append('CountryCode', data.countryCode.trim());
      }
      
      if (data.email?.trim()) {
        formData.append('Email', data.email.trim());
      }
      
      // Primary site handling - keep as number, just validate
      if (data.primarySite != null) {
        // Ensure it's a number before sending
        const siteId = Number(data.primarySite);
        if (isNaN(siteId)) {
          showToast("Invalid primary site selected", ERROR);
          return;
        }
        
        formData.append('PrimarySiteId', siteId.toString());
      } else {
        showToast("Primary site is required", ERROR);
        return;
      }
      
      const coverEnabled = String(data.coverEnabled || false);
      formData.append('CoverEnabled', coverEnabled);
      
      // Handle profile picture
      if (data.profilePicture && data.profilePicture instanceof File) {
        formData.append('ProfilePicture', data.profilePicture);
      }

      // Call API
      await UpdateMyProfile(formData);
      
      // Success
      onSuccess();
      
    } catch (error: any) {
      console.error("Profile update failed:", error);
      
      let errorMessage = "Failed to update profile";
      
      if (error?.response?.status === 400 && error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.status === 404) {
        errorMessage = "User not found";
      } else if (error?.response?.status === 401) {
        errorMessage = "Unauthorized access";
      } else if (error?.response?.status === 413) {
        errorMessage = "File size exceeds limit";
      }
      
      showToast(errorMessage, ERROR);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedValues,
    warningDialogOpen,
    dialogCancelContent,
    countryCodeOptions,
    isSubmitting,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    setValue,
  };
};

export default EditProfileHandler;