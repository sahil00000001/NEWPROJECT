import  {useState} from 'react';

const ToastHandler = () => {

    const [open, setOpen] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');

    const handleOpen = (message: string) => {
        setOpen(true)
        setErrorMessage(message)
    }
    const handleClose = () => {
        setOpen(false)

    }
  
  return { handleClose, open, handleOpen, setErrorMessage,  errorMessage};
};

export default ToastHandler;
