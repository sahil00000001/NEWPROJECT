import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  AddGeneratorRunLog,
  EditGeneratorRunLog,
  GetGeneratorRunLogDropdowns,
} from "../providers/GeneratorRunLogProvider";
import { showToast } from "../../../../components/toast/Toast";
import { RootState } from "../../../../store/Store";

const GeneratorRunLogFormHandler = ({
  defaultValues,
  handleDrawerClose,
  updateList,
}: any) => {
  const { t } = useTranslation(["common", "generatorRunLog"]);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [generatorOptions, setGeneratorOptions] = useState<any>([]);
  const [userOptions, setUserOptions] = useState<any>([]);
  const [reasonForRunOptions, setReasonForRunOptions] = useState<any>([]);
  const [generatorSearchTerm, setGeneratorSearchTerm] = useState<string>("");
  const [userSearchTerm, setUserSearchTerm] = useState<string>("");
  const [reasonSearchTerm, setReasonSearchTerm] = useState<string>("");
  const [generatorLoading, setGeneratorLoading] = useState<boolean>(false);
  const [userLoading, setUserLoading] = useState<boolean>(false);
  const [reasonLoading, setReasonLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const currentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );
  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const userName = useSelector((store: RootState) => store.appState.userName);
  const temperature = useSelector((store: RootState) => store.appState.temperature) || "C";
  const unit = useSelector((store: RootState) => store.appState.unit) || "L";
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
  generatorId: yup
    .mixed()
      .test('required',t("generatorRequired", { ns: ["generatorRunLog"] }), function(value) {
      return Array.isArray(value) ? value.length > 0 : value != null;
    }),
  reasonForRun: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .required(t("reasonForRunRequired", { ns: ["generatorRunLog"] })),
  reasonForRunOther: yup
    .string()
    .nullable()
    .when("reasonForRun", ([reasonForRun], schema) => {
      const otherOption = reasonForRunOptions.find(
        (option: any) => option.name?.toLowerCase() === "other"
      );
      if (reasonForRun === otherOption?.id) {
        return schema.required(t("reasonOtherRequired", { ns: ["generatorRunLog"] }))
          .max(100, t("maxLength", { ns: ["generatorRunLog"] }));
      }
      return schema;
    }),
  runStartDateTime: yup
    .date()
    .nullable()
    .required(t("runStartDateTimeRequired", { ns: ["generatorRunLog"] }))
    .typeError(t("invalidDateTime", { ns: ["common"] }))
    .test(
    "is-before-end",
    t("startDateMustBeBeforeEnd", { ns: ["generatorRunLog"] }),
    function (value) {
      const { runEndDateTime } = this.parent;
      if (!value || !runEndDateTime) return true;
      return new Date(value).getTime() < new Date(runEndDateTime).getTime();
    }
  ),
  runEndDateTime: yup
    .date()
    .nullable()
    .required(t("runEndDateTimeRequired", { ns: ["generatorRunLog"] }))
    .typeError(t("invalidDateTime", { ns: ["common"] }))
    .test(
      "is-after-start",
      t("endDateMustBeAfterStart", { ns: ["generatorRunLog"] }),
      function (value) {
        const { runStartDateTime } = this.parent;
        if (!value || !runStartDateTime) return true;
       return new Date(value).getTime() > new Date(runStartDateTime).getTime();
      }
    ),
  exhaustTemperature: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .when("generatorId", {
      is: (val: any) => !Array.isArray(val) || val.length === 1,
        then: (schema) => schema.required(t("exhaustTemperatureRequired", { ns: ["generatorRunLog"] })),
    })
    .max(99999999.99, t("maxValueExceeded", { ns: ["generatorRunLog"] }))
    .typeError(t("mustBeNumber", { ns: ["generatorRunLog"] }))
    .test(
     "max-precision",
      t("maxLengthExceeded", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const totalDigits = value.toString().replace(".", "").replace("-", "").length;
        return totalDigits <= 10;
      }
    )
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const decimalPart = value.toString().split(".")[1];
        return !decimalPart || decimalPart.length <= 2;
      }
    ),
  load: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .when("generatorId", {
      is: (val: any) => !Array.isArray(val) || val.length === 1,
      then: (schema) => schema.required(t("kwRequired", { ns: ["generatorRunLog"] })),
    })
    .min(0, t("mustBePositive", { ns: ["generatorRunLog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["generatorRunLog"] }))
    .typeError(t("mustBeNumber", { ns: ["generatorRunLog"] }))
    .test(
      "max-precision",
      t("maxLengthExceeded", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const totalDigits = value.toString().replace(".", "").replace("-", "").length;
        return totalDigits <= 10;
      }
    )
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const decimalPart = value.toString().split(".")[1];
        return !decimalPart || decimalPart.length <= 2;
      }
    ),
  boostPressure: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .when("generatorId", {
      is: (val: any) => !Array.isArray(val) || val.length === 1,
      then: (schema) => schema.required(t("boostPressureRequired", { ns: ["generatorRunLog"] })),
    })
    .min(0, t("mustBePositive", { ns: ["generatorRunLog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["generatorRunLog"] }))
    .typeError(t("mustBeNumber", { ns: ["generatorRunLog"] }))
    .test(
      "max-precision",
      t("maxLengthExceeded", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const totalDigits = value.toString().replace(".", "").replace("-", "").length;
        return totalDigits <= 10;
      }
    )
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const decimalPart = value.toString().split(".")[1];
        return !decimalPart || decimalPart.length <= 2;
      }
    ),
  fuelLevelAtStart: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .when("generatorId", {
      is: (val: any) => !Array.isArray(val) || val.length === 1,
      then: (schema) => schema.required(t("fuelLevelAtStartRequired", { ns: ["generatorRunLog"] })),
    })
    .min(0, t("mustBePositive", { ns: ["generatorRunLog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["generatorRunLog"] }))
    .typeError(t("mustBeNumber", { ns: ["generatorRunLog"] }))
    .test(
     "max-precision",
      t("maxLengthExceeded", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const totalDigits = value.toString().replace(".", "").replace("-", "").length;
        return totalDigits <= 10;
      }
   )
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const decimalPart = value.toString().split(".")[1];
        return !decimalPart || decimalPart.length <= 2;
      }
    ),
  fuelLevelAtEnd: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .when("generatorId", {
      is: (val: any) => !Array.isArray(val) || val.length === 1,
      then: (schema) => schema.required(t("fuelLevelAtEndRequired", { ns: ["generatorRunLog"] })),
    })
    .min(0, t("mustBePositive", { ns: ["generatorRunLog"] }))
    .max(99999999.99, t("maxValueExceeded", { ns: ["generatorRunLog"] }))
    .typeError(t("mustBeNumber", { ns: ["generatorRunLog"] }))
    .test(
      "max-precision",
      t("maxLengthExceeded", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const totalDigits = value.toString().replace(".", "").replace("-", "").length;
        return totalDigits <= 10;
    }
  )
    .test(
      "decimal-places",
      t("maxTwoDecimalPlaces", { ns: ["generatorRunLog"] }),
      function (value) {
        if (!value) return true;
        const decimalPart = value.toString().split(".")[1];
        return !decimalPart || decimalPart.length <= 2;
      }
    )
    .test(
      "is-less-than-start",
      t("endFuelMustBeLessThanStart", { ns: ["generatorRunLog"] }),
      function (value) {
        const { fuelLevelAtStart } = this.parent;
        if (!value || !fuelLevelAtStart) return true;
        return value < fuelLevelAtStart;
      }
    ),
  recordedBy: yup
    .number()
    .nullable()
    .transform((value, originalValue) => originalValue === "" ? null : value)
    .required(t("recordedByRequired", { ns: ["generatorRunLog"] })),
  readingDateTime: yup
  .date()
  .nullable()
  .required(t("readingDateTimeRequired", { ns: ["generatorRunLog"] }))
  .typeError(t("invalidDateTime", { ns: ["generatorRunLog"] }))
  .test(
    "not-future",
    t("cannotBeFutureDate", { ns: ["generatorRunLog"] }),
    function (value) {
      if (!value) return true;
      return new Date(value) <= new Date();
    }
  ),
});
  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
     trigger,
     clearErrors,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });

  const watchedInputValue = watch(defaultValues);
  const watchGeneratorId = watch("generatorId");
  const watchReasonForRun = watch("reasonForRun");
  const isMultipleGenerators = Array.isArray(watchGeneratorId) && watchGeneratorId.length > 1;

  const isOtherSelected = useMemo(() => {
    const otherOption = reasonForRunOptions.find(
      (option: any) => option.name?.toLowerCase() === "other"
    );
    return watchReasonForRun === otherOption?.id;
  }, [watchReasonForRun, reasonForRunOptions]);

  const filteredGeneratorOptions = useMemo(() => {
    if (!generatorSearchTerm) return generatorOptions;
    return generatorOptions.filter((option: any) =>
      option.name.toLowerCase().includes(generatorSearchTerm.toLowerCase())
    );
  }, [generatorOptions, generatorSearchTerm]);

  const filteredUserOptions = useMemo(() => {
    if (!userSearchTerm) return userOptions;
    return userOptions.filter((option: any) =>
      option.name.toLowerCase().includes(userSearchTerm.toLowerCase())
    );
  }, [userOptions, userSearchTerm]);

  const filteredReasonOptions = useMemo(() => {
    if (!reasonSearchTerm) return reasonForRunOptions;
    return reasonForRunOptions.filter((option: any) =>
      option.name.toLowerCase().includes(reasonSearchTerm.toLowerCase())
    );
  }, [reasonForRunOptions, reasonSearchTerm]);

const onSubmit = (data: any) => {
  setIsSubmitting(true);
  
  const generatorIds = Array.isArray(data.generatorId) ? data.generatorId : [data.generatorId];
  
  if (!data?.id || data.id === 0) {
    const payload = {
      id: 0,
      generatorAssetIds: generatorIds,
      reasonForRunId: Number(data.reasonForRun),
      reason: data.reasonForRunOther || null,
      runStartDateTime: data.runStartDateTime,
      runEndDateTime: data.runEndDateTime,
      exhaustTemperature: data.exhaustTemperature ? Number(data.exhaustTemperature) : null,
      load: data.load ? Number(data.load) : null,
      boostPressure: data.boostPressure ? Number(data.boostPressure) : null,
      fuelLevelStart: data.fuelLevelAtStart ? Number(data.fuelLevelAtStart) : null,
      fuelLevelEnd: data.fuelLevelAtEnd ? Number(data.fuelLevelAtEnd) : null,
      recordedByUserId: Number(data.recordedBy),
      readingDateTime: data.readingDateTime,
      siteId: currentSiteId,
    };
    AddGeneratorRunLog(payload)
      .then((response) => {
        if (response.status === 201) {
          const message = generatorIds.length > 1 
            ? `${generatorIds.length} ${t("generatorRunLogCreated", { ns: ["generatorRunLog"] })}`
            : t("generatorRunLogCreated", { ns: ["generatorRunLog"] });
          showToast(message, "success");
          updateList();
          handleDrawerClose();
        }
      })
      .catch((error: any) => {
        if (error?.response?.status === 400) {
          showToast(error?.response?.data?.message, "error");
        } else if (error?.response?.status === 500) {
          showToast(t("generatorRunLogNotCreated", { ns: ["generatorRunLog"] }), "error");
        } else if (error?.response?.status === 401) {
          showToast(t("Unauthorized", { ns: ["common"] }), "error");
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  } 
  else {
    const payload = {
      id: data.id,
      generatorAssetIds: [generatorIds[0]], 
      reasonForRunId: Number(data.reasonForRun),
      reason: data.reasonForRunOther || null,
      runStartDateTime: data.runStartDateTime,
      runEndDateTime: data.runEndDateTime,
      exhaustTemperature: data.exhaustTemperature ? Number(data.exhaustTemperature) : null,
      load: data.load ? Number(data.load) : null,
      boostPressure: data.boostPressure ? Number(data.boostPressure) : null,
      fuelLevelStart: data.fuelLevelAtStart ? Number(data.fuelLevelAtStart) : null,
      fuelLevelEnd: data.fuelLevelAtEnd ? Number(data.fuelLevelAtEnd) : null,
      recordedByUserId: Number(data.recordedBy),
      readingDateTime: data.readingDateTime,
      siteId: currentSiteId,
    };

    EditGeneratorRunLog(payload)
      .then((res: any) => {
        if (res.status === 200) {
          showToast(
            t("generatorRunLogUpdated", { ns: ["generatorRunLog"] }),
            "success"
          );
          updateList();
          handleDrawerClose();
        }
      })
      .catch(() => {
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  }
};

  const fetchAllDropdowns = useCallback(() => {
    if (!currentSiteId) return;
    setGeneratorLoading(true);
    setUserLoading(true);
    setReasonLoading(true);
    
    GetGeneratorRunLogDropdowns(currentSiteId)
      .then((response: any) => {
        const data = response?.data;

        const generators = data?.generatorName?.map((item: any) => ({
          id: item.id,
          name: item.name,
        })) || [];
        
        const users = data?.users?.map((item: any) => ({
          id: item.id,
          name: item.name,
        })) || [];
        
        const reasons = data?.reasonForGeneratorRun?.map((item: any) => ({
          id: item.id,
          name: item.name,
        })) || [];

        setGeneratorOptions(generators);
        setUserOptions(users);
        setReasonForRunOptions(reasons);
      })
      .catch(() => {
        setGeneratorOptions([]);
        setUserOptions([]);
        setReasonForRunOptions([]);
      })
      .finally(() => {
        setGeneratorLoading(false);
        setUserLoading(false);
        setReasonLoading(false);
      });
  }, [currentSiteId]);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "runStartDateTime" || name === "runEndDateTime") {
        const startDate = value.runStartDateTime;
        const endDate = value.runEndDateTime;
        
        if (startDate && endDate) {
          const startTime = new Date(startDate).getTime();
          const endTime = new Date(endDate).getTime();
          
          if (startTime < endTime) {
            clearErrors(["runStartDateTime", "runEndDateTime"]);
          } else {
            if (name) {
              trigger(name);
            }
          }
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, trigger, clearErrors]);

  useEffect(() => {
    fetchAllDropdowns();
  }, [fetchAllDropdowns]);

  useEffect(() => {
    if (defaultValues?.id === 0 && (userName || userEmail) && userOptions.length > 0) {
      let matchedUser = null;
      if (userEmail) {
        matchedUser = userOptions.find((u: any) => 
          u.name?.toLowerCase().includes(userEmail.toLowerCase())
        );
      }

      if (!matchedUser && userName) {
        matchedUser = userOptions.find((u: any) => 
          u.name?.toLowerCase().includes(userName.toLowerCase())
        );
      }
      
      if (matchedUser) {
        setValue("recordedBy", matchedUser.id, { 
          shouldDirty: false,
          shouldValidate: true 
        });
        defaultValues.recordedBy = matchedUser.id;
        setUserSearchTerm(matchedUser.name);
      }
    }
  }, [defaultValues?.id, userName, userEmail, userOptions, setValue]);

useEffect(() => {
  // Always set current time for readingDateTime (both add and edit)
  setValue("readingDateTime", new Date(), {
    shouldDirty: false,
    shouldValidate: true
  });
}, [defaultValues?.id, setValue]);

  useEffect(() => {
    if (defaultValues?.id && defaultValues.id !== 0 && 
        generatorOptions.length > 0 && 
        userOptions.length > 0 && 
        reasonForRunOptions.length > 0) {
      
      if (defaultValues.generatorName && !defaultValues.generatorId) {
        const selectedGenerator = generatorOptions.find(
          (g: any) => g.name?.toLowerCase() === defaultValues.generatorName?.toLowerCase()
        );
        if (selectedGenerator) {
          defaultValues.generatorId = selectedGenerator.id;
          setGeneratorSearchTerm(selectedGenerator.name);
          setValue("generatorId", selectedGenerator.id, { 
            shouldDirty: false,
            shouldValidate: true 
          });
        }
      }

      if (defaultValues.reasonForRunName && !defaultValues.reasonForRun) {
        const selectedReason = reasonForRunOptions.find(
          (r: any) => r.name?.toLowerCase() === defaultValues.reasonForRunName?.toLowerCase()
        );
        if (selectedReason) {
          defaultValues.reasonForRun = selectedReason.id;
          setReasonSearchTerm(selectedReason.name);
          setValue("reasonForRun", selectedReason.id, { 
            shouldDirty: false,
            shouldValidate: true 
          });
      } else {
        const otherOption = reasonForRunOptions.find(
          (r: any) => r.name?.toLowerCase() === "other"
        );
        
        if (otherOption) {
          defaultValues.reasonForRun = otherOption.id;
          defaultValues.reasonForRunOther = defaultValues.reasonForRunName;
          setReasonSearchTerm("Other");
          setValue("reasonForRun", otherOption.id, { 
            shouldDirty: false,
            shouldValidate: true 
          });
          setValue("reasonForRunOther", defaultValues.reasonForRunName, { 
            shouldDirty: false,
            shouldValidate: true 
          });
        }
      }
    }

      if (defaultValues.recordedByName && !defaultValues.recordedBy) {
        const selectedUser = userOptions.find((u: any) => 
          u.name?.toLowerCase().includes(defaultValues.recordedByName?.toLowerCase())
        );
        
        if (selectedUser) {
          defaultValues.recordedBy = selectedUser.id;
          setUserSearchTerm(selectedUser.name);
          setValue("recordedBy", selectedUser.id, { 
            shouldDirty: false,
            shouldValidate: true 
          });
        }
      }

      if (defaultValues.fuelLevelStart !== undefined && defaultValues.fuelLevelAtStart === undefined) {
        defaultValues.fuelLevelAtStart = defaultValues.fuelLevelStart;
        setValue("fuelLevelAtStart", defaultValues.fuelLevelStart, { 
          shouldDirty: false,
          shouldValidate: true 
        });
      }

      if (defaultValues.fuelLevelEnd !== undefined && defaultValues.fuelLevelAtEnd === undefined) {
        defaultValues.fuelLevelAtEnd = defaultValues.fuelLevelEnd;
        setValue("fuelLevelAtEnd", defaultValues.fuelLevelEnd, { 
          shouldDirty: false,
          shouldValidate: true 
        });
      }
    }
  }, [defaultValues, generatorOptions, userOptions, reasonForRunOptions, setValue]);

  return {
    control,
    errors,
    isValid,
    isDirty,
    watchedInputValue,
    warningDialogOpen,
    dialogCancelContent,
    generatorOptions: filteredGeneratorOptions,
    userOptions: filteredUserOptions,
    reasonForRunOptions: filteredReasonOptions,
    generatorSearchTerm,
    userSearchTerm,
    reasonSearchTerm,
    generatorLoading,
    userLoading,
    reasonLoading,
    temperature,
    unit,
    isMultipleGenerators,
    isOtherSelected,
    setGeneratorSearchTerm,
    setUserSearchTerm,
    setReasonSearchTerm,
    setWarningDialogOpen,
    register,
    handleSubmit,
    onSubmit,
    isSubmitting,
    isEditMode: defaultValues?.id !== 0,
  };
};

export default GeneratorRunLogFormHandler;