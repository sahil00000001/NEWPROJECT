import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import {
  SINGLE_SPACE_BETWEEN_WORDS,
} from "../../../../core/utilities/Regex";
import { ADVANCED_FILTER } from "../constants/YNMSAssetsConstants";

const AdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
}: any) => {
  const { t } = useTranslation(["common", "assetregister"]);

  // Simplified schema with only 4 fields
  const assetSchema: yup.ObjectSchema<any> = yup.object().shape({
    assetName: yup
      .string()
      .trim()
      .nullable()
      .matches(/^(?!.*\s{2,})/, {
        message: t("singleSpaceAllowed", { ns: ["users"] }),
        excludeEmptyString: true,
      })
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => {
        return value === "" ? null : value;
      }),
    
    assetTypeName: yup
      .string()
      .trim()
      .nullable()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => {
        return value === "" ? null : value;
      }),
    
    siteAliasName: yup
      .string()
      .trim()
      .nullable()
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common", "assetregister"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value)),
    
    status: yup
      .boolean()
      .nullable()
      .notRequired(),
  });

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);

  const handleApplyFilter = () => {
    // Only send the 4 fields we care about
    const filteredData = {
      assetName: watchedInputValue?.assetName || "",
      siteAliasName: watchedInputValue?.siteAliasName || "",
      assetTypeName: watchedInputValue?.assetTypeName || "",
      status: watchedInputValue?.status === null ? null : watchedInputValue?.status,
    };
    
    handleApplyAdvancedFilter(filteredData);
    setAdvancedFilterValues(filteredData);
  };

  const handleApplyReset = () => {
    reset(ADVANCED_FILTER);
  };

  return {
    control,
    errors,
    isDirty,
    isValid,
    watchedInputValue,
    register,
    handleApplyFilter,
    handleApplyReset,
  };
};

export default AdvancedFilterHandler;