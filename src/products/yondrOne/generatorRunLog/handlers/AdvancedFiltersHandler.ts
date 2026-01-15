import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import {
  SINGLE_SPACE_BETWEEN_WORDS,
  NO_TRAILING_SPACES,
} from "../../../../core/utilities/Regex";
import { ADVANCED_FILTER_GENERATOR_RUN_LOG } from "../constants/GeneratorRunLogConstants";
import { getUserDateFormat } from "../../../../components/dateFormat/DateFromat";

const AdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
}: any) => {
  const { t } = useTranslation(["common", "generatorRunLog"]);
  const convertDateFields = (data: any, toDayjs: boolean = true) => {
    const dateFields = ['readingDateTime', 'runStartDateTime', 'runEndDateTime'];
    const converted = { ...data };
    
    dateFields.forEach(field => {
      if (converted[field]) {
        converted[field] = {
          start: converted[field]?.start 
            ? (toDayjs ? dayjs(converted[field].start) : dayjs(converted[field].start).toDate())
            : null,
          end: converted[field]?.end 
            ? (toDayjs ? dayjs(converted[field].end) : dayjs(converted[field].end).toDate())
            : null,
        };
      }
    });
    
    return converted;
  };

  const generatorRunLogSchema: yup.ObjectSchema<any> = yup.object().shape({
    generatorId: yup.array().nullable().notRequired(),
    reasonForRun: yup
      .string()
      .trim()
      .nullable()
      .max(100, t("maxLengthExceeded", { ns: ["common"] }))
      .matches(SINGLE_SPACE_BETWEEN_WORDS, {
        message: t("singleSpaceBetweenWords", {
          ns: ["common"],
        }),
        excludeEmptyString: true,
      })
      .matches(NO_TRAILING_SPACES, {
        message: t("noLeadingOrTrailingSpaces", {
          ns: ["common"],
        }),
        excludeEmptyString: true,
      })
      .transform((value) => (value === "" ? null : value))
      .notRequired(),
    recordedBy: yup.array().nullable().notRequired(),
    readingDateTime: yup.object({
      start: yup.mixed().nullable().notRequired(),
      end: yup
        .mixed()
        .nullable()
        .notRequired()
        .test("is-after-start", "End date must be after start date", function(value: any) {
          const { start } = this.parent;
          if (!start || !value) return true;
          const startDate = dayjs(start);
          const endDate = dayjs(value);
          if (!startDate.isValid() || !endDate.isValid()) return true;
          return endDate.isSameOrAfter(startDate);
        }),
    }),
    runStartDateTime: yup.object({
      start: yup.mixed().nullable().notRequired(),
      end: yup
        .mixed()
        .nullable()
        .notRequired()
        .test("is-after-start", "End date must be after start date", function(value: any) {
          const { start } = this.parent;
          if (!start || !value) return true;
          const startDate = dayjs(start);
          const endDate = dayjs(value);
          if (!startDate.isValid() || !endDate.isValid()) return true;
          return endDate.isSameOrAfter(startDate);
        }),
    }),
    runEndDateTime: yup.object({
      start: yup.mixed().nullable().notRequired(),
      end: yup
        .mixed()
        .nullable()
        .notRequired()
        .test("is-after-start", "End date must be after start date", function(value: any) {
          const { start } = this.parent;
          if (!start || !value) return true;
          const startDate = dayjs(start);
          const endDate = dayjs(value);
          if (!startDate.isValid() || !endDate.isValid()) return true;
          return endDate.isSameOrAfter(startDate);
        }),
    }),
  });

  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  const {
    register,
    control,
    watch,
    reset,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(generatorRunLogSchema),
    mode: "onChange",
   defaultValues: defaultValues ? convertDateFields(defaultValues, true) : ADVANCED_FILTER_GENERATOR_RUN_LOG,
  });

  const watchedInputValue = watch();

  const readingStartDate = watch("readingDateTime.start");
  const runStartStartDate = watch("runStartDateTime.start");
  const runEndStartDate = watch("runEndDateTime.start");

 useEffect(() => {
  if (defaultValues) {
    reset(convertDateFields(defaultValues, true));
  }
}, [defaultValues, reset]);

  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
  }, []);

  const handleApplyFilter = () => {
    const formattedValues = convertDateFields(watchedInputValue, false);
    handleApplyAdvancedFilter(formattedValues);
    setAdvancedFilterValues(formattedValues);
  };

  const handleApplyReset = () => {
    reset(ADVANCED_FILTER_GENERATOR_RUN_LOG);
  };

  return {
    control,
    errors,
    isDirty,
    isValid,
    watchedInputValue,
    dateFormat,
    register,
    handleApplyFilter,
    handleApplyReset,
    readingStartDate,
    runStartStartDate,
    runEndStartDate,
  };
};

export default AdvancedFilterHandler;