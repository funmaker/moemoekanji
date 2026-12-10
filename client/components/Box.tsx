import React from "react";
import { css } from "@mui/styled-engine";
import { Paper, PaperProps, styled, Typography } from "@mui/material";
import { transientOptions } from "../helpers/utils";
import { Colors } from "../theme";

interface BoxProps extends Omit<PaperProps, "title"> {
  color?: Colors;
  title?: React.ReactNode;
  watermark?: React.ReactNode;
  children?: React.ReactNode;
}

export default function Box({ color, title, watermark, children, ...rest }: BoxProps) {
  return (
    <StyledBox $color={color} {...rest}>
      {title && <Typography variant="h5">{title}</Typography>}
      {watermark && <Watermark>{watermark}</Watermark>}
      {children}
    </StyledBox>
  );
}

const StyledBox = styled(Paper, transientOptions)<{ $color?: Colors }>(({ theme, $color }) => css`
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 1rem;
  padding: 2em;
  border-bottom: ${$color ? theme.palette[$color].main : theme.palette.divider} 2px solid;
`);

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
