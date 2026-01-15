import * as yup from "yup";
import { AssignWorkflowTaskUser } from "../providers/TicketsProvider";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import TicketsDetailshandlers from "./TicketsDetailshandlers";
import { useParams } from "react-router-dom";

const AssignUserModalHander = ({ defaultValues, userListing, handleClose, setSelectedUser }: any) => {

    const { getWorkflowTaskDetails } = TicketsDetailshandlers()
    const { id } = useParams();

    const schema = yup.object().shape({
        taskid: yup.number().required("Task ID is required"),
        emailid: yup.string().required("User selection is required"),
        ownerGroup: yup.string().required("Owner group is required")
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

    useEffect(() => {
        if (defaultValues) {
            setValue("taskid", defaultValues?.taskid);
            setValue("ownerGroup", defaultValues?.ownerGroup);
            setValue("emailid", defaultValues?.emailid);
        }
    }, [defaultValues, setValue]);

    const onSubmit = (data: any) => {
        AssignWorkflowTaskUser(data).then((res: any) => {
            if (res) {
                const selctedUserName = userListing?.find((user: any) => {
                    user?.email === defaultValues?.emailid
                });
          
                setSelectedUser(selctedUserName?.firstName + " " + selctedUserName?.lastName);
                getWorkflowTaskDetails(id)
                handleClose();
            }
        });
    }

    return {
        control,
        errors,
        isValid,
        isDirty,
        onSubmit,
        watch,
        register,
        handleSubmit,
        setValue
    };
};

export default AssignUserModalHander;