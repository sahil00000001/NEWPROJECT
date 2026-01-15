import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";
import {
  AddRefrigerantLog,
  UpdateRefrigerantLog,
  GetRefrigerantLogDropdowns,
} from "../providers/RefrigerantLogProviders";

const RefrigerantLogFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "refrigerantlog"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [allAssets, setAllAssets] = useState<any>([]); 
  const [allRefrigerantTypes, setAllRefrigerantTypes] = useState<any>([]); 
  const [assetSearchTerm, setAssetSearchTerm] = useState("");
  const [refrigerantTypeSearchTerm, setRefrigerantTypeSearchTerm] = useState("");
  const [assetLoading, setAssetLoading] = useState(false);
  const [refrigerantTypeLoading, setRefrigerantTypeLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
  id: yup.number().default(0),
  assetId: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .required(t("assetNameRequired", { ns: ["refrigerantlog"] }))
    .typeError(t("assetNameRequired", { ns: ["refrigerantlog"] })),
  refrigerantTypeId: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .required(t("refrigerantTypeRequired", { ns: ["refrigerantlog"] }))
    .typeError(t("refrigerantTypeRequired", { ns: ["refrigerantlog"] })),
  designPressureHigh: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .required(t("designPressureHighRequired", { ns: ["refrigerantlog"] }))
    .typeError(t("enterNumericDataOnly", { ns: ["refrigerantlog"] }))
    .positive(t("mustBePositive", { ns: ["refrigerantlog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["refrigerantlog"] }))
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["refrigerantlog"] }),
      (value) => {
        if (value === null || value === undefined) return true;
        return /^\d+(\.\d{1,2})?$/.test(value.toString());
      }
    )
    .test(
      "greater-than-low",
      t("designPressureHighMustBeGreater", { ns: ["refrigerantlog"] }),
      function (value) {
        const { designPressureLow } = this.parent;
        if (value && designPressureLow) {
          return value > designPressureLow;
        }
        return true;
      }
    ),
  designPressureLow: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .required(t("designPressureLowRequired", { ns: ["refrigerantlog"] }))
    .typeError(t("enterNumericDataOnly", { ns: ["refrigerantlog"] }))
    .positive(t("mustBePositive", { ns: ["refrigerantlog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["refrigerantlog"] }))
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["refrigerantlog"] }),
      (value) => {
        if (value === null || value === undefined) return true;
        return /^\d+(\.\d{1,2})?$/.test(value.toString());
      }
    )
    .test(
      "less-than-high",
      t("designPressureLowMustBeLess", { ns: ["refrigerantlog"] }),
      function (value) {
        const { designPressureHigh } = this.parent;
        if (value && designPressureHigh) {
          return value < designPressureHigh;
        }
        return true;
      }
    ),
  circuit1: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .required(t("circuit1Required", { ns: ["refrigerantlog"] }))
    .typeError(t("enterNumericDataOnly", { ns: ["refrigerantlog"] }))
    .positive(t("mustBePositive", { ns: ["refrigerantlog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["refrigerantlog"] }))
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["refrigerantlog"] }),
      (value) => {
        if (value === null || value === undefined) return true;
        return /^\d+(\.\d{1,2})?$/.test(value.toString());
      }
    ),
  circuit2: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" || originalValue === null ? null : value
    )
    .typeError(t("enterNumericDataOnly", { ns: ["refrigerantlog"] }))
    .positive(t("mustBePositive", { ns: ["refrigerantlog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["refrigerantlog"] }))
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["refrigerantlog"] }),
      (value) => {
        if (value === null || value === undefined) return true;
        return /^\d+(\.\d{1,2})?$/.test(value.toString());
      }
    ),
  chargeTotal: yup
    .number()
    .nullable()
    .transform((value, originalValue) =>
      originalValue === "" ? null : value
    )
    .typeError(t("enterNumericDataOnly", { ns: ["refrigerantlog"] })),
});
  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    trigger, 
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch();

  // Fetch dropdown data on component mount
  useEffect(() => {
    const fetchDropdowns = async () => {
      if (!currentSiteId) return;

    setAssetLoading(true);
    setRefrigerantTypeLoading(true);

    try {
      const response = await GetRefrigerantLogDropdowns(currentSiteId, {
        showLoader: false,
        showToastOn404: false,
      });

      if (response?.status === 200 && response?.data) {
        // Map API response to expected format
        
        const assets = response.data.assetRefrigerantLog || [];
        const refrigerantTypes = response.data.refrigerantTypes || [];

          setAllAssets(assets); // Store all assets
          setAllRefrigerantTypes(refrigerantTypes); // Store all refrigerant types
        }
      } catch (error) {
        showToast(t("errorFetchingDropdowns", { ns: ["refrigerantlog"] }), "error");
      } finally {
        setAssetLoading(false);
        setRefrigerantTypeLoading(false);
      }
    };

    fetchDropdowns();
  }, [currentSiteId, t]);

  // Filter assets based on search term (Client-side filtering)
  const assetOptions = useMemo(() => {
    if (!assetSearchTerm || assetSearchTerm.trim() === "") {
      return allAssets;
    }

    const searchLower = assetSearchTerm.toLowerCase().trim();
    return allAssets.filter((asset: any) =>
      asset.name?.toLowerCase().includes(searchLower)
    );
  }, [allAssets, assetSearchTerm]);

  // Filter refrigerant types based on search term (Client-side filtering)
  const refrigerantTypeOptions = useMemo(() => {
    if (!refrigerantTypeSearchTerm || refrigerantTypeSearchTerm.trim() === "") {
      return allRefrigerantTypes;
    }

    const searchLower = refrigerantTypeSearchTerm.toLowerCase().trim();
    return allRefrigerantTypes.filter((type: any) =>
      type.name?.toLowerCase().includes(searchLower)
    );
  }, [allRefrigerantTypes, refrigerantTypeSearchTerm]);

  // Map names to IDs for edit mode
  useEffect(() => {
    if (
      defaultValues?.id &&
      defaultValues.id !== 0 &&
      allAssets.length > 0 &&
      allRefrigerantTypes.length > 0
    ) {
      // Map assetName to assetId
      if (defaultValues.assetName && !defaultValues.assetId) {
        const selectedAsset = allAssets.find(
          (asset: any) =>
            asset.name?.toLowerCase() === defaultValues.assetName?.toLowerCase()
        );
        if (selectedAsset) {
          defaultValues.assetId = selectedAsset.id;
          setAssetSearchTerm(selectedAsset.name);
          setValue("assetId", selectedAsset.id, {
            shouldDirty: false,
            shouldValidate: true
          });
        }
      }

      // Map refrigerantType to refrigerantTypeId
      if (defaultValues.refrigerantType && !defaultValues.refrigerantTypeId) {
        const selectedType = allRefrigerantTypes.find(
          (type: any) =>
            type.name?.toLowerCase() ===
            defaultValues.refrigerantType?.toLowerCase()
        );
        if (selectedType) {
          defaultValues.refrigerantTypeId = selectedType.id;
          setRefrigerantTypeSearchTerm(selectedType.name);
          setValue("refrigerantTypeId", selectedType.id, {
            shouldDirty: false,
            shouldValidate: true,
          });
        }
      }

      // Set all other numeric fields
      if (defaultValues.designPressureHigh !== undefined) {
        setValue("designPressureHigh", defaultValues.designPressureHigh, {
          shouldDirty: false,
          shouldValidate: true
        });
      }

      if (defaultValues.designPressureLow !== undefined) {
        setValue("designPressureLow", defaultValues.designPressureLow, {
          shouldDirty: false,
          shouldValidate: true
        });
      }

      if (defaultValues.circuit1 !== undefined) {
        setValue("circuit1", defaultValues.circuit1, {
          shouldDirty: false,
          shouldValidate: true
        });
      }

      if (defaultValues.circuit2 !== undefined) {
        setValue("circuit2", defaultValues.circuit2, {
          shouldDirty: false,
          shouldValidate: true
        });
      }
    }
  }, [defaultValues, allAssets, allRefrigerantTypes, setValue]);

  // Auto-calculate Charge Total with proper 2 decimal precision
  useEffect(() => {
    const circuit1Value = parseFloat(watchedInputValue?.circuit1) || 0;
    const circuit2Value = parseFloat(watchedInputValue?.circuit2) || 0;
    const total = circuit1Value + circuit2Value;

    // Round to 2 decimal places to match DECIMAL(10,2) precision
    const roundedTotal = Math.round(total * 100) / 100;

    setValue("chargeTotal", roundedTotal, {
      shouldValidate: true,
      shouldDirty: false,
    });
  }, [watchedInputValue?.circuit1, watchedInputValue?.circuit2, setValue]);

useEffect(() => {
  const high = watchedInputValue?.designPressureHigh;
  const low = watchedInputValue?.designPressureLow;
  
  // Only trigger validation if both fields have values and are dirty
  if (high && low && (errors.designPressureHigh || errors.designPressureLow)) {
    trigger(['designPressureHigh', 'designPressureLow']);
  }
}, [watchedInputValue?.designPressureHigh, watchedInputValue?.designPressureLow, trigger, errors]);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);

    try {
      const payload = {
        id: data.id || 0,
        assetId: data.assetId,
        refrigerantTypeId: data.refrigerantTypeId,
        designPressureHigh: data.designPressureHigh,
        designPressureLow: data.designPressureLow,
        circuit1: data.circuit1,
        circuit2: data.circuit2 || null,
      };

      let response;
      let successMessage;

      // Check if it's edit or create
      if (data.id && data.id !== 0) {
        // Edit mode - use PUT (ID is in payload, not URL)
        response = await UpdateRefrigerantLog(payload, {
          showLoader: true,
        });
        successMessage = t("refrigerantLogUpdatedSuccess", {
          ns: ["refrigerantlog"],
        });
      } else {
        // Create mode - use POST
        response = await AddRefrigerantLog(payload, {
          showLoader: true,
        });
        successMessage = t("refrigerantLogCreatedSuccess", {
          ns: ["refrigerantlog"],
        });
      }

      if (response?.status === 201 || response?.status === 200) {
        showToast(successMessage, "success");

        setTimeout(() => {
          handleDrawerClose();
          updateList();
        }, 1000);
      }
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        t("errorSavingRefrigerantLog", { ns: ["refrigerantlog"] });

      showToast(errorMessage, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    assetOptions,
    refrigerantTypeOptions,
    assetLoading,
    refrigerantTypeLoading,
    assetSearchTerm,
    refrigerantTypeSearchTerm,
    setAssetSearchTerm,
    setRefrigerantTypeSearchTerm,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    isSubmitting,
    isEditMode: defaultValues?.id !== 0,
    trigger,
  };
};

export default RefrigerantLogFormHandler;