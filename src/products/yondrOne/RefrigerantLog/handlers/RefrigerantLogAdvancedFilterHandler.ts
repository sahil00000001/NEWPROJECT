import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { getUserDateFormat } from "../../../../components/dateFormat/DateFromat";
import { ADVANCED_FILTER_REFRIGERANT_LOG } from "../constants/RefrigerantLogConstants";

const RefrigerantLogAdvancedFilterHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
}: any) => {
  const {  } = useTranslation(["common", "refrigerantlog"]);


  const convertDateFields = (data: any, toDayjs: boolean = true) => {
    const converted = { ...data };
    
    if (converted.loggedOn) {
      converted.loggedOn = {
        start: converted.loggedOn?.start 
          ? (toDayjs ? dayjs(converted.loggedOn.start) : dayjs(converted.loggedOn.start).toDate())
          : null,
        end: converted.loggedOn?.end 
          ? (toDayjs ? dayjs(converted.loggedOn.end) : dayjs(converted.loggedOn.end).toDate())
          : null,
      };
    }
    
    return converted;
  };


  const filterSchema: yup.ObjectSchema<any> = yup.object().shape({
    assetId: yup.array().nullable().notRequired(),
    refrigerantTypeId: yup.array().nullable().notRequired(),
    loggedBy: yup.array().nullable().notRequired(),
    loggedOn: yup.object({
      start: yup.mixed().nullable().notRequired(),
      end: yup
        .mixed()
        .nullable()
        .notRequired()
        .test("is-after-start", "End date must be after start date", function (value: any) {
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
    resolver: yupResolver(filterSchema),
    mode: "onChange",
   
    defaultValues: defaultValues ? convertDateFields(defaultValues, true) : ADVANCED_FILTER_REFRIGERANT_LOG,
  });

  const watchedInputValue = watch();
  const loggedOnStartDate = watch("loggedOn.start");

  //  Convert dates TO dayjs when resetting form
  useEffect(() => {
    if (defaultValues) {
      reset(convertDateFields(defaultValues, true));
    }
  }, [defaultValues, reset]);

  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
  }, []);

  // Convert dates TO Date objects when applying filter
  const handleApplyFilter = () => {
    const formattedValues = convertDateFields(watchedInputValue, false);
    handleApplyAdvancedFilter(formattedValues);
    setAdvancedFilterValues(formattedValues);
  };

  const handleApplyReset = () => {
    reset(ADVANCED_FILTER_REFRIGERANT_LOG);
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
    loggedOnStartDate,
  };
};

export default RefrigerantLogAdvancedFilterHandler;