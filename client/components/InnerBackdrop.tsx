import React from "react";
import { Backdrop, BackdropProps, CircularProgress, css, styled } from "@mui/material";
import { transientOptions } from "../helpers/utils";

export interface InnerBackdropProps extends BackdropProps {
  noDelay?: boolean;
}

export default function InnerBackdrop({ children, open, noDelay, ...rest }: InnerBackdropProps) {
  children ??= <CircularProgress size="2rem" />;
  
  return <StyledInnerBackdrop open={open} $delayed={open && !noDelay} {...rest}>{children}</StyledInnerBackdrop>;
}

// Delays only showing (like Layout's backdrop), so quick loads don't flash it; hiding is immediate
const StyledInnerBackdrop = styled(Backdrop, transientOptions)<{ $delayed: boolean }>`
  position: absolute;
  
  ${props => props.$delayed && css`
    transition-delay: 500ms !important;
  `}
`;
