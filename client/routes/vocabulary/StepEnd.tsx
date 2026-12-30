import React from "react";
import { Button, styled, Tooltip, Typography } from "@mui/material";
import { formatApprox } from "../../helpers/utils";
import Box from "../../components/Box";
import { Colors } from "../../theme";
import EstimateIndicator from "./EstimateIndicator";
import { VocabTestStateEnd } from "./useVocabTest";

interface StepEndProps {
  state: VocabTestStateEnd & { estimation: number | null; error: number | null };
  onRetake: () => void;
}

export default function StepEnd({ state, onRetake }: StepEndProps) {
  const { words, estimation, error, stats } = state;
  const total = words.length;
  
  return (
    <Box title="Test Completed">
      {estimation !== null && (
        <Typography color="textSecondary" gutterBottom>
          You know approximately <Count color="secondary" component="span">{formatApprox(estimation)}</Count> of the{" "}
          {formatApprox(total)} words covered by this test. (
            <Stat color="success" tooltip="Correct" value={stats.correct} />/
            <Stat color="error" tooltip="Wrong" value={stats.incorrect} />/
            <Stat color="warning" tooltip="Skipped" value={stats.skipped} />
          )
        </Typography>
      )}
      <EstimateIndicator estimation={estimation} error={error} total={total} />
      <RetakeButton variant="contained" color="secondary" size="large" onClick={onRetake}>Retake Test</RetakeButton>
    </Box>
  );
}

interface StatProps {
  color?: Colors;
  tooltip?: string;
  value: React.ReactNode;
}

function Stat({ color, tooltip, value }: StatProps) {
  return (
    <Tooltip title={tooltip}>
      <Typography color={color} component="span">{value}</Typography>
    </Tooltip>
  );
}

const Count = styled(Typography)`
  font-weight: bold;
` as typeof Typography;

const RetakeButton = styled(Button)`
  align-self: center;
  margin-top: 0.5rem;
`;
