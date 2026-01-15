import { Button } from "@mui/material";
import { IButtonProps } from "../modal/ConfirmPopupInterface";

const ButtonComponent: React.FC<IButtonProps> = ({
  text,
  onClick,
  disabled,
  variant,
  size,
  styles,
}) => {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant={variant}
      size={size}
      sx={styles}
    >
      {text}
    </Button>
  );
};

export default ButtonComponent;
