import React, { useRef, useEffect, useState } from 'react';
import { Tooltip } from '@mui/material';
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

import './Forms.scss';
import { palette } from '../../theme/palette';

interface CTooltipProps {
  value?: string | React.ReactNode;
  onClick?: () => void;
  exitIcon?: boolean;
  sx?: any;
  className?: string;
  iconSx?: any;
  children?: React.ReactNode;
  maxWidth?: number;
}

const CTooltip = (props: CTooltipProps) => {
  const colors = palette();
  const spanRef = useRef<HTMLDivElement | null>(null);
  const [isEllipsisApplied, setIsEllipsisApplied] = useState(false);

  const checkEllipsis = () => {
    if (spanRef.current) {
      const el = spanRef?.current;
      setIsEllipsisApplied(el?.scrollWidth > el?.clientWidth);
    }
  };

  const returnVal = props?.children ?? (
    <span
      onClick={() => props?.onClick?.()}
      className={props?.className ?? ""}
      style={{ display: 'flex', alignItems: 'center' }}
    >
      <div
        ref={spanRef}
        style={{
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {props?.value}
      </div>
      {props?.exitIcon && (
        <ExitToAppIcon
          sx={props.iconSx ?? { margin: "0px 0px -4px 5px", color: colors.orange.main }}
        />
      )}
    </span>
  );

  useEffect(() => {
    checkEllipsis();
    window.addEventListener('resize', checkEllipsis);
    return () => {
      window.removeEventListener('resize', checkEllipsis);
    };
  }, [props.value, props.children]);

  return (
    <>
      {isEllipsisApplied ? (
        <Tooltip
          title={props?.value || ""} arrow
          componentsProps={{
            tooltip: {
              sx: {
                backgroundColor: colors.grey[200],
                color: "black",
                fontSize: "0.9rem",
                boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
                borderRadius: "4px",
              },
            },
            arrow: {
              sx: {
                color:  colors.grey[300],
              },
            },
          }}
        >
          <span>{returnVal}</span>
        </Tooltip>
      ) : (
        returnVal
      )}
    </>
  );
};
export default CTooltip;