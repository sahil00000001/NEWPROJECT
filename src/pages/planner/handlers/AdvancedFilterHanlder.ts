import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useEffect, useMemo, useState } from 'react';
import { hasAppliedFilters } from '../utils/TaskValidationHelper';
import { getStatusList, StandardFrequency } from '../providers/MaintenanceProviders';
// import { StandardStatus } from '../providers/MaintenanceProviders';
import { ADVANCED_FILTER } from '../constants/PlannerConstants';
import { getUserDateFormat } from '../../../components/dateFormat/DateFromat';

const AdvancedFilterHandler = ({
    onClose,
    onFilter,
    siteLocale,
    currentFilters
}: any) => {
    const [frequencyOptions, setFrequencyOptions] = useState<any>();
    const [statusOptions, setStatusOptions] = useState<any>();
    const { t } = useTranslation(['planner', 'common']);
    // Form validation schema
    const schema = useMemo(() => {
        return yup.object().shape({
            assetName: yup.string().trim().transform((value) => (value === '' ? null : value)).nullable().max(100),
            taskType: yup.mixed().transform((value) => (value === '' || value === null) ? null : value).nullable(),
            assetType: yup.string().trim().transform((value) => (value === '' ? null : value)).nullable().max(100),
            frequency: yup.mixed().transform((value) => (value === '' || value === null) ? null : value).nullable(),
            businessCriticalCritical: yup.boolean(),
            businessCriticalNonCritical: yup.boolean(),
            systemScheduled: yup.boolean(),
            statutoryStatutory: yup.boolean(),
            statutoryNonStatutory: yup.boolean(),
            plannedStartDateFrom: yup.date()
            .transform((value) => (value === '' || value === null) ? null : value)
            .nullable()
            .test('start-date-from-validation', 'From date cannot be after to date', function (value: any) {
                const { plannedStartDateTo } = this.parent;
                if (
                  !value || !plannedStartDateTo ||
                  plannedStartDateTo >= value
                ) {
                  clearErrors("plannedStartDateFrom");
                  return true;
                } else {
                  return false;
                }
            }),
            plannedStartDateTo: yup.date()
                .transform((value) => (value === '' || value === null) ? null : value)
                .nullable()
                .test('start-date-validation', 'To date cannot be before From date', function (value: any) {
                    const { plannedStartDateFrom } = this.parent;
                    if (
                      !value || !plannedStartDateFrom ||
                      value >= plannedStartDateFrom
                    ) {
                      clearErrors("plannedStartDateTo");
                      return true;
                    } else {
                      return false;
                    }
                }),
            plannedEndDateFrom: yup.date()
            .transform((value) => (value === '' || value === null) ? null : value)
            .nullable()
            .test('end-date-from-validation', 'From date cannot be after to date', function (value: any) {
                const { plannedEndDateTo } = this.parent;
                if (
                  !value || !plannedEndDateTo ||
                  plannedEndDateTo >= value
                ) {
                  clearErrors("plannedEndDateFrom");
                  return true;
                } else {
                  return false;
                }
            }),
            plannedEndDateTo: yup.date()
                .transform((value) => (value === '' || value === null) ? null : value)
                .nullable()
                .test('end-date-validation', 'To date cannot be before From date', function (value: any) {
                    const { plannedEndDateFrom } = this.parent;
                    if (
                      !value || !plannedEndDateFrom ||
                      value >= plannedEndDateFrom
                    ) {
                      clearErrors("plannedEndDateTo");
                      return true;
                    } else {
                      return false;
                    }
                }),
        });
    }, [t]);

    // Default form values
    const defaultValues: any = {
        assetName: currentFilters?.assetName || '',
        taskType: currentFilters?.taskType || null,
        assetType: currentFilters?.assetType || '',
        frequency: currentFilters?.frequency || null,
        status: currentFilters?.status || null,
        businessCriticalCritical: currentFilters?.businessCriticalCritical || false,
        businessCriticalNonCritical: currentFilters?.businessCriticalNonCritical || false,
        systemScheduled: currentFilters?.systemScheduled || false,
        statutoryStatutory: currentFilters?.statutoryStatutory || false,
        statutoryNonStatutory: currentFilters?.statutoryNonStatutory || false,
        plannedStartDateFrom: currentFilters?.plannedStartDateFrom || null,
        plannedStartDateTo: currentFilters?.plannedStartDateTo || null,
        plannedEndDateFrom: currentFilters?.plannedEndDateFrom || null,
        plannedEndDateTo: currentFilters?.plannedEndDateTo || null,
    };

    // Form setup
    const {
        control,
        watch,
        handleSubmit,
        setValue,
        clearErrors,
        formState: { isDirty, isValid, errors },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
        defaultValues,
    });

    const formData = watch();

    useEffect(() => {
        getStandardFilter();
    }, [])

    // Task Type options for dropdown
    const taskTypeOptions = useMemo(() => [
        {
            id: 'INHOUSE',
            name: t('inhouse', { ns: 'planner', defaultValue: 'InHouse' }),
        },
        {
            id: 'VENDOR',
            name: t('vendor', { ns: 'planner', defaultValue: 'Vendor' }),
        },
    ], [t]);

    const getStandardFilter = () => {
        StandardFrequency().then((res: any) => {
            const updatedFrequencyOptions = res?.data?.map((item: any) => ({
                ...item,
                id: item.name.match(/\(([^)]+)\)/)?.[1]
            }));
            setFrequencyOptions(updatedFrequencyOptions)
        })
        getStatusList().then((res: any) => {
          if (res && res?.data && res.data !== "") {
            setStatusOptions(res?.data);
          } else {
            setStatusOptions([]);
          }
        });
    }


    // Check if any filters are applied for button state
    const isFilterApplied = useMemo(() => {
        return hasAppliedFilters(currentFilters);
    }, [currentFilters]);

    // Handle form submission
    const onSubmit = (data: any) => {
        // Clean up empty strings for consistent filtering
        const cleanedData = {
            assetName: data.assetName?.trim() || '',
            taskType: data.taskType || '',
            assetType: data.assetType?.trim() || '',
            frequency: data.frequency || '',
            status: data.status || '',
          businessCriticalCritical: data.businessCriticalCritical || false,
          businessCriticalNonCritical: data.businessCriticalNonCritical || false,
          systemScheduled: data.systemScheduled || false,
          statutoryStatutory: data.statutoryStatutory || false,
          statutoryNonStatutory: data.statutoryNonStatutory || false,
            plannedStartDateFrom: data.plannedStartDateFrom || '',
            plannedStartDateTo: data.plannedStartDateTo || '',
            plannedEndDateFrom: data.plannedEndDateFrom || '',
            plannedEndDateTo: data.plannedEndDateTo || '',
        };

        // Call parent filter function instead of API
        onFilter(cleanedData);
        onClose();
    };

    // Handle clear filters - FIXED VERSION using setValue instead of reset
    const handleClear = () => {
        // Manually set each field to empty/default using setValue
        // This clears the form visually but doesn't change the "defaultValues"
        setValue('assetName', '');
        setValue('taskType', null);
        setValue('assetType', '');
        setValue('frequency', null);
        setValue('status', null);
        setValue('businessCriticalCritical', false);
        setValue('businessCriticalNonCritical', false);
        setValue('systemScheduled', false);
        setValue('statutoryStatutory', false);
        setValue('statutoryNonStatutory', false);
        setValue('plannedStartDateFrom', null);
        setValue('plannedStartDateTo', null);
        setValue('plannedEndDateFrom', null);
        setValue('plannedEndDateTo', null);
        
        // Call the parent filter function to save cleared state
        onFilter(ADVANCED_FILTER);
    };

    const datePickerDateFormat = getUserDateFormat(siteLocale);

    return {
        control,
        isDirty,
        isValid,
        errors,
        taskTypeOptions,
        frequencyOptions,
        statusOptions,
        isFilterApplied,
        formData,
        datePickerDateFormat,
        handleSubmit,
        onSubmit,
        handleClear,
    };
};

export default AdvancedFilterHandler;