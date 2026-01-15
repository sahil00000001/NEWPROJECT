export interface SimpleDialogProps {
open: boolean;
onClose: () => void;
popupData: any
setBgInactive: any
}
interface IDisplayText {
title: string;
content: string;
cancel: string;
ok: string;

}

export interface IDraggableDialogProps {
open: boolean;
disabled?: boolean;
handleClose: () => void;
handleCancel: () => void;
displayText: IDisplayText;
data?: string;
isDraggable?: boolean
isDeleting?: boolean;
iconType?: any
}

export interface IButtonProps {
    text: string;
    onClick: () => void;
    disabled?: boolean;
    variant?: "contained" | "outlined" | "text";
    size?: "small" | "medium" | "large";
    styles?: (theme: any) => any;
  }
  
