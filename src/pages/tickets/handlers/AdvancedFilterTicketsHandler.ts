import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { getUserDateFormat } from "../../../components/dateFormat/DateFromat";
import { ADVANCED_FILTER } from "../constants/TicketsConstants";

const AdvancedFilterTicketsHandler = ({
  defaultValues,
  handleApplyAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
  userList,
}: any) => {
  const { t } = useTranslation(["common", "assetregister", "AllTickets"]);
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const assetSchema = useMemo(
    () =>
      yup.object().shape({
        ticketId: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),
        title: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        taskName: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        location: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        creator: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        ticketType: yup
          .array()
          .of(yup.string().nullable())
          .nullable()
          .notRequired()
          .transform((value) => {
            if (!value) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (Array.isArray(value)) {
              const filteredValue = value.filter(
                (item) => item !== null && item !== undefined && item !== ""
              );
              return filteredValue.length > 0 ? filteredValue : null;
            }
            return value === "" ? null : value;
          }),

        ownerGroup: yup
          .array()
          .of(yup.string().nullable())
          .nullable()
          .notRequired()
          .transform((value) => {
            if (!value) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (Array.isArray(value)) {
              const filteredValue = value.filter(
                (item) => item !== null && item !== undefined && item !== ""
              );
              return filteredValue.length > 0 ? filteredValue : null;
            }
            return value === "" ? null : value;
          }),

        asset: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        levelOfWork: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        status: yup
          .array()
          .of(yup.string().nullable())
          .nullable()
          .notRequired()
          .transform((value) => {
            if (!value) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (Array.isArray(value)) {
              const filteredValue = value.filter(
                (item) => item !== null && item !== undefined && item !== ""
              );
              return filteredValue.length > 0 ? filteredValue : null;
            }
            return value === "" ? null : value;
          }),

        frequency: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),

        AssignedTo: yup
          .array()
          .of(yup.string().nullable())
          .nullable()
          .notRequired()
          .transform((value) => {
            if (!value) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (Array.isArray(value)) {
              const filteredValue = value.filter(
                (item) => item !== null && item !== undefined && item !== ""
              );
              return filteredValue.length > 0 ? filteredValue : null;
            }
            return value === "" ? null : value;
          }),

        targetStartDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),

        targetEndDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),
        createdDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),
        closedDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),

        actualStartDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),

        actualEndDate: yup
          .object()
          .shape({
            start: yup.string().nullable().notRequired(),
            end: yup
              .string()
              .nullable()
              .notRequired()
              .test(
                "is-after-start",
                t("EndDateAfterStart", { ns: "AllTickets" }),
                function (value) {
                  const start = this.parent.start;
                  if (!start || !value) return true;
                  return (
                    dayjs(value).isAfter(dayjs(start)) ||
                    dayjs(value).isSame(dayjs(start))
                  );
                }
              ),
          })
          .nullable()
          .notRequired(),

        statutory: yup
          .boolean()
          .nullable()
          .notRequired()
          .transform((value) => (value === undefined ? null : value)),

        nonStatutory: yup
          .boolean()
          .nullable()
          .notRequired()
          .transform((value) => (value === undefined ? null : value)),

        critical: yup
          .boolean()
          .nullable()
          .notRequired()
          .transform((value) => (value === undefined ? null : value)),

        nonCritical: yup
          .boolean()
          .nullable()
          .notRequired()
          .transform((value) => (value === undefined ? null : value)),

        vendor: yup
          .string()
          .trim()
          .nullable()
          .notRequired()
          .transform((value) => (value === "" ? null : value)),
      }),
    [t]
  );

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm({
    resolver: yupResolver(assetSchema),
    mode: "onChange",
    defaultValues: defaultValues || {
      ticketId: null,
      title: null,
      taskName: null,
      location: null,
      ticketType: null,
      asset: null,
      levelOfWork: null,
      status: null,
      frequency: null,
      AssignedTo: null,
      targetStartDate: { start: null, end: null },
      targetEndDate: { start: null, end: null },
      createdDate: { start: null, end: null },
      closedDate: { start: null, end: null },
      actualStartDate: { start: null, end: null },
      actualEndDate: { start: null, end: null },
      statutory: null,
      nonStatutory: null,
      critical: null,
      nonCritical: null,
      vendor: null,
    },
  });

  const watchedInputValue = watch();
  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues, {
        keepDirty: false,
        keepErrors: false,
      });
    }
  }, [defaultValues, reset]);
  useEffect(() => {
    const dateFormat = getUserDateFormat();
    setDateFormat(dateFormat);
    Object.entries(watchedInputValue).forEach(([key, value]) => {
      if (
        (typeof value === "string" && value.trim() === "") ||
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === "boolean" && value !== true)
      )
        setValue(key as string, null, {
          shouldValidate: true,
          shouldDirty: watchedInputValue?.[key] !== defaultValues?.[key],
        });
    });
  }, [watchedInputValue]);

  const handleApplyFilter = (): void => {
    const formValues = watchedInputValue;

    const transformedValues = {
      ...formValues,
      levelOfWork: formValues.levelOfWork || null,
      statutory: formValues.statutory || null,
      critical: formValues.critical || null,
      assignedTo:
        formValues.AssignedTo?.map((email: any) => {
          const user = userList.find((u: any) => u.email === email);
          return user
            ? {
                firstName: user.firstName,
                lastName: user.lastName,
              }
            : email;
        }) || null,
    };

    handleApplyAdvancedFilter(transformedValues);
    setAdvancedFilterValues(transformedValues);
  };

  const handleSaveFilters = () => {
    handleSaveFilter(watchedInputValue);
  };
  const handleApplyReset = () => {
    const clearedValues = {
      ...ADVANCED_FILTER,
      ticketId: "",
      title: "",
      taskName: "",
      location: "",
      creator: "",
      asset: "",
      levelOfWork: "",
      frequency: "",
      vendor: "",
    };

    reset(clearedValues, {
      keepDefaultValues: false,
    });
  };

  return {
    control,
    errors,
    isDirty,
    isValid,
    watchedInputValue,
    userList,
    dateFormat,
    register,
    setValue,
    handleApplyFilter,
    handleSaveFilters,
    handleApplyReset,
  };
};

export default AdvancedFilterTicketsHandler;
