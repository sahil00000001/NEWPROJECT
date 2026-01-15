import { useEffect, useState } from "react";
import { FileData } from "../model/TicketsInterface";
import { AddTaskAttachments } from "../providers/TicketsProvider";
import { useDispatch } from "react-redux";
import { setRefreshAttachment } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";

const AddTaskAttachmentsModalHandler = ({ handleClose }: any) => {

    const [selectedFile, setSelectedFile] = useState<FileData | null>(null);

    const dispatch = useDispatch();

    useEffect(() => {
        setSelectedFile(null);
    }, [open]);

    const handleFileSelected = (file: FileData | null) => {
        setSelectedFile(file);
    };

    const handleTaskAttachment = (file: FileData | null, taskId: number) => {
        const payload: any = new FormData();
        payload.append('WorkFlowTaskId', taskId.toString());
        payload.append('Files', file?.file);
        AddTaskAttachments(payload).then((res: any) => {
            if (res) {
                dispatch(setRefreshAttachment(true));
                showToast("Attachment Added Successfully", SUCCESS);
                handleClose();
            }
        });
    }

    return { selectedFile, setSelectedFile, handleFileSelected, handleTaskAttachment };

}

export default AddTaskAttachmentsModalHandler;