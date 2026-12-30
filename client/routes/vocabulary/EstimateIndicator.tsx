import React from "react";
import { css } from "@mui/styled-engine";
import { alpha, styled, Typography } from "@mui/material";
import { formatApprox } from "../../helpers/utils";

interface EstimateIndicatorProps extends React.ComponentProps<"div"> {
  estimation: number | null;
  error: number | null;
  total: number;
}

export default function EstimateIndicator({ estimation, error, total, ...rest }: EstimateIndicatorProps) {
  let start = 0;
  let end = 100;
  if(estimation !== null) {
    start = (estimation - (error ?? 0)) / total * 100;
    end = (estimation + (error ?? 0)) / total * 100;
  }
  
  return (
    <div {...rest}>
      <Track style={{
        "--estimate-start": `${start}%`,
        "--estimate-end": `${end}%`,
      } as React.CSSProperties} />
      <Labels>
        <Typography variant="body2" color="textDisabled">0</Typography>
        {estimation !== null && <Estimation>{formatApprox(estimation)}{error ? ` (+/- ${formatApprox(error)}` : ""})</Estimation>}
        <Typography variant="body2" color="textDisabled">{formatApprox(total)}</Typography>
      </Labels>
    </div>
  );
}

const Track = styled("div")(({ theme }) => css`
  @property --estimate-start {
    syntax: '<percentage>';
    initial-value: 0%;
    inherits: false;
  }
  
  @property --estimate-end {
    syntax: '<percentage>';
    initial-value: 0%;
    inherits: false;
  }
  
  height: 0.5rem;
  margin: 0 0 0.25rem;
  overflow: hidden;
  border-radius: 0.5rem;
  background: linear-gradient(90deg, ${theme.palette.primary.main} var(--estimate-start), ${alpha(theme.palette.primary.main, 0.1)} var(--estimate-end));
  transition: --estimate-start 0.15s, --estimate-end 0.15s;
`);

const Estimation = styled(Typography)`
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
`;

const Labels = styled("div")`
  position: relative;
  display: flex;
  justify-content: space-between;
  min-height: 1.5em;
`;
