import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

import assetFetchOptions from "./assetFetchOptions";
import { PlaceType } from "../modal/AssetsInterface";
import { ASSET_LOCATION } from "../constants/AssetsConstants";

const AssetLocationAttributesHandler = ({
  onFormStateChange,
  defaultValues,
  onInputChange,
  location,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const [options, setOptions] = useState<readonly PlaceType[]>([]);
  const [assetLocationData, setAssetLocationData] = useState(
    defaultValues?.location || {}
  );
  const [searchTerm, setSearchTerm] = useState(location ? location : "");
  const [loading, setLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const defaultSite = useSelector((store:any) => store.appState);
  const onInputChangeRef = useRef(onInputChange);
  const onFormStateChangeRef = useRef(onFormStateChange);
  const prevWatchedValueRef = useRef(null);
  
  useEffect(() => {
    onInputChangeRef.current = onInputChange;
    onFormStateChangeRef.current = onFormStateChange;
  }, [onInputChange, onFormStateChange]);

  const assetSchema: yup.ObjectSchema<any> = yup.object().shape({
    locationId: yup
      .number()
      .typeError(t("LocationRequired", { ns: ["assetregister"] }))
      .required(t("LocationRequired", { ns: ["assetregister"] })),
    locationName: yup.string(),
    building: yup.string(),
    floor: yup.string(),
    room: yup.string(),
  });

  const {
    control,
    reset,
    watch,
    setValue,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });
  
  const { fetchOptions } = assetFetchOptions();
  const watchedInputValue = watch();
  
  useEffect(() => {
    if (!isInitialized && defaultValues) {
      reset(defaultValues);
      setIsInitialized(true);
    }
  }, [defaultValues, reset, isInitialized]);
  
  useEffect(() => {
    if (searchTerm) {
      setOptions([]);
      fetchOptions(
        searchTerm,
        ASSET_LOCATION,
        defaultSite?.defaultSite,
        setOptions,
        setLoading,
        {
          showLoader: true,
          showToastOn404: false,
        }
      );
    } else {
      fetchOptions(
        "",
        ASSET_LOCATION,
        defaultSite?.defaultSite,
        setOptions,
        setLoading,
        {
          showLoader: true,
          showToastOn404: false,
        }
      );
    }
  }, [searchTerm, fetchOptions, defaultSite?.defaultSite]);

  useEffect(() => {
    if (watchedInputValue?.locationId === null) {
      setValue("locationName", "", {
        shouldDirty: false,
      });
      setValue("building", "", {
        shouldDirty: false,
      });
      setValue("floor", "", {
        shouldDirty: false,
      });
      setValue("room", "", {
        shouldDirty: false,
      });
    }
  }, [watchedInputValue?.locationId, setValue]);

  useEffect(() => {
    const currentValueStr = JSON.stringify(watchedInputValue);
    const prevValueStr = JSON.stringify(prevWatchedValueRef.current);
    
    if (currentValueStr !== prevValueStr) {
      prevWatchedValueRef.current = { ...watchedInputValue };
      onInputChangeRef.current?.(watchedInputValue);
      setAssetLocationData(watchedInputValue);
    }
  }, [watchedInputValue]);

  useEffect(() => {
    onFormStateChangeRef.current?.({
      isValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty]);

  const getLocationData = (data: any) => {
    setValue("locationName", data?.name, {
      shouldDirty: false,
    });
    setValue("building", data?.building, {
      shouldDirty: false,
    });
    setValue("floor", data?.floor, {
      shouldDirty: false,
    });
    setValue("room", data?.room, {
      shouldDirty: false,
    });
  };

  return {
    errors,
    control,
    isValid,
    isDirty,
    options,
    loading,
    watchedInputValue,
    assetLocationData,
    searchTerm,
    setOptions,
    setAssetLocationData,
    setSearchTerm,
    getLocationData,
    reset,
  };
};

export default AssetLocationAttributesHandler;