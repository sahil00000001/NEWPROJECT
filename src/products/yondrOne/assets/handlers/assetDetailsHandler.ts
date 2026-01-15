import { useEffect, useRef, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { useSelector } from "react-redux";

import assetFetchOptions from "./assetFetchOptions";
import { PlaceType } from "../modal/AssetsInterface";
import {
  ASSETNAME,
  NO_LEADING_TRAILING_SPACES,
  NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE,
  PLANT_TYPE,
  SINGLE_SPACE_BETWEEN_WORDS,
  // SINGLE_SPACE_BETWEEN_WORDS_BUT_ALLOW_SPECIAL_CHARATERS,
  SITEASSETALIAS,
  WHOLE_NUMBERS_ONLY,
} from "../../../../core/utilities/Regex";
import { ASSET_PARENT } from "../constants/AssetsConstants";

const AssetDetailsHandler = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
  parentAsset,
  assetOptions,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const [options, setOptions] = useState<readonly PlaceType[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>(
    parentAsset ? parentAsset : ""
  );
  const [loading, setLoading] = useState<boolean>(false);
  const defaultSite = useSelector((store: any) => store.appState);
  const FilterOption = options.filter(
    (option: any) =>
      option.name?.toLowerCase() !== defaultValues?.assetName?.toLowerCase() &&
      option.assetId !== defaultValues?.assetId
  );

  const manufacturerRequiredError = t("ManufacturerRequired", {
    ns: ["assetregister"],
  });
  const statusRequiredError = t("StatusRequired", {
    ns: ["assetregister"],
  });

  const assetSchema = useMemo(() => {
    return yup.object().shape({
      assetId: yup.number().required(),
      assetName: yup
        .string()
        .trim()
        .required(t("AssetNameRequired", { ns: ["assetregister"] }))
        .test(
          "no-leading-trailing-spaces",
          t("AssetNameInvalid", { ns: ["assetregister"] }),
          (value) => value.trim() === value
        )
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .matches(ASSETNAME, t("AssetNameInvalid", { ns: ["assetregister"] })),
      parentAssetId: yup
        .number()
        .nullable()
        .transform((value, originalValue) =>
          originalValue === "" ? null : value
        )
        .notRequired(),
      categoryId: yup
        .string()
        .required(t("CategoryRequired", { ns: ["assetregister"] })),
      plantType: yup
        .string()
        .trim()
        .nullable()
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .max(
          100,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "Plant Type",
            max: 100,
          })
        )
      .matches(PLANT_TYPE, t("PlantTypeInvalid", { ns: ["assetregister"] })),
      assetTypeId: yup
        .string()
        .required(t("AssetTypeRequired", { ns: ["assetregister"] })),
      siteAssetAlias: yup
        .string()
        .trim()
        .nullable()
        .notRequired()
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
          message: t("noLeadingOrTrailingSpaces", {
            ns: ["common", "assetregister"],
          }),
        })
        .matches(
          SITEASSETALIAS,
          t("SiteAssetAliasInvalid", { ns: ["assetregister"] })
        )
        .max(
          100,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "Site Asset Alias",
            max: 100,
          })
        ),
      clientAssetAlias: yup
        .string()
        .trim()
        .nullable()
        .notRequired()
        .matches(
          SITEASSETALIAS,
          t("ClientAssetAliasInvalid", { ns: ["assetregister"] })
        )
        // .matches(SINGLE_SPACE_BETWEEN_WORDS_BUT_ALLOW_SPECIAL_CHARATERS, {
        //   message: t("singleSpaceBetweenWords", {
        //     ns: ["common", "assetregister"],
        //   }),
        //   excludeEmptyString: true,
        // })
        .max(
          100,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "Client Asset Alias",
            max: 100,
          })
        )
        .matches(NO_LEADING_TRAILING_SPACES_ONLY_CHECK_SPACE, {
          message: t("noLeadingOrTrailingSpaces", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        }),
      description: yup
        .string()
        .trim()
        .nullable()
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .max(
          200,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "Description",
            max: 200,
          })
        ),
      comments: yup
        .string()
        .trim()
        .nullable()
        .max(
          250,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "Comments",
            max: 250,
          })
        )
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        }),
      sku: yup
        .string()
        .trim()
        .nullable()
        .max(
          50,
          t("maxLengthExceeded", {
            ns: ["common", "assetregister"],
            field: "EAN/SKU",
            max: 50,
          })
        )
        .matches(NO_LEADING_TRAILING_SPACES, {
          message: t("noLeadingOrTrailingSpaces", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        })
        .matches(SINGLE_SPACE_BETWEEN_WORDS, {
          message: t("singleSpaceBetweenWords", {
            ns: ["common", "assetregister"],
          }),
          excludeEmptyString: true,
        }),
      manufacturerId: yup.number().required(manufacturerRequiredError),
      status: yup.boolean().required(statusRequiredError),
      isParent: yup.boolean(),
      isClientAsset: yup.boolean(),
      hasRefrigerant: yup.boolean(),
      quantity: yup
        .string()
        .nullable()
        .test('is-required-for-subcomponent', function(value) {
          const { categoryId } = this.parent;
          
          if (!categoryId) {
            return true;
          }
          
          if (!assetOptions || !assetOptions.categories) {
            return true;
          }
          
          const categoryIdNum = typeof categoryId === 'string' ? parseInt(categoryId, 10) : categoryId;
          const selectedCategory = assetOptions.categories.find(
            (cat: any) => cat.id === categoryId || cat.id === categoryIdNum
          );
          
          if (!selectedCategory?.name) {
            return true;
          }
          
          const categoryName = selectedCategory.name.toLowerCase().trim();
          const isSubComponent = categoryName.includes("sub-component");
          
          if (!isSubComponent) {
            return true;
          }
          
          if (!value || value.trim() === "") {
            return true;
          }
        
          if (!WHOLE_NUMBERS_ONLY.test(value)) {
            return this.createError({
              message: t("WholeNumberOnly", { ns: ["common", "assetregister"] }),
            });
          }
          
          return true;
        }),
    });
  }, [t, assetOptions, manufacturerRequiredError, statusRequiredError]);

  const { fetchOptions } = assetFetchOptions();
  const {
    register,
    control,
    reset,
    watch,
    setValue,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);
  const [isInitialized, setIsInitialized] = useState(false);

  const watchedCategoryId = watch("categoryId");
  const watchedQuantity = watch("quantity");
  
  const isQuantityValid = useMemo(() => {
    if (!watchedCategoryId || !assetOptions?.categories) return true;
    
    const categoryIdNum = typeof watchedCategoryId === 'string' ? parseInt(watchedCategoryId, 10) : watchedCategoryId;
    const selectedCategory = assetOptions.categories.find(
      (cat: any) => cat.id === watchedCategoryId || cat.id === categoryIdNum
    );
    
    if (!selectedCategory?.name) return true;
    
    const categoryName = selectedCategory.name.toLowerCase().trim();
    const isSubComponent = categoryName.includes("sub-component");
    if (isSubComponent) {
      if (watchedQuantity === null || watchedQuantity === undefined || watchedQuantity === "") {
        return false;
      }
      if (typeof watchedQuantity === 'string' && watchedQuantity.trim() === "") {
        return false;
      }
      return true;
    }
    
    return true;
  }, [watchedCategoryId, watchedQuantity, assetOptions]);

  const onInputChangeRef = useRef(onInputChange);
  const onFormStateChangeRef = useRef(onFormStateChange);
  const prevWatchedValueRef = useRef(null);

  useEffect(() => {
    if (defaultValues?.plantType !== undefined) {
      reset(defaultValues);
      trigger("plantType");
    }
    if (defaultValues?.siteAssetAlias !== undefined) {
      reset(defaultValues);
      trigger("siteAssetAlias");
    }
    if (defaultValues?.clientAssetAlias !== undefined) {
      reset(defaultValues);
      trigger("clientAssetAlias");
    }
    if (defaultValues?.sku !== undefined) {
      reset(defaultValues);
      trigger("sku");
    }
  }, [defaultValues, reset, trigger]);

  useEffect(() => {
    onInputChangeRef.current = onInputChange;
    onFormStateChangeRef.current = onFormStateChange;
  }, [onInputChange, onFormStateChange]);

  useEffect(() => {
    if (!isInitialized && defaultValues) {
      reset(defaultValues);
      setIsInitialized(true);
    }
  }, [defaultValues, reset, isInitialized]);

  useEffect(() => {
    const currentValueStr = JSON.stringify(watchedInputValue);
    const prevValueStr = JSON.stringify(prevWatchedValueRef.current);

    if (currentValueStr !== prevValueStr) {
      prevWatchedValueRef.current = { ...watchedInputValue };
      onInputChangeRef.current?.(watchedInputValue);
    }
  }, [watchedInputValue]);

  useEffect(() => {
    onFormStateChangeRef.current?.({
      isValid: isValid && isQuantityValid,
      errors,
      isDirty,
    });
  }, [isValid, errors, isDirty, isQuantityValid]);

  useEffect(() => {
    if (watchedInputValue?.isParent) {
      setValue("parentAssetId", null, {
        shouldValidate: true,
        shouldDirty: false,
      });
    }
  }, [watchedInputValue?.isParent, setValue]);

  useEffect(() => {
    if (searchTerm) {
      setOptions([]);
      fetchOptions(
        searchTerm,
        ASSET_PARENT,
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
        ASSET_PARENT,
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

  return {
    errors,
    control,
    watchedInputValue,
    loading,
    isValid,
    isDirty,
    FilterOption,
    fetchOptions,
    setOptions,
    searchTerm,
    setSearchTerm,
    register,
    reset,
    setValue,
  };
};

export default AssetDetailsHandler;