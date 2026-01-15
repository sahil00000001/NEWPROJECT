import * as yup from "yup";
import { AssignWorkflowTaskUser } from "../providers/TicketsProvider";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
// import TicketsDetailshandlers from "../../tickets/handlers/TicketsDetailshandlers";
// import { useParams } from "react-router-dom";

const AssignUserModalHander = ({
  defaultValues,
  userListing,
  handleClose,
  setSelectedUser,
}: any) => {
  // const { getWorkflowTaskDetails } = TicketsDetailshandlers();
  // const { id } = useParams();

  const schema = yup.object().shape({
    ticketId: yup.number().required("Ticket ID is required"),
    emailid: yup.string().required("User selection is required"),
    ownerGroup: yup.string().required("Owner group is required"),
  });

  const {
    control,
    watch,
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isValid, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onChange",
    defaultValues,
  });
  const { ID } = useParams();

  const formattedUserListing = useMemo(() => {
    return (
      userListing?.map((user: any) => ({
        ...user,
        name: `${user.name} (${user.email})`,
        displayName: `${user.name} (${user.email})`, // Keep original name for reference
        originalName: user.name, // Store original name
      })) || []
    );
  }, [userListing]);

  useEffect(() => {
    if (defaultValues) {
      setValue("ticketId", ID ? Number(ID) : defaultValues?.ticketId);
      setValue("ownerGroup", defaultValues?.ownerGroup);
      setValue("emailid", defaultValues?.emailid);
    } else {
      // Set ticketId from URL params if no default values
      setValue("ticketId", ID ? Number(ID) : null);
    }
  }, [defaultValues, setValue, ID]);

  const onSubmit = (data: any) => {
    let payload = {
      ticketAssignments: [
        {
          ...data,
          taskId: data.ticketId,
          ticketId: undefined,
        },
      ],
    };
    // Remove the undefined ticketId property
    payload.ticketAssignments[0] = Object.fromEntries(
      Object.entries(payload.ticketAssignments[0]).filter(
        ([_key, value]) => value !== undefined
      )
    );

    AssignWorkflowTaskUser(payload).then((res: any) => {
      if (res) {
        const selctedUserName = formattedUserListing?.find(
          (user: any) => user?.email === data?.emailid
        );

        setSelectedUser(
          selctedUserName?.originalName ||
            (selctedUserName?.firstName && selctedUserName?.lastName
              ? `${selctedUserName.firstName} ${selctedUserName.lastName}`
              : "")
        );
        // getWorkflowTaskDetails(id);
        handleModalClose(true); // Signal that a user was assigned
      }
    });
  };

  const handleModalClose = (wasUserAssigned = false) => {
    clearErrors();
    handleClose(wasUserAssigned);
  };

  return {
    control,
    errors,
    isValid,
    isDirty,
    onSubmit,
    watch,
    register,
    handleSubmit,
    setValue,
    formattedUserListing,
    handleModalClose,
  };
};

export default AssignUserModalHander;
