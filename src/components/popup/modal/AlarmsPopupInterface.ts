export interface IData {
    id: number;
    alarmName: string;
    status: string;
    updatedOn: string;
  }
  
  export interface IPopupProps {
    data: IData;
    handleClose: () => void;
    handleStatusChange: (card: IData) => void;
  }
  