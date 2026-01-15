import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
 
const Toast = () => {

  return (

    <ToastContainer

      position="top-right"

      autoClose={4000}

      hideProgressBar={false}

      newestOnTop={false}

      closeOnClick

      rtl={false}

      pauseOnFocusLoss

      draggable

      pauseOnHover

    />

  );

};
 
export const showToast = (message: string, type: string) => {


  (toast as any)[type](message, {

    position:  import.meta.env.VITE_TOAST_POSITION ? import.meta.env.VITE_TOAST_POSITION : 'top-right',

    autoClose:  import.meta.env.VITE_TOAST_AUTOCLOSE ? import.meta.env.VITE_TOAST_AUTOCLOSE : '4000',

    hideProgressBar: false,

    closeOnClick: true,

    pauseOnHover: true,

    draggable: true,

    progress: undefined,

  });

};
 
export default Toast;
