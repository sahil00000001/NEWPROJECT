import { useRef, useState, useEffect } from 'react';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import Tooltip, { TooltipProps, tooltipClasses } from '@mui/material/Tooltip'
import { makeStyles } from '@mui/styles';

const useStyles = makeStyles(() => ({
  tooltip: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
}));

const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} arrow classes={{ popper: className }} />
))(({ theme }: any) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.common.black,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.common.black,
  },
}));

const OverflowTooltip = ({ children }: any) => {
  const classes = useStyles();
  const textRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const textElement: any = textRef.current;
    if (textElement as any) {
      setIsOverflowing(textElement.offsetWidth < textElement.scrollWidth);
    }
  }, []);

  return (
    <BootstrapTooltip title={isOverflowing ? children : ''} arrow>
      <Typography  ref={textRef} className={isOverflowing ? classes.tooltip : ''}>
        {children}
      </Typography>
    </BootstrapTooltip>
  );
};

export default OverflowTooltip;
