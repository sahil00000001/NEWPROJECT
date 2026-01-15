import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useCallback, useEffect, useMemo, useState } from "react";
import { debounce } from "@mui/material";
import { useSelector } from "react-redux";
import {
  AddAssetGroup,
  AssetsLocations,
  AssetsTypes,
  EditAssetGroup,
  // AssociatedAssets,
  UnAssociatedAssets,
} from "../providers/AssetGroupsProviders";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";

const AssetGroupFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
  assetDetails,
  assetType,
  assetLocation,
}: any) => {
  const { t } = useTranslation(["common"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [locationOptions, setLocationOptions] = useState<any>([]);
  const [assetTypeOptions, setAssetTypeOptions] = useState<any>([]);
  const [locationSearchTerm, setLocationSearchTerm] = useState<string>(
    assetLocation ? assetLocation : ""
  );
  const [assetTypeSearchTerm, setAssetTypeSearchTerm] = useState<string>("");
  const [locationLoading, setLocationLoading] = useState<boolean>(false);
  const [assetTypeLoading, setAssetTypeLoading] = useState<boolean>(false);
  const [assetAssoUnasscoItems, setAssetAssoUnasscoItems] =
    useState<any>(assetDetails);
  const [associatedAssetsError, setAssociatedAssetsError] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const defaultSite = useSelector((store: any) => store.appState);
  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const dialogCancelContent = useMemo(
    () => ({
      title: t("cancelHeader", { ns: ["common"] }),
      content: t("cancelContent", { ns: ["common"] }),
      cancel: t("cancel", { ns: ["common"] }),
      ok: t("cancelOk", { ns: ["common"] }),
    }),
    [t]
  );

  const schema = yup.object().shape({
    id: yup.number(),
    assetTypeId: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .required(t("assetTypeRequired", { ns: ["common", "assetGroups"] })),
    groupName: yup
      .string()
      .required(t("groupNameRequired", { ns: ["common", "assetGroups"] }))
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .matches(/^(?!.*\s{2,}).*$/, t("noConsecutiveSpaces", { ns: ["common"] }))
      .matches(/^(?!.*<[^>]*>).*$/, t("noHtmlTags", { ns: ["common"] }))
      .matches(
        /^[a-zA-Z0-9._\s-]+$/,
        t("This charater is not allowed.", { ns: ["common"] })
      )
      .trim(),

    siteName: yup.string().nullable(),
    location: yup
      .string()
      .required(t("assetLocationRequired", { ns: ["common", "assetGroups"] })),
    description: yup
      .string()
      .nullable()
      .matches(/^(?!.*\s{2,}).*$/, t("noConsecutiveSpaces", { ns: ["common"] }))
      .matches(/^(?!.*<[^>]*>).*$/, t("noHtmlTags", { ns: ["common"] }))
      .max(
        4000,
        t("decriptionMaxCount", {
          ns: ["assetGroups"],
          count: 4000,
        })
      )
      .trim(),
    associatedAssetsId: yup
      .array()
      .of(yup.number())
      .min(1, t("assetsRequired", { ns: ["common", "assetGroups"] }))
      .required(t("assetsRequired", { ns: ["common", "assetGroups"] })),
  });

  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const onSubmit = (data: any) => {
    setIsSubmitting(true);
    data.siteId = currentSiteId;
    if (data?.id === 0) {
      AddAssetGroup(data)
        .then((res: any) => {
          if (res.status === 201) {
            showToast(
              t("assetGroupCreated", { ns: ["common", "assetGroups"] }),
              "success"
            );
            updateList();
            handleDrawerClose();
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, "error");
          } else if (error?.response?.status === 500) {
            showToast("Asset Group not created", "error");
          } else if (error?.response?.status === 401) {
            showToast("Unauthorized", "error");
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    } else {
      EditAssetGroup(data)
        .then((res: any) => {
          if (res.status === 200) {
            showToast(
              t("assetGroupsUpdated", { ns: ["assetGroups"] }),
              "success"
            );
            updateList();
            handleDrawerClose();
          }
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  };

  const watchedInputValue = watch(defaultValues);

  const fetchLocationOptions = useCallback(
    debounce((query: string) => {
      setLocationLoading(true);
      AssetsLocations(query, currentSiteId)
        .then((response: any) => {
          setLocationOptions(response?.data);
        })
        .catch((_error: any) => {
          setLocationOptions([]);
        })
        .finally(() => {
          setLocationLoading(false);
        });
    }, 500),
    []
  );

  const fetchAssetTypeOptions = useCallback(
    debounce((query: string, isInitialLoad: boolean = false) => {
      setAssetTypeLoading(true);

      // Clear existing options when starting a new search
      if (!isInitialLoad) {
        setAssetTypeOptions([]);
      }

      AssetsTypes(query, currentSiteId)
        .then((response: any) => {
          setAssetTypeOptions(response?.data || []);
        })
        .catch((_error: any) => {
          setAssetTypeOptions([]);
        })
        .finally(() => {
          setAssetTypeLoading(false);
        });
    }, 300),
    [defaultSite]
  );

  const memoizedAssetTypeOptions = useMemo(
    () => assetTypeOptions,
    [assetTypeOptions]
  );

  useEffect(() => {
  if (defaultValues?.id === 0) {
    setAssetTypeSearchTerm("");
    setLocationSearchTerm("");
  } else {
    setAssetTypeSearchTerm(assetType || "");
    setLocationSearchTerm(assetLocation || "");
  }
}, [defaultValues?.id]);

  useEffect(() => {
    if (locationSearchTerm) {
      fetchLocationOptions(locationSearchTerm);
    } else {
      fetchLocationOptions("");
    }
  }, [locationSearchTerm, fetchLocationOptions]);

  useEffect(() => {
    if (assetTypeSearchTerm !== undefined) {
      fetchAssetTypeOptions(assetTypeSearchTerm, true);
    }
  }, [assetTypeSearchTerm]);

  useEffect(() => {
    fetchAssetTypeOptions(assetTypeSearchTerm, true);
  }, [fetchAssetTypeOptions]);

  useEffect(() => {
    if (watchedInputValue?.assetTypeId > 0) {
      const siteId = currentSiteId;

      UnAssociatedAssets(watchedInputValue?.assetTypeId, "", siteId).then(
        (res: any) => {
          setAssetAssoUnasscoItems((prevState: any) => ({
            ...prevState,
            unassciatedItems: res?.data,
          }));
        }
      );
    } else {
      setValue("associatedAssetsId", []);
      setAssetAssoUnasscoItems((prevState: any) => ({
        ...prevState,
        associatedItems: [],
        unassciatedItems: [],
      }));
    }
  }, [watchedInputValue?.assetTypeId]);

  useEffect(() => {
    if (watchedInputValue?.assetTypeId === 0) {
      fetchAssetTypeOptions(assetTypeSearchTerm, true);
    }
  }, [watchedInputValue?.assetTypeId]);

  useEffect(() => {
    if (watchedInputValue?.associatedAssetsId) {
      if (
        watchedInputValue.associatedAssetsId.length === 0 &&
        defaultValues?.associatedAssetsId?.length == 0 &&
        !isDirty
      ) {
        setAssociatedAssetsError(null);
      } else if (watchedInputValue.associatedAssetsId.length === 0 && isDirty) {
        setAssociatedAssetsError(
          t("assetsRequired", { ns: ["common", "assetGroups"] })
        );
      } else if (watchedInputValue.associatedAssetsId.length !== 0) {
        setAssociatedAssetsError(null);
      }
    } else {
      setAssociatedAssetsError(
        t("assetsRequired", { ns: ["common", "assetGroups"] })
      );
    }
  }, [watchedInputValue?.associatedAssetsId]);

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    handleDrawerClose,
    updateList,
    assetTypeLoading,
    locationLoading,
    assetTypeOptions: memoizedAssetTypeOptions,
    locationOptions,
    assetAssoUnasscoItems,
    locationSearchTerm,
    assetTypeSearchTerm,
    setAssetTypeSearchTerm,
    setLocationSearchTerm,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    setAssetAssoUnasscoItems,
    associatedAssetsError,
    setAssociatedAssetsError,
    isSubmitting,
  };
};

export default AssetGroupFormHandler;
