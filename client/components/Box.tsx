import React from "react";
import { css } from "@mui/styled-engine";
import { LinearProgress, LinearProgressProps, Paper, PaperProps, styled, Typography } from "@mui/material";
import { transientOptions } from "../helpers/utils";
import { Colors } from "../theme";

interface BoxProps extends Omit<PaperProps, "title"> {
  color?: Colors;
  fullHeight?: boolean;
  noBorder?: boolean;
  title?: React.ReactNode;
  watermark?: React.ReactNode;
  children?: React.ReactNode;
}

export default function Box({ color, fullHeight, noBorder, title, watermark, children, ...rest }: BoxProps) {
  return (
    <StyledBox $color={color} $fullHeight={fullHeight} $noBorder={noBorder} {...rest}>
      {title && <Typography variant="h5">{title}</Typography>}
      {watermark && <Watermark>{watermark}</Watermark>}
      {children}
    </StyledBox>
  );
}

interface ProgressBarProps extends Omit<LinearProgressProps, "variant"> {
  label?: React.ReactNode;
}

function ProgressBar({ label, ...rest }: ProgressBarProps) {
  return (
    <ProgressWrap>
      {label && <ProgressLabel color="textDisabled">{label}</ProgressLabel>}
      <LinearProgress variant="determinate" {...rest} />
    </ProgressWrap>
  );
}

Box.ProgressBar = ProgressBar;

const StyledBox = styled(Paper, transientOptions)<{ $color?: Colors; $fullHeight?: boolean; $noBorder?: boolean }>(({ theme, $color, $fullHeight, $noBorder }) => css`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 2em;
  overflow: hidden;
  border-bottom: ${$color ? theme.palette[$color].main : theme.palette.divider} 2px solid;
  
  ${$fullHeight && css`
    height: 100%;
  `}
  
  ${$noBorder && css`
    border-bottom-width: 0;
  `}
  
  & + & {
    margin-top: 1rem;
  }
`);

const ProgressWrap = styled("div")`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
`;

const ProgressLabel = styled(Typography)`
  margin-left: 0.2rem;
`;

const Watermark = styled("span", transientOptions)(({ theme }) => css`
  position: absolute;
  top: 0.35rem;
  right: 0.35rem;
  line-height: 100%;
  color: ${theme.palette.background.default};
  text-shadow: #6666 1px 1px 0;
  font-family: ${theme.typography.fontFamilySerif};
  font-size: 3.3rem;
  font-weight: bold;
  user-select: none;
`);
